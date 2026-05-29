import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { createAdminClient } from "@/lib/supabase/admin";
import { updateOrderStatus } from "@/lib/actions/products";
import { approveTransfer, rejectTransfer } from "@/lib/actions/bank";

const STATUS_OPTIONS = ["pending", "paid", "processing", "shipped", "delivered", "cancelled"];
const STATUS_LABELS: Record<string, string> = {
  pending: "Pendiente de pago",
  paid: "Pago confirmado",
  processing: "En preparación",
  shipped: "Enviado",
  delivered: "Entregado",
  cancelled: "Cancelado",
};
const STATUS_COLORS: Record<string, string> = {
  pending: "bg-amber-50 text-amber-600 border-amber-200",
  paid: "bg-green-50 text-green-600 border-green-200",
  processing: "bg-blue-50 text-blue-600 border-blue-200",
  shipped: "bg-purple-50 text-purple-600 border-purple-200",
  delivered: "bg-emerald-50 text-emerald-600 border-emerald-200",
  cancelled: "bg-red-50 text-red-400 border-red-200",
};
const DELIVERY_LABELS: Record<string, string> = {
  local: "Envío local (Maldonado)",
  departamental: "Envío a otro departamento",
  retiro: "Retiro en punto de entrega",
};
const PAYMENT_LABELS: Record<string, string> = {
  mercadopago: "MercadoPago",
  cash: "Efectivo en la entrega",
  transfer: "Transferencia bancaria",
};
const PAYMENT_ICONS: Record<string, string> = {
  mercadopago: "◉",
  cash: "◐",
  transfer: "◍",
};
const PAYMENT_COLORS: Record<string, string> = {
  mercadopago: "bg-sky-50 text-sky-700 border-sky-200",
  cash: "bg-amber-50 text-amber-700 border-amber-200",
  transfer: "bg-indigo-50 text-indigo-700 border-indigo-200",
};

export default async function AdminPedidoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const { data: order } = await supabase
    .from("orders")
    .select(`
      *,
      order_items (*),
      profiles (full_name, phone),
      coupons (code, type, value)
    `)
    .eq("id", id)
    .single();

  if (!order) notFound();

  const address = order.shipping_address as {
    street: string;
    city: string;
    department: string;
    zip: string;
  } | null;
  const profile = order.profiles as { full_name: string; phone: string } | null;
  const coupon = order.coupons as { code: string; type: string; value: number } | null;

  const subtotal = order.total - (order.shipping_cost ?? 0) + (order.discount_amount ?? 0);

  const paymentMethod = order.payment_method ?? "mercadopago";
  const phoneCountry = order.customer_phone_country as string | null;
  const phone = order.customer_phone as string | null;
  const fullPhone = phone ? `${phoneCountry ?? ""}${phone}`.trim() : null;
  const waNumber = fullPhone ? fullPhone.replace(/[^\d]/g, "") : null;
  const itemCount = (order.order_items as unknown as { quantity: number }[]).reduce(
    (sum, i) => sum + Number(i.quantity),
    0
  );

  return (
    <div>
      <Link
        href="/admin/pedidos"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-8 inline-flex items-center gap-1"
      >
        ← Volver a pedidos
      </Link>

      {/* Header */}
      <div className="flex flex-wrap items-start justify-between gap-4 mb-6">
        <div>
          <div className="flex items-center gap-3 mb-1.5 flex-wrap">
            <h1 className="font-serif text-3xl text-[#0c1014]">
              Pedido #{order.id.slice(0, 8).toUpperCase()}
            </h1>
            <span
              className={`font-sans text-xs px-3 py-1 rounded-full border ${
                STATUS_COLORS[order.status] ?? "bg-[#faf8f5] text-[#a79f99] border-[#ebcda8]/50"
              }`}
            >
              {STATUS_LABELS[order.status] ?? order.status}
            </span>
            <span
              className={`inline-flex items-center gap-1 font-sans text-xs px-3 py-1 rounded-full border ${
                PAYMENT_COLORS[paymentMethod] ?? "bg-[#faf8f5] text-[#a79f99] border-[#ebcda8]/50"
              }`}
            >
              <span>{PAYMENT_ICONS[paymentMethod] ?? "•"}</span>
              {PAYMENT_LABELS[paymentMethod] ?? paymentMethod}
            </span>
          </div>
          <p className="font-sans text-xs text-[#a79f99]">
            {new Date(order.created_at).toLocaleDateString("es-UY", {
              day: "numeric",
              month: "long",
              year: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
          </p>
        </div>

        {/* Cambiar estado */}
        <form
          action={async (formData: FormData) => {
            "use server";
            await updateOrderStatus(id, formData.get("status") as string);
          }}
          className="flex items-center gap-2"
        >
          <select
            name="status"
            defaultValue={order.status}
            className="bg-white border border-[#ebcda8] rounded-xl px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10"
          >
            {STATUS_OPTIONS.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
          <button
            type="submit"
            className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors"
          >
            Actualizar
          </button>
        </form>
      </div>

      {/* Resumen rápido en tarjetas */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
        <div className="bg-white rounded-xl border border-[#ebcda8]/50 shadow-sm p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-[#a79f99]">Total</p>
          <p className="font-serif text-2xl text-[#ee9c60] mt-1">
            ${Number(order.total).toLocaleString("es-UY")}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#ebcda8]/50 shadow-sm p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-[#a79f99]">Productos</p>
          <p className="font-serif text-2xl text-[#0c1014] mt-1">{itemCount}</p>
        </div>
        <div className="bg-white rounded-xl border border-[#ebcda8]/50 shadow-sm p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-[#a79f99]">Entrega</p>
          <p className="font-sans text-sm text-[#0c1014] mt-1.5 leading-snug">
            {DELIVERY_LABELS[order.delivery_type]?.split(" (")[0] ?? order.delivery_type ?? "—"}
          </p>
        </div>
        <div className="bg-white rounded-xl border border-[#ebcda8]/50 shadow-sm p-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-[#a79f99]">Pago</p>
          <p className="font-sans text-sm text-[#0c1014] mt-1.5 leading-snug">
            {PAYMENT_LABELS[paymentMethod]?.split(" en")[0] ?? paymentMethod}
          </p>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Columna izquierda — cliente y entrega */}
        <div className="lg:col-span-2 space-y-4">
          {/* Info del cliente */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
            <h2 className="font-serif text-lg text-[#0c1014] mb-4">Cliente</h2>
            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
              <div>
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-1">Nombre</dt>
                <dd className="font-sans text-sm text-[#0c1014]">{profile?.full_name ?? "—"}</dd>
              </div>
              <div>
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-1">Email</dt>
                <dd className="font-sans text-sm text-[#0c1014] break-all">
                  {order.customer_email ? (
                    <a
                      href={`mailto:${order.customer_email}`}
                      className="hover:text-[#ee9c60] transition-colors"
                    >
                      {order.customer_email}
                    </a>
                  ) : (
                    "—"
                  )}
                </dd>
              </div>
              <div>
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-1">Teléfono</dt>
                <dd className="font-sans text-sm text-[#0c1014]">
                  {fullPhone ? (
                    <div className="flex items-center gap-2 flex-wrap">
                      <a
                        href={`tel:${fullPhone.replace(/\s/g, "")}`}
                        className="hover:text-[#ee9c60] transition-colors"
                      >
                        {fullPhone}
                      </a>
                      {waNumber && (
                        <a
                          href={`https://wa.me/${waNumber}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-xs bg-green-50 text-green-700 hover:bg-green-100 px-2 py-0.5 rounded-full transition-colors"
                        >
                          WhatsApp →
                        </a>
                      )}
                    </div>
                  ) : profile?.phone ? (
                    <span className="text-[#665e57]">{profile.phone}</span>
                  ) : (
                    <span className="text-[#a79f99]">—</span>
                  )}
                </dd>
              </div>
              {order.secondary_email && (
                <div>
                  <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-1">
                    Email adicional
                  </dt>
                  <dd className="font-sans text-sm text-[#0c1014] break-all">
                    <a
                      href={`mailto:${order.secondary_email}`}
                      className="hover:text-[#ee9c60] transition-colors"
                    >
                      {order.secondary_email}
                    </a>
                  </dd>
                </div>
              )}
            </dl>
          </div>

          {/* Entrega */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-4">
              <h2 className="font-serif text-lg text-[#0c1014]">Entrega</h2>
              {order.shipping_cost !== null && order.shipping_cost !== undefined && (
                <span className="font-sans text-xs bg-[#fceee5] text-[#ee9c60] px-3 py-1 rounded-full">
                  {order.shipping_cost === 0
                    ? "Sin costo"
                    : `Envío $${Number(order.shipping_cost).toLocaleString("es-UY")}`}
                </span>
              )}
            </div>
            <p className="font-sans text-sm font-medium text-[#0c1014] mb-3">
              {DELIVERY_LABELS[order.delivery_type] ?? order.delivery_type ?? "—"}
            </p>
            {address ? (
              <div className="bg-[#faf8f5] rounded-xl p-4 border border-[#ebcda8]/40">
                <p className="font-sans text-sm text-[#0c1014] leading-relaxed">
                  <span className="block font-medium">{address.street}</span>
                  <span className="block text-[#665e57]">
                    {address.city}
                    {address.department && `, ${address.department}`}
                    {address.zip && ` — CP ${address.zip}`}
                  </span>
                </p>
              </div>
            ) : (
              <p className="font-sans text-sm text-[#a79f99] italic">
                Sin dirección — el cliente retira en punto de entrega
              </p>
            )}
          </div>

          {/* Método de pago */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
            <h2 className="font-serif text-lg text-[#0c1014] mb-4">Método de pago</h2>
            <div
              className={`flex items-center gap-3 p-4 rounded-xl border ${
                PAYMENT_COLORS[paymentMethod] ?? "bg-[#faf8f5] border-[#ebcda8]/40"
              }`}
            >
              <span className="text-2xl">{PAYMENT_ICONS[paymentMethod] ?? "•"}</span>
              <div className="flex-1">
                <p className="font-sans text-sm font-semibold">
                  {PAYMENT_LABELS[paymentMethod] ?? paymentMethod}
                </p>
                <p className="font-sans text-xs opacity-80 mt-0.5">
                  {paymentMethod === "cash"
                    ? "Coordinar el cobro al entregar el pedido"
                    : paymentMethod === "transfer"
                    ? "Verificar que la transferencia llegó antes de aprobar"
                    : "Pago procesado online por MercadoPago"}
                </p>
              </div>
            </div>

            {(order.mp_payment_id || order.mp_status) && (
              <div className="mt-3 pt-3 border-t border-[#ebcda8]/40 space-y-1">
                {order.mp_payment_id && (
                  <p className="font-sans text-xs text-[#665e57]">
                    <span className="text-[#a79f99]">ID Pago:</span>{" "}
                    <span className="font-mono">{order.mp_payment_id}</span>
                  </p>
                )}
                {order.mp_status && (
                  <p className="font-sans text-xs text-[#665e57]">
                    <span className="text-[#a79f99]">Estado MP:</span> {order.mp_status}
                  </p>
                )}
              </div>
            )}

            {paymentMethod === "transfer" && (
              <div className="mt-4 pt-4 border-t border-[#ebcda8]/40 space-y-3">
                <div className="space-y-1.5">
                  <p className="font-sans text-xs text-[#665e57]">
                    <span className="text-[#a79f99]">Cliente reportó pago:</span>{" "}
                    {order.transfer_marked_paid_at
                      ? new Date(order.transfer_marked_paid_at).toLocaleString("es-UY", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Aún no"}
                  </p>
                  {order.transfer_approved_at && (
                    <p className="font-sans text-xs text-green-700">
                      <span className="opacity-70">Aprobada:</span>{" "}
                      {new Date(order.transfer_approved_at).toLocaleString("es-UY", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                  {order.transfer_rejected_at && !order.transfer_approved_at && (
                    <p className="font-sans text-xs text-red-600">
                      <span className="opacity-70">Rechazada:</span>{" "}
                      {new Date(order.transfer_rejected_at).toLocaleString("es-UY", {
                        day: "numeric",
                        month: "short",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  )}
                  {order.transfer_admin_note && (
                    <p className="font-sans text-xs text-[#665e57] bg-[#faf8f5] rounded p-2 mt-1">
                      <span className="text-[#a79f99]">Nota:</span> {order.transfer_admin_note}
                    </p>
                  )}
                </div>

                <form
                  action={async (formData: FormData) => {
                    "use server";
                    const decision = formData.get("decision") as string;
                    const note = (formData.get("note") as string) || undefined;
                    if (decision === "approve") {
                      await approveTransfer(id, note);
                    } else if (decision === "reject") {
                      await rejectTransfer(id, note);
                    }
                  }}
                  className="space-y-2"
                >
                  <label className="block font-sans text-[10px] uppercase tracking-widest text-[#a79f99]">
                    Nota interna (opcional)
                  </label>
                  <textarea
                    name="note"
                    rows={2}
                    defaultValue={order.transfer_admin_note ?? ""}
                    placeholder="Comprobante recibido, monto verificado, etc."
                    className="w-full bg-white border border-[#ebcda8] rounded-lg px-3 py-2 font-sans text-xs text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all resize-none"
                  />
                  <div className="flex gap-2 flex-wrap">
                    <button
                      type="submit"
                      name="decision"
                      value="approve"
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white font-sans text-xs px-4 py-2.5 rounded-lg transition-colors"
                    >
                      ✓ Aprobar — la transferencia llegó
                    </button>
                    <button
                      type="submit"
                      name="decision"
                      value="reject"
                      className="flex-1 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 font-sans text-xs px-4 py-2.5 rounded-lg transition-colors"
                    >
                      ✗ No llegó
                    </button>
                  </div>
                  <p className="font-sans text-[11px] text-[#a79f99] leading-relaxed">
                    Al aprobar, el pedido pasa automáticamente a estado <span className="text-[#665e57]">Pago confirmado</span>.
                  </p>
                </form>
              </div>
            )}
          </div>

          {/* Notas */}
          {order.notes && (
            <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
              <h2 className="font-serif text-lg text-[#0c1014] mb-3">Notas del pedido</h2>
              <p className="font-sans text-sm text-[#665e57] leading-relaxed whitespace-pre-line">
                {order.notes}
              </p>
            </div>
          )}
        </div>

        {/* Columna derecha — productos y totales */}
        <div className="space-y-4">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
            <h2 className="font-serif text-lg text-[#0c1014] mb-4">Productos</h2>
            <div className="space-y-4 mb-5">
              {(
                order.order_items as {
                  id: string;
                  product_name: string;
                  product_image: string | null;
                  variant_name: string | null;
                  selected_options?:
                    | { option_name: string; value_name: string; extra_price: number }[]
                    | null;
                  box_template_id?: string | null;
                  box_name?: string | null;
                  box_image?: string | null;
                  box_contents?:
                    | {
                        product_name: string;
                        variant_name: string | null;
                        quantity: number;
                        unit_price: number;
                        selected_options: {
                          option_name: string;
                          value_name: string;
                          extra_price: number;
                        }[];
                      }[]
                    | null;
                  quantity: number;
                  unit_price: number;
                  total: number;
                }[]
              ).map((item) => {
                const isBox = !!item.box_template_id;
                const displayName = isBox ? item.box_name ?? item.product_name : item.product_name;
                const displayImage = isBox ? item.box_image ?? item.product_image : item.product_image;
                return (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="relative w-14 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-[#fceee5]">
                      {displayImage && (
                        <Image
                          src={displayImage}
                          alt={displayName}
                          fill
                          className="object-cover"
                          sizes="56px"
                        />
                      )}
                      {isBox && (
                        <span className="absolute top-1 left-1 inline-block px-1 py-0.5 bg-[#0c1014] text-[#fceee5] text-[0.5rem] font-sans uppercase tracking-[0.1em] rounded">
                          Box
                        </span>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-sm text-[#0c1014] leading-snug">
                        {displayName}
                      </p>
                      {item.variant_name && (
                        <p className="font-sans text-xs text-[#665e57] mt-0.5">
                          {item.variant_name}
                        </p>
                      )}
                      {item.selected_options && item.selected_options.length > 0 && (
                        <ul className="font-sans text-xs text-[#665e57] mt-0.5 space-y-0.5">
                          {item.selected_options.map((o, idx) => (
                            <li key={idx}>
                              {o.option_name}: {o.value_name}
                              {o.extra_price > 0 && (
                                <span className="text-[#ee9c60]">
                                  {" "}
                                  (+${Number(o.extra_price).toLocaleString("es-UY")})
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      {isBox && item.box_contents && item.box_contents.length > 0 && (
                        <ul className="font-sans text-xs text-[#665e57] mt-1 space-y-0.5 pl-3 border-l-2 border-[#ebcda8]/50">
                          {item.box_contents.map((c, idx) => (
                            <li key={idx}>
                              {c.product_name}
                              {c.quantity > 1 && ` ×${c.quantity}`}
                              {c.variant_name && (
                                <span className="text-[#a79f99]"> — {c.variant_name}</span>
                              )}
                              {c.selected_options.length > 0 && (
                                <span className="text-[#a79f99]">
                                  {" "}
                                  (
                                  {c.selected_options
                                    .map((o) => `${o.option_name}: ${o.value_name}`)
                                    .join(", ")}
                                  )
                                </span>
                              )}
                            </li>
                          ))}
                        </ul>
                      )}
                      <p className="font-sans text-xs text-[#a79f99] mt-1">
                        {item.quantity} × ${Number(item.unit_price).toLocaleString("es-UY")}
                      </p>
                    </div>
                    <span className="font-sans text-sm text-[#665e57] font-medium flex-shrink-0">
                      ${Number(item.total).toLocaleString("es-UY")}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Desglose de totales */}
            <div className="border-t border-[#ebcda8]/40 pt-4 space-y-2">
              <div className="flex justify-between">
                <span className="font-sans text-xs text-[#a79f99]">Subtotal</span>
                <span className="font-sans text-sm text-[#665e57]">
                  ${subtotal.toLocaleString("es-UY")}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="font-sans text-xs text-[#a79f99]">Envío</span>
                <span className="font-sans text-sm text-[#665e57]">
                  {order.shipping_cost === 0 ? (
                    <span className="text-green-600">Gratis</span>
                  ) : (
                    `$${Number(order.shipping_cost ?? 0).toLocaleString("es-UY")}`
                  )}
                </span>
              </div>
              {order.discount_amount > 0 && (
                <div className="flex justify-between">
                  <span className="font-sans text-xs text-green-600">
                    Descuento
                    {coupon && (
                      <span className="ml-1 bg-green-50 px-1.5 py-0.5 rounded text-[10px]">
                        {coupon.code}
                      </span>
                    )}
                  </span>
                  <span className="font-sans text-sm text-green-600 font-medium">
                    −${Number(order.discount_amount).toLocaleString("es-UY")}
                  </span>
                </div>
              )}
              <div className="flex justify-between pt-2 border-t border-[#ebcda8]/40">
                <span className="font-sans text-sm font-semibold text-[#0c1014]">Total</span>
                <span className="font-serif text-xl text-[#0c1014]">
                  ${Number(order.total).toLocaleString("es-UY")}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
