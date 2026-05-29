import { NextResponse } from "next/server";
import { getMPClient, Payment } from "@/lib/mercadopago/client";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendOrderConfirmation, sendAdminOrderNotification } from "@/lib/email";
import type { OrderEmailData } from "@/lib/email/templates";

export async function POST(request: Request) {
  const body = await request.json();

  const topic = body.type || body.topic;
  const resourceId = body.data?.id || body.resource?.split("/").pop();

  if (topic !== "payment" || !resourceId) {
    return NextResponse.json({ ok: true });
  }

  try {
    const mpClient = getMPClient();
    const payment = new Payment(mpClient);
    const paymentData = await payment.get({ id: resourceId });

    const orderId = paymentData.external_reference;
    const mpStatus = paymentData.status;

    if (!orderId) return NextResponse.json({ ok: true });

    const orderStatus =
      mpStatus === "approved"
        ? "paid"
        : mpStatus === "pending" || mpStatus === "in_process"
        ? "pending"
        : "cancelled";

    const admin = createAdminClient();
    await admin
      .from("orders")
      .update({
        status: orderStatus,
        mp_payment_id: String(paymentData.id),
        mp_status: mpStatus ?? null,
      })
      .eq("id", orderId);

    // Enviar email de confirmación solo cuando el pago es aprobado
    if (orderStatus === "paid") {
      try {
        const { data: order } = await admin
          .from("orders")
          .select(`
            id, total, shipping_cost, discount_amount, delivery_type,
            shipping_address, notes, customer_email, secondary_email,
            payment_method, user_id,
            order_items (product_name, variant_name, quantity, unit_price, total)
          `)
          .eq("id", orderId)
          .single();

        if (order) {
          const { data: profile } = await admin
            .from("profiles")
            .select("full_name")
            .eq("id", order.user_id)
            .maybeSingle();

          const items = (order.order_items as unknown as OrderEmailData["items"]) ?? [];
          const subtotal = items.reduce((s: number, i: { total: number }) => s + i.total, 0);

          const emailData: OrderEmailData = {
            orderId: order.id,
            customerName: profile?.full_name ?? undefined,
            customerEmail: order.customer_email,
            items,
            subtotal,
            shippingCost: order.shipping_cost ?? 0,
            discountAmount: order.discount_amount ?? 0,
            total: order.total,
            deliveryType: order.delivery_type,
            shippingAddress: order.shipping_address ?? null,
            paymentMethod: "mercadopago",
            notes: order.notes ?? null,
          };

          void sendOrderConfirmation(
            emailData,
            order.secondary_email ? [order.secondary_email] : []
          );
          void sendAdminOrderNotification(emailData);
        }
      } catch (emailErr) {
        console.error("Webhook MP: email send error (non-fatal):", emailErr);
      }
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Webhook MP error:", error);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
