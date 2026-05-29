import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { getBankSettings } from "@/lib/actions/bank";
import TransferDetails from "@/components/checkout/TransferDetails";

export const metadata = { title: "Datos para transferencia — La Tiendita" };

export default async function TransferenciaPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;
  if (!order_id) redirect("/cuenta/pedidos");

  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data: order } = await supabase
    .from("orders")
    .select(
      "id, user_id, status, total, payment_method, transfer_marked_paid_at, transfer_approved_at, transfer_rejected_at, transfer_admin_note"
    )
    .eq("id", order_id)
    .eq("user_id", user.id)
    .maybeSingle();

  if (!order) redirect("/cuenta/pedidos");

  if (order.payment_method !== "transfer") {
    redirect(`/pedido/exito?order_id=${order.id}`);
  }

  const bank = await getBankSettings();

  return (
    <main className="min-h-screen bg-[#fdf8f4] pt-28 pb-20">
      <div className="max-w-[720px] mx-auto px-6 md:px-10">
        <Link
          href="/cuenta/pedidos"
          className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors inline-flex items-center gap-1 mb-6"
        >
          ← Mis pedidos
        </Link>

        <h1 className="font-serif text-4xl text-[#0c1014] mb-2">
          Casi listo — solo falta la transferencia
        </h1>
        <p className="font-sans text-sm text-[#665e57] mb-10 leading-relaxed">
          Reservamos tu pedido. Realizá la transferencia con los datos de abajo y avisanos para
          confirmar el pago.
        </p>

        <TransferDetails
          orderId={order.id}
          total={Number(order.total)}
          status={order.status}
          markedPaidAt={order.transfer_marked_paid_at}
          approvedAt={order.transfer_approved_at}
          rejectedAt={order.transfer_rejected_at}
          adminNote={order.transfer_admin_note}
          bank={bank}
        />
      </div>
    </main>
  );
}
