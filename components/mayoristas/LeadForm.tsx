"use client";

import { useState, useTransition } from "react";
import { createLead, type LeadType } from "@/lib/actions/leads";

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass =
  "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";

const LEAD_TYPES: { value: LeadType; label: string; desc: string }[] = [
  {
    value: "mayorista",
    label: "Pedido mayorista",
    desc: "Cantidades grandes para reventa o regalo corporativo.",
  },
  {
    value: "evento",
    label: "Evento",
    desc: "Casamientos, baby showers, lanzamientos, fiestas.",
  },
  {
    value: "otro",
    label: "Otra consulta",
    desc: "Algo distinto que querés conversar con nosotros.",
  },
];

export default function LeadForm() {
  const [leadType, setLeadType] = useState<LeadType>("mayorista");
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const data = new FormData(e.currentTarget);
    const form = e.currentTarget;

    startTransition(async () => {
      const result = await createLead({
        lead_type: leadType,
        full_name: (data.get("full_name") as string) ?? "",
        email: (data.get("email") as string) ?? "",
        phone: (data.get("phone") as string) || null,
        company: (data.get("company") as string) || null,
        event_date: (data.get("event_date") as string) || null,
        estimated_quantity: data.get("estimated_quantity")
          ? Number(data.get("estimated_quantity"))
          : null,
        estimated_budget: data.get("estimated_budget")
          ? Number(data.get("estimated_budget"))
          : null,
        message: (data.get("message") as string) ?? "",
      });

      if (result && "error" in result && result.error) {
        setError(result.error);
        return;
      }

      setSuccess(true);
      form.reset();
      setLeadType("mayorista");
    });
  };

  if (success) {
    return (
      <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-10 text-center shadow-sm">
        <div className="w-14 h-14 rounded-full bg-[#fceee5] text-[#ee9c60] flex items-center justify-center mx-auto mb-5 text-2xl">
          ✓
        </div>
        <h3 className="font-serif text-2xl text-[#0c1014] mb-3">
          ¡Gracias por escribirnos!
        </h3>
        <p className="font-sans text-sm text-[#665e57] leading-relaxed max-w-md mx-auto mb-6">
          Recibimos tu consulta. Te respondemos en las próximas 24 a 48 hs
          hábiles para conversar los detalles.
        </p>
        <button
          type="button"
          onClick={() => setSuccess(false)}
          className="font-sans text-xs uppercase tracking-[0.15em] text-[#ee9c60] hover:text-[#e08a4a] transition-colors"
        >
          Enviar otra consulta
        </button>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white border border-[#ebcda8]/50 rounded-2xl shadow-sm p-6 md:p-8 space-y-6"
    >
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 font-sans">
          {error}
        </div>
      )}

      <div>
        <label className={labelClass}>Tipo de consulta *</label>
        <div className="grid sm:grid-cols-3 gap-3">
          {LEAD_TYPES.map((t) => {
            const isSelected = leadType === t.value;
            return (
              <button
                type="button"
                key={t.value}
                onClick={() => setLeadType(t.value)}
                className={`text-left p-4 rounded-xl border-2 transition-all ${
                  isSelected
                    ? "border-[#ee9c60] bg-[#fceee5]/30"
                    : "border-[#ebcda8]/60 hover:border-[#ebcda8]"
                }`}
              >
                <p
                  className={`font-sans text-sm font-medium mb-1 ${
                    isSelected ? "text-[#0c1014]" : "text-[#665e57]"
                  }`}
                >
                  {t.label}
                </p>
                <p className="font-sans text-xs text-[#a79f99] leading-relaxed">
                  {t.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Nombre completo *</label>
          <input
            type="text"
            name="full_name"
            required
            className={inputClass}
            placeholder="Tu nombre"
          />
        </div>
        <div>
          <label className={labelClass}>Email *</label>
          <input
            type="email"
            name="email"
            required
            className={inputClass}
            placeholder="tu@email.com"
          />
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-5">
        <div>
          <label className={labelClass}>Teléfono (opcional)</label>
          <input
            type="tel"
            name="phone"
            className={inputClass}
            placeholder="+598 99 123 456"
          />
        </div>
        <div>
          <label className={labelClass}>
            {leadType === "mayorista" ? "Empresa / marca" : "Nombre del evento"} (opcional)
          </label>
          <input
            type="text"
            name="company"
            className={inputClass}
            placeholder={
              leadType === "mayorista" ? "Tu tienda o marca" : "Cumple de Luna / Lanzamiento X"
            }
          />
        </div>
      </div>

      {leadType !== "otro" && (
        <div className="space-y-3">
          <div className="grid sm:grid-cols-3 gap-5">
            <div>
              <label className={labelClass}>
                {leadType === "evento" ? "Fecha del evento" : "Fecha estimada de entrega"}
              </label>
              <input
                type="date"
                name="event_date"
                min={new Date().toISOString().slice(0, 10)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Cantidad estimada</label>
              <input
                type="number"
                name="estimated_quantity"
                min={1}
                step={1}
                className={inputClass}
                placeholder="20"
              />
            </div>
            <div>
              <label className={labelClass}>Presupuesto estimado ($UYU)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#a79f99]">
                  $
                </span>
                <input
                  type="number"
                  name="estimated_budget"
                  min={1}
                  step={1}
                  className={`${inputClass} pl-8`}
                  placeholder="20000"
                />
              </div>
            </div>
          </div>
          <div className="flex items-start gap-2.5 p-3 bg-[#fceee5]/60 border border-[#ebcda8]/60 rounded-lg">
            <span className="text-[#ee9c60] text-base leading-none mt-0.5">◐</span>
            <p className="font-sans text-xs text-[#665e57] leading-relaxed">
              Pedinos con <span className="font-medium text-[#0c1014]">anticipación razonable</span>{" "}
              — los pedidos {leadType === "evento" ? "para eventos" : "mayoristas"} llevan
              tiempo de armado y producción. Cuanto antes nos escribas, mejor podemos
              coordinarlo.
            </p>
          </div>
        </div>
      )}

      <div>
        <label className={labelClass}>Contanos un poco *</label>
        <textarea
          name="message"
          required
          rows={5}
          className={`${inputClass} resize-none`}
          placeholder={
            leadType === "mayorista"
              ? "Qué productos te interesan, cantidades aproximadas, plazos..."
              : leadType === "evento"
              ? "Tipo de evento, fecha, cantidad de invitados, idea general..."
              : "Contanos qué necesitás."
          }
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full justify-center disabled:opacity-60 py-4"
      >
        <span>{pending ? "Enviando..." : "Enviar consulta"}</span>
      </button>

      <p className="text-center font-sans text-xs text-[#a79f99]">
        Te respondemos en 24-48 hs hábiles por email o WhatsApp.
      </p>
    </form>
  );
}
