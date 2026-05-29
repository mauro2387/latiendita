"use client";

import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import { createOrder, createMercadoPagoPreference } from "@/lib/actions/checkout";
import { validateCoupon } from "@/lib/actions/coupons";

const COUNTRY_CODES: { code: string; flag: string; name: string }[] = [
  { code: "+598", flag: "🇺🇾", name: "Uruguay" },
  { code: "+54", flag: "🇦🇷", name: "Argentina" },
  { code: "+55", flag: "🇧🇷", name: "Brasil" },
  { code: "+56", flag: "🇨🇱", name: "Chile" },
  { code: "+595", flag: "🇵🇾", name: "Paraguay" },
  { code: "+591", flag: "🇧🇴", name: "Bolivia" },
  { code: "+51", flag: "🇵🇪", name: "Perú" },
  { code: "+57", flag: "🇨🇴", name: "Colombia" },
  { code: "+58", flag: "🇻🇪", name: "Venezuela" },
  { code: "+593", flag: "🇪🇨", name: "Ecuador" },
  { code: "+1", flag: "🇺🇸", name: "EE.UU. / Canadá" },
  { code: "+52", flag: "🇲🇽", name: "México" },
  { code: "+34", flag: "🇪🇸", name: "España" },
  { code: "+39", flag: "🇮🇹", name: "Italia" },
  { code: "+33", flag: "🇫🇷", name: "Francia" },
  { code: "+49", flag: "🇩🇪", name: "Alemania" },
  { code: "+44", flag: "🇬🇧", name: "Reino Unido" },
];

interface CartProductOption {
  option_id: string;
  option_name: string;
  value_id: string;
  value_name: string;
  extra_price: number;
}

interface CartBoxContentItem {
  product_name: string;
  variant_name: string | null;
  quantity: number;
  selected_options: CartProductOption[];
}

interface CartItem {
  id: string;
  quantity: number;
  variant_id: string | null;
  selected_options: CartProductOption[] | null;
  box_template_id: string | null;
  box_contents: CartBoxContentItem[] | null;
  box_unit_price: number | null;
  products: {
    id: string;
    name: string;
    price: number;
    image_url: string | null;
  } | null;
  product_variants: {
    id: string;
    name: string;
    price: number;
  } | null;
  box_templates: {
    id: string;
    name: string;
    image_url: string | null;
  } | null;
}

interface ShippingSetting {
  type: string;
  cost: number;
  label: string;
}

interface CheckoutFormProps {
  cartItems: CartItem[];
  subtotal: number;
  userEmail: string;
  userName: string;
  userPhone?: string;
  shippingSettings: ShippingSetting[];
}

function splitPhone(stored: string | undefined | null): { country: string; number: string } {
  if (!stored) return { country: "+598", number: "" };
  const trimmed = stored.trim();
  // Formato esperado al guardar: "+598 99 123 456"
  const match = trimmed.match(/^(\+\d{1,4})\s*(.*)$/);
  if (match) {
    const country = match[1];
    const known = COUNTRY_CODES.find((c) => c.code === country);
    return { country: known ? country : "+598", number: match[2].trim() };
  }
  return { country: "+598", number: trimmed };
}

const DELIVERY_ICONS: Record<string, string> = {
  local: "◈",
  departamental: "◻",
  retiro: "◇",
};

const inputClass =
  "w-full border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass =
  "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";

export default function CheckoutForm({
  cartItems,
  subtotal,
  userEmail,
  userName,
  userPhone,
  shippingSettings,
}: CheckoutFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);

  const initialPhone = splitPhone(userPhone);

  const [deliveryType, setDeliveryType] = useState<"local" | "departamental" | "retiro">("departamental");
  const [paymentMethod, setPaymentMethod] = useState<"mercadopago" | "cash" | "transfer">("mercadopago");
  const [phoneCountry, setPhoneCountry] = useState(initialPhone.country);
  const [phoneNumber, setPhoneNumber] = useState(initialPhone.number);
  const [couponCode, setCouponCode] = useState("");
  const [couponResult, setCouponResult] = useState<{
    valid: boolean;
    discountAmount?: number;
    error?: string;
    code?: string;
  } | null>(null);
  const [validatingCoupon, setValidatingCoupon] = useState(false);

  const isQuoteShipping = deliveryType === "departamental";
  const shippingCost = isQuoteShipping
    ? 0
    : shippingSettings.find((s) => s.type === deliveryType)?.cost ?? 0;
  const discountAmount = couponResult?.valid ? (couponResult.discountAmount ?? 0) : 0;
  const total = subtotal + shippingCost - discountAmount;

  const cashDisabled = deliveryType === "departamental";

  useEffect(() => {
    if (cashDisabled && paymentMethod === "cash") {
      setPaymentMethod("mercadopago");
    }
  }, [cashDisabled, paymentMethod]);

  const applyCoupon = async () => {
    if (!couponCode.trim()) return;
    setValidatingCoupon(true);
    setCouponResult(null);
    const result = await validateCoupon(couponCode, subtotal);
    setCouponResult({ ...result, code: couponCode });
    setValidatingCoupon(false);
  };

  const removeCoupon = () => {
    setCouponCode("");
    setCouponResult(null);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);

    startTransition(async () => {
      const shippingAddress =
        deliveryType !== "retiro"
          ? {
              street: data.get("street") as string,
              city: data.get("city") as string,
              department: data.get("department") as string,
              zip: data.get("zip") as string,
            }
          : null;

      const trimmedPhone = phoneNumber.trim();

      const result = await createOrder({
        shippingAddress,
        notes: data.get("notes") as string,
        deliveryType,
        customerEmail: data.get("customer_email") as string,
        secondaryEmail: (data.get("secondary_email") as string) || undefined,
        customerPhone: trimmedPhone || undefined,
        customerPhoneCountry: trimmedPhone ? phoneCountry : undefined,
        couponCode: couponResult?.valid ? couponResult.code : undefined,
        shippingCost,
        paymentMethod,
      });

      if ("error" in result) {
        setError(result.error ?? "Error al procesar el pedido");
        return;
      }

      if (paymentMethod === "cash") {
        window.location.href = `/pedido/exito?order_id=${result.orderId}`;
        return;
      }

      if (paymentMethod === "transfer") {
        window.location.href = `/pedido/transferencia?order_id=${result.orderId}`;
        return;
      }

      const mpResult = await createMercadoPagoPreference(result.orderId!);

      if ("error" in mpResult) {
        setError(mpResult.error ?? "Error al conectar con MercadoPago");
        return;
      }

      if (mpResult.init_point) {
        window.location.href = mpResult.init_point;
      }
    });
  };

  return (
    <div className="grid lg:grid-cols-[1fr_380px] gap-10">
      {/* Formulario principal */}
      <form onSubmit={handleSubmit} className="space-y-7">
        {error && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 font-sans">
            {error}
          </div>
        )}

        {/* Contacto */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
          <h2 className="font-serif text-lg text-[#0c1014] mb-1">Contacto</h2>

          <div>
            <label className={labelClass}>Tu email *</label>
            <input
              type="email"
              name="customer_email"
              required
              defaultValue={userEmail}
              className={inputClass}
              placeholder="tu@email.com"
            />
            {userName && (
              <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
                Pedido para <span className="text-[#665e57]">{userName}</span>
              </p>
            )}
          </div>

          <div>
            <label className={labelClass}>Email adicional (opcional)</label>
            <input
              type="email"
              name="secondary_email"
              className={inputClass}
              placeholder="otro@email.com — recibe copia del pedido"
            />
          </div>

          <div>
            <label className={labelClass}>Teléfono (opcional)</label>
            <div className="flex gap-2">
              <select
                value={phoneCountry}
                onChange={(e) => setPhoneCountry(e.target.value)}
                aria-label="Código de país"
                className="border border-[#ebcda8] rounded-lg px-3 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all max-w-[140px]"
              >
                {COUNTRY_CODES.map((c) => (
                  <option key={c.code + c.name} value={c.code}>
                    {c.flag} {c.code} {c.name}
                  </option>
                ))}
              </select>
              <input
                type="tel"
                inputMode="tel"
                value={phoneNumber}
                onChange={(e) => setPhoneNumber(e.target.value.replace(/[^\d\s-]/g, ""))}
                className={`${inputClass} flex-1`}
                placeholder="99 123 456"
                autoComplete="tel-national"
              />
            </div>
            <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
              Para coordinar la entrega si hace falta
            </p>
          </div>
        </div>

        {/* Tipo de entrega */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-4">Entrega</h2>
          <div className="space-y-3">
            {shippingSettings.map((s) => {
              const isSelected = deliveryType === s.type;
              const isQuote = s.type === "departamental";
              return (
                <label
                  key={s.type}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    isSelected
                      ? "border-[#ee9c60] bg-[#fceee5]/30"
                      : "border-[#ebcda8]/60 hover:border-[#ebcda8]"
                  }`}
                >
                  <input
                    type="radio"
                    name="delivery_type"
                    value={s.type}
                    checked={isSelected}
                    onChange={() => setDeliveryType(s.type as "local" | "departamental" | "retiro")}
                    className="sr-only"
                  />
                  <span className={`text-xl ${isSelected ? "text-[#ee9c60]" : "text-[#ebcda8]"}`}>
                    {DELIVERY_ICONS[s.type] ?? "◇"}
                  </span>
                  <div className="flex-1">
                    <p className={`font-sans text-sm font-medium ${isSelected ? "text-[#0c1014]" : "text-[#665e57]"}`}>
                      {s.label}
                    </p>
                    {isQuote && (
                      <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                        Te coordinamos el costo según destino después de la compra.
                      </p>
                    )}
                  </div>
                  <p className={`font-sans text-sm font-semibold ${isSelected ? "text-[#ee9c60]" : "text-[#a79f99]"}`}>
                    {isQuote
                      ? "Consultar precio"
                      : s.cost === 0
                      ? "Gratis"
                      : `$${s.cost.toLocaleString("es-UY")}`}
                  </p>
                </label>
              );
            })}
          </div>
        </div>

        {/* Dirección — solo si no es retiro */}
        {deliveryType !== "retiro" && (
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
            <h2 className="font-serif text-lg text-[#0c1014] mb-1">Dirección de envío</h2>

            <div>
              <label className={labelClass}>Calle y número *</label>
              <input
                type="text"
                name="street"
                required
                placeholder="Ej: Av. 18 de Julio 1234"
                className={inputClass}
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Ciudad *</label>
                <input
                  type="text"
                  name="city"
                  required
                  placeholder={deliveryType === "local" ? "Maldonado" : "Ciudad"}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Departamento *</label>
                <input
                  type="text"
                  name="department"
                  required
                  placeholder={deliveryType === "local" ? "Maldonado" : "Departamento"}
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Código postal</label>
              <input
                type="text"
                name="zip"
                placeholder="Opcional"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Notas para la entrega (opcional)</label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Apto, portero, horario preferido, indicaciones para llegar..."
                className={`${inputClass} resize-none`}
              />
            </div>
          </div>
        )}

        {/* Cupón y notas */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
          <h2 className="font-serif text-lg text-[#0c1014] mb-1">Extras</h2>

          {/* Cupón */}
          <div>
            <label className={labelClass}>Código de descuento</label>
            {couponResult?.valid ? (
              <div className="flex items-center gap-3 p-3 bg-green-50 border border-green-200 rounded-xl">
                <svg className="w-4 h-4 text-green-500 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <p className="flex-1 font-sans text-sm text-green-700">
                  Cupón <span className="font-semibold">{couponCode.toUpperCase()}</span> aplicado
                  — ahorrás{" "}
                  <span className="font-semibold">
                    ${discountAmount.toLocaleString("es-UY")}
                  </span>
                </p>
                <button
                  type="button"
                  onClick={removeCoupon}
                  className="font-sans text-xs text-green-600 hover:text-green-800 underline"
                >
                  Quitar
                </button>
              </div>
            ) : (
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponCode}
                  onChange={(e) => {
                    setCouponCode(e.target.value.toUpperCase());
                    setCouponResult(null);
                  }}
                  placeholder="CÓDIGO"
                  className={`${inputClass} flex-1 uppercase tracking-widest`}
                />
                <button
                  type="button"
                  onClick={applyCoupon}
                  disabled={!couponCode.trim() || validatingCoupon}
                  className="font-sans text-sm px-5 py-3 bg-[#fceee5] text-[#ee9c60] rounded-lg hover:bg-[#ebcda8]/40 transition-colors disabled:opacity-50 whitespace-nowrap"
                >
                  {validatingCoupon ? "..." : "Aplicar"}
                </button>
              </div>
            )}
            {couponResult && !couponResult.valid && couponResult.error && (
              <p className="mt-1.5 font-sans text-xs text-red-500">{couponResult.error}</p>
            )}
          </div>

          {/* Notas — solo se muestran acá si es retiro (en local/departamental viven en la dirección de envío) */}
          {deliveryType === "retiro" && (
            <div>
              <label className={labelClass}>Notas del pedido (opcional)</label>
              <textarea
                name="notes"
                rows={3}
                placeholder="Instrucciones, dedicatoria, horario para coordinar el retiro..."
                className={`${inputClass} resize-none`}
              />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-4">Método de pago</h2>
          <div className="space-y-3">
            {[
              { value: "mercadopago", icon: "◉", label: "MercadoPago", desc: "Tarjeta, débito o efectivo online" },
              { value: "transfer", icon: "◍", label: "Transferencia bancaria", desc: "Te mostramos los datos para transferir" },
              { value: "cash", icon: "◐", label: "Efectivo en la entrega", desc: "Pagás cuando recibís el pedido" },
            ].map((opt) => {
              const isSelected = paymentMethod === opt.value;
              const disabled = opt.value === "cash" && cashDisabled;
              return (
                <label
                  key={opt.value}
                  className={`flex items-center gap-4 p-4 rounded-xl border-2 transition-all ${
                    disabled
                      ? "border-[#ebcda8]/40 bg-[#faf8f5] opacity-60 cursor-not-allowed"
                      : isSelected
                      ? "border-[#ee9c60] bg-[#fceee5]/30 cursor-pointer"
                      : "border-[#ebcda8]/60 hover:border-[#ebcda8] cursor-pointer"
                  }`}
                >
                  <input
                    type="radio"
                    name="payment_method"
                    value={opt.value}
                    checked={isSelected}
                    disabled={disabled}
                    onChange={() => !disabled && setPaymentMethod(opt.value as "mercadopago" | "cash" | "transfer")}
                    className="sr-only"
                  />
                  <span className={`text-xl ${isSelected ? "text-[#ee9c60]" : "text-[#ebcda8]"}`}>
                    {opt.icon}
                  </span>
                  <div className="flex-1">
                    <p className={`font-sans text-sm font-medium ${isSelected ? "text-[#0c1014]" : "text-[#665e57]"}`}>
                      {opt.label}
                    </p>
                    <p className="font-sans text-xs text-[#a79f99]">
                      {disabled
                        ? "No disponible para envíos a otro departamento"
                        : opt.desc}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
          {cashDisabled && (
            <p className="mt-3 font-sans text-xs text-[#a79f99] leading-relaxed">
              Para envíos fuera de Maldonado solo aceptamos pago con MercadoPago. Si querés pagar en
              efectivo, elegí <span className="text-[#665e57]">retiro</span> o{" "}
              <span className="text-[#665e57]">envío local</span>.
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={pending}
          className="w-full btn-primary justify-center disabled:opacity-60 py-4"
        >
          <span>
            {pending
              ? "Procesando..."
              : paymentMethod === "cash"
              ? "Confirmar pedido"
              : paymentMethod === "transfer"
              ? "Ver datos para transferir"
              : "Pagar con MercadoPago"}
          </span>
        </button>

        <p className="text-center font-sans text-xs text-[#a79f99]">
          {paymentMethod === "cash"
            ? "Te contactaremos para coordinar la entrega y el pago en efectivo"
            : paymentMethod === "transfer"
            ? "Te mostraremos los datos bancarios para realizar la transferencia"
            : "Serás redirigida a MercadoPago para completar el pago de forma segura"}
        </p>
      </form>

      {/* Resumen del pedido */}
      <div className="lg:sticky lg:top-8 space-y-4">
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-5">Tu pedido</h2>

          <div className="space-y-4 mb-5">
            {cartItems.map((item) => {
              if (item.box_template_id && item.box_templates) {
                const unit = Number(item.box_unit_price) || 0;
                const contents = item.box_contents ?? [];
                return (
                  <div key={item.id} className="flex items-start gap-3">
                    <div className="relative w-12 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-[#fceee5]">
                      {item.box_templates.image_url && (
                        <Image
                          src={item.box_templates.image_url}
                          alt={item.box_templates.name}
                          fill
                          className="object-cover"
                        />
                      )}
                      <span className="absolute top-0.5 left-0.5 inline-block px-1 py-px bg-[#0c1014] text-[#fceee5] text-[0.5rem] font-sans uppercase tracking-[0.12em] rounded">
                        Box
                      </span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-serif text-sm text-[#0c1014] leading-snug truncate">
                        {item.box_templates.name}
                      </p>
                      <p className="font-sans text-xs text-[#a79f99]">x{item.quantity}</p>
                      {contents.length > 0 && (
                        <ul className="mt-1 font-sans text-[0.65rem] text-[#a79f99] leading-tight space-y-0.5">
                          {contents.slice(0, 4).map((c, idx) => (
                            <li key={idx} className="truncate">
                              · {c.product_name}
                              {c.variant_name ? ` — ${c.variant_name}` : ""}
                              {c.quantity > 1 ? ` ×${c.quantity}` : ""}
                            </li>
                          ))}
                          {contents.length > 4 && (
                            <li className="italic">+ {contents.length - 4} más</li>
                          )}
                        </ul>
                      )}
                    </div>
                    <span className="font-sans text-sm text-[#665e57] font-medium flex-shrink-0">
                      ${(unit * item.quantity).toLocaleString("es-UY")}
                    </span>
                  </div>
                );
              }

              if (!item.products) return null;
              const variantPrice = item.product_variants?.price ?? item.products.price;
              const opts = item.selected_options ?? [];
              const extra = opts.reduce((s, o) => s + (Number(o.extra_price) || 0), 0);
              const unitPrice = variantPrice + extra;

              return (
                <div key={item.id} className="flex items-start gap-3">
                  <div className="relative w-12 h-14 flex-shrink-0 rounded-lg overflow-hidden bg-[#fceee5]">
                    {item.products.image_url && (
                      <Image
                        src={item.products.image_url}
                        alt={item.products.name}
                        fill
                        className="object-cover"
                      />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-serif text-sm text-[#0c1014] leading-snug truncate">
                      {item.products.name}
                    </p>
                    {item.product_variants && (
                      <p className="font-sans text-[0.65rem] text-[#a79f99] truncate">
                        {item.product_variants.name}
                      </p>
                    )}
                    {opts.length > 0 && (
                      <p className="font-sans text-[0.65rem] text-[#a79f99] truncate">
                        {opts.map((o) => `${o.option_name}: ${o.value_name}`).join(" · ")}
                      </p>
                    )}
                    <p className="font-sans text-xs text-[#a79f99]">x{item.quantity}</p>
                  </div>
                  <span className="font-sans text-sm text-[#665e57] font-medium flex-shrink-0">
                    ${(unitPrice * item.quantity).toLocaleString("es-UY")}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Desglose de precios */}
          <div className="border-t border-[#ebcda8]/40 pt-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-sans text-sm text-[#a79f99]">Subtotal</span>
              <span className="font-sans text-sm text-[#665e57]">
                ${subtotal.toLocaleString("es-UY")}
              </span>
            </div>

            <div className="flex items-center justify-between">
              <span className="font-sans text-sm text-[#a79f99]">Envío</span>
              <span className="font-sans text-sm text-[#665e57]">
                {isQuoteShipping ? (
                  <span className="text-[#ee9c60] italic">A consultar</span>
                ) : shippingCost === 0 ? (
                  <span className="text-green-600">Gratis</span>
                ) : (
                  `$${shippingCost.toLocaleString("es-UY")}`
                )}
              </span>
            </div>

            {discountAmount > 0 && (
              <div className="flex items-center justify-between">
                <span className="font-sans text-sm text-green-600">Descuento</span>
                <span className="font-sans text-sm text-green-600 font-medium">
                  −${discountAmount.toLocaleString("es-UY")}
                </span>
              </div>
            )}

            <div className="border-t border-[#ebcda8]/40 pt-3 flex items-center justify-between">
              <span className="font-sans text-sm font-semibold text-[#0c1014]">Total</span>
              <span className="font-serif text-2xl text-[#0c1014]">
                ${total.toLocaleString("es-UY")}
              </span>
            </div>
            {isQuoteShipping && (
              <p className="font-sans text-[0.7rem] text-[#a79f99] leading-relaxed italic">
                * El total no incluye el envío. Te lo cotizamos según destino y lo
                coordinamos por separado.
              </p>
            )}
          </div>
        </div>

        <div className="bg-[#fceee5]/30 rounded-xl border border-[#ebcda8]/40 p-4">
          <p className="font-sans text-xs text-[#a79f99] text-center leading-relaxed">
            Pago seguro con MercadoPago. Aceptamos todas las tarjetas, débito y efectivo.
          </p>
        </div>
      </div>
    </div>
  );
}
