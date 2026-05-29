import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Pedidos — Admin" };

const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente",
  paid: "Pagado",
  processing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};

const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-50 text-amber-600",
  paid: "bg-green-50 text-green-600",
  processing: "bg-blue-50 text-blue-600",
  shipped: "bg-purple-50 text-purple-600",
  delivered: "bg-emerald-50 text-emerald-600",
  cancelled: "bg-red-50 text-red-400",
};

const DELIVERY_LABELS: Record<string, string> = {
  local: "Local",
  departamental: "Dpto.",
  retiro: "Retiro",
};

const PAYMENT_LABELS: Record<string, string> = {
  mercadopago: "MercadoPago",
  cash: "Efectivo",
  transfer: "Transferencia",
};

const PAYMENT_COLORS: Record<string, string> = {
  mercadopago: "bg-sky-50 text-sky-600",
  cash: "bg-amber-50 text-amber-700",
  transfer: "bg-indigo-50 text-indigo-700",
};

const PAYMENT_ICONS: Record<string, string> = {
  mercadopago: "◉",
  cash: "◐",
  transfer: "◍",
};

export default async function AdminPedidosPage() {
  const supabase = createAdminClient();

  const { data: orders } = await supabase
    .from("orders")
    .select(`
      id, status, total, created_at, customer_email, delivery_type, payment_method,
      transfer_marked_paid_at, transfer_approved_at, transfer_rejected_at,
      profiles (full_name),
      order_items (product_name, quantity)
    `)
    .order("created_at", { ascending: false });

  const pendingTransfers = (orders ?? []).filter(
    (o) =>
      o.payment_method === "transfer" &&
      o.transfer_marked_paid_at &&
      !o.transfer_approved_at &&
      o.status !== "paid" &&
      o.status !== "cancelled"
  ).length;

  return (
    <div>
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Pedidos</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            {orders?.length ?? 0} pedidos en total
          </p>
        </div>
        {pendingTransfers > 0 && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-xl px-4 py-2.5 font-sans text-xs text-indigo-700">
            <span className="font-semibold">{pendingTransfers}</span>{" "}
            {pendingTransfers === 1 ? "transferencia" : "transferencias"} esperando aprobación
          </div>
        )}
      </div>

      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
        {(!orders || orders.length === 0) ? (
          <div className="p-12 text-center">
            <p className="font-sans text-sm text-[#a79f99]">No hay pedidos aún.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-[#ebcda8]/40 bg-[#faf8f5]">
                  {["#", "Cliente", "Items", "Entrega", "Pago", "Total", "Estado", "Fecha", ""].map((h) => (
                    <th
                      key={h}
                      className="font-sans text-xs uppercase tracking-widest text-[#a79f99] px-4 py-3 text-left whitespace-nowrap"
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ebcda8]/30">
                {orders.map((o) => {
                  const profile = o.profiles as { full_name: string } | null;
                  const items = o.order_items as { product_name: string; quantity: number }[];
                  return (
                    <tr key={o.id} className="hover:bg-[#faf8f5] transition-colors">
                      <td className="px-4 py-3 font-sans text-xs text-[#a79f99]">
                        #{o.id.slice(0, 8).toUpperCase()}
                      </td>
                      <td className="px-4 py-3">
                        <p className="font-sans text-sm text-[#0c1014]">
                          {profile?.full_name ?? "—"}
                        </p>
                        {o.customer_email && (
                          <p className="font-sans text-xs text-[#a79f99] truncate max-w-[160px]">
                            {o.customer_email}
                          </p>
                        )}
                      </td>
                      <td className="px-4 py-3 font-sans text-xs text-[#665e57] max-w-[180px]">
                        <p className="truncate">
                          {items.map((i) => `${i.quantity}× ${i.product_name}`).join(", ")}
                        </p>
                      </td>
                      <td className="px-4 py-3">
                        {o.delivery_type ? (
                          <span className="font-sans text-xs bg-[#faf8f5] text-[#665e57] px-2 py-0.5 rounded-full">
                            {DELIVERY_LABELS[o.delivery_type] ?? o.delivery_type}
                          </span>
                        ) : (
                          <span className="text-[#a79f99]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {o.payment_method ? (
                          <div className="flex flex-col gap-1">
                            <span
                              className={`inline-flex items-center gap-1 font-sans text-xs px-2 py-0.5 rounded-full w-fit ${
                                PAYMENT_COLORS[o.payment_method] ?? "bg-[#faf8f5] text-[#665e57]"
                              }`}
                            >
                              <span className="text-[10px]">{PAYMENT_ICONS[o.payment_method] ?? "•"}</span>
                              {PAYMENT_LABELS[o.payment_method] ?? o.payment_method}
                            </span>
                            {o.payment_method === "transfer" &&
                              o.transfer_marked_paid_at &&
                              !o.transfer_approved_at &&
                              o.status !== "paid" &&
                              o.status !== "cancelled" && (
                                <span className="inline-flex items-center gap-1 font-sans text-[10px] bg-indigo-100 text-indigo-700 px-2 py-0.5 rounded-full w-fit">
                                  ● Verificar
                                </span>
                              )}
                            {o.payment_method === "transfer" &&
                              o.transfer_rejected_at &&
                              !o.transfer_approved_at && (
                                <span className="inline-flex items-center gap-1 font-sans text-[10px] bg-red-50 text-red-600 px-2 py-0.5 rounded-full w-fit">
                                  ✗ Rechazada
                                </span>
                              )}
                          </div>
                        ) : (
                          <span className="text-[#a79f99]">—</span>
                        )}
                      </td>
                      <td className="px-4 py-3 font-sans text-sm font-semibold text-[#ee9c60]">
                        ${Number(o.total).toLocaleString("es-UY")}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`font-sans text-xs px-2 py-1 rounded-full ${
                            STATUS_COLORS[o.status] ?? "bg-[#faf8f5] text-[#a79f99]"
                          }`}
                        >
                          {STATUS_LABELS[o.status] ?? o.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 font-sans text-xs text-[#a79f99] whitespace-nowrap">
                        {new Date(o.created_at).toLocaleDateString("es-UY")}
                      </td>
                      <td className="px-4 py-3">
                        <Link
                          href={`/admin/pedidos/${o.id}`}
                          className="font-sans text-xs text-[#a79f99] hover:text-[#ee9c60] transition-colors whitespace-nowrap"
                        >
                          Ver →
                        </Link>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
