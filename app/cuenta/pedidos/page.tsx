import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Mis pedidos — La Tiendita" };

const statusLabel: Record<string, string> = {
  pending: "Pendiente de pago",
  paid: "Pago confirmado",
  processing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

const statusColor: Record<string, string> = {
  pending: "text-yellow-600 bg-yellow-50",
  paid: "text-green-600 bg-green-50",
  processing: "text-blue-600 bg-blue-50",
  shipped: "text-purple-600 bg-purple-50",
  delivered: "text-emerald-600 bg-emerald-50",
  cancelled: "text-red-500 bg-red-50",
};

const paymentLabel: Record<string, string> = {
  mercadopago: "MercadoPago",
  cash: "Efectivo en la entrega",
  transfer: "Transferencia bancaria",
};

const paymentColor: Record<string, string> = {
  mercadopago: "bg-sky-50 text-sky-700",
  cash: "bg-amber-50 text-amber-700",
  transfer: "bg-indigo-50 text-indigo-700",
};

interface OrderRow {
  id: string;
  status: string;
  total: number;
  created_at: string;
  payment_method: string | null;
  transfer_marked_paid_at: string | null;
  transfer_approved_at: string | null;
  transfer_rejected_at: string | null;
  order_items: { product_name: string; quantity: number; unit_price: number }[];
}

function transferState(o: OrderRow): "approved" | "rejected" | "verifying" | "waiting" | null {
  if (o.payment_method !== "transfer") return null;
  if (o.status === "paid" || o.transfer_approved_at) return "approved";
  if (o.transfer_rejected_at) return "rejected";
  if (o.transfer_marked_paid_at) return "verifying";
  return "waiting";
}

export default async function PedidosPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: orders } = await supabase
    .from("orders")
    .select(
      `id, status, total, created_at, payment_method, transfer_marked_paid_at, transfer_approved_at, transfer_rejected_at,
       order_items (product_name, quantity, unit_price)`
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const list = (orders ?? []) as OrderRow[];

  return (
    <main className="min-h-screen bg-[#fdf8f4] pt-28 pb-20">
      <div className="max-w-[800px] mx-auto px-6 md:px-10">
        <div className="flex items-center gap-4 mb-10">
          <Link href="/cuenta" className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors">
            ← Volver a mi cuenta
          </Link>
        </div>
        <h1 className="font-serif text-4xl text-[#0c1014] mb-10">Mis pedidos</h1>

        {list.length === 0 ? (
          <div className="text-center py-20">
            <p className="font-serif text-2xl text-[#665e57] mb-4">Todavía no hiciste ningún pedido</p>
            <Link href="/colecciones" className="btn-primary">
              <span>Explorar colecciones</span>
            </Link>
          </div>
        ) : (
          <div className="space-y-4">
            {list.map((order) => {
              const tState = transferState(order);
              return (
                <div key={order.id} className="bg-white border border-[#ebcda8]/40 rounded-sm p-6">
                  <div className="flex items-start justify-between gap-4 mb-4 flex-wrap">
                    <div>
                      <p className="font-sans text-xs text-[#a79f99] mb-1">
                        Pedido #{order.id.slice(0, 8).toUpperCase()}
                      </p>
                      <p className="font-sans text-xs text-[#a79f99]">
                        {new Date(order.created_at).toLocaleDateString("es-UY", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {order.payment_method && (
                        <span
                          className={`font-sans text-xs px-3 py-1 rounded-full ${
                            paymentColor[order.payment_method] ?? "bg-[#faf8f5] text-[#665e57]"
                          }`}
                        >
                          {paymentLabel[order.payment_method] ?? order.payment_method}
                        </span>
                      )}
                      <span
                        className={`font-sans text-xs px-3 py-1 rounded-full ${
                          statusColor[order.status] ?? "text-[#665e57] bg-[#fceee5]"
                        }`}
                      >
                        {statusLabel[order.status] ?? order.status}
                      </span>
                    </div>
                  </div>

                  {/* Aviso especial para transferencia */}
                  {tState && tState !== "approved" && (
                    <div
                      className={`mb-4 rounded-lg px-4 py-3 text-sm flex flex-wrap items-center justify-between gap-3 ${
                        tState === "rejected"
                          ? "bg-red-50 text-red-700 border border-red-200"
                          : tState === "verifying"
                          ? "bg-amber-50 text-amber-700 border border-amber-200"
                          : "bg-indigo-50 text-indigo-700 border border-indigo-200"
                      }`}
                    >
                      <span className="font-sans">
                        {tState === "rejected"
                          ? "No recibimos tu transferencia. Verificá los datos."
                          : tState === "verifying"
                          ? "Verificando tu transferencia — te avisamos apenas la confirmemos."
                          : "Esperamos tu transferencia para confirmar el pedido."}
                      </span>
                      <Link
                        href={`/pedido/transferencia?order_id=${order.id}`}
                        className="font-sans text-xs underline whitespace-nowrap"
                      >
                        Ver datos para transferir →
                      </Link>
                    </div>
                  )}

                  <div className="space-y-1 mb-4">
                    {order.order_items.map((item, idx) => (
                      <p key={idx} className="font-sans text-sm text-[#665e57]">
                        {item.quantity}× {item.product_name} — ${item.unit_price.toLocaleString("es-UY")} c/u
                      </p>
                    ))}
                  </div>

                  <div className="border-t border-[#ebcda8]/30 pt-4 flex items-center justify-between">
                    <span className="font-sans text-xs text-[#a79f99]">Total</span>
                    <span className="font-serif text-lg text-[#0c1014]">
                      ${Number(order.total).toLocaleString("es-UY")}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
