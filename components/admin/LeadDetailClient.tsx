"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  updateLeadStatus,
  updateLeadNotes,
  deleteLead,
  type LeadStatus,
} from "@/lib/actions/leads";

interface Lead {
  id: string;
  lead_type: "mayorista" | "evento" | "otro";
  full_name: string;
  email: string;
  phone: string | null;
  company: string | null;
  event_date: string | null;
  estimated_quantity: number | null;
  estimated_budget: number | null;
  message: string;
  status: LeadStatus;
  admin_notes: string | null;
  created_at: string;
}

interface LeadDetailClientProps {
  lead: Lead;
}

const STATUSES: { value: LeadStatus; label: string }[] = [
  { value: "nuevo", label: "Nuevo" },
  { value: "contactado", label: "Contactado" },
  { value: "en_proceso", label: "En proceso" },
  { value: "cerrado", label: "Cerrado" },
  { value: "archivado", label: "Archivado" },
];

const TYPE_LABELS: Record<string, string> = {
  mayorista: "Mayorista",
  evento: "Evento",
  otro: "Otra consulta",
};

function formatDate(value: string | null) {
  if (!value) return "—";
  try {
    return new Date(value).toLocaleString("es-UY", {
      day: "2-digit",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return value;
  }
}

function formatDay(value: string | null) {
  if (!value) return null;
  try {
    return new Date(value + "T00:00:00").toLocaleDateString("es-UY", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  } catch {
    return value;
  }
}

export default function LeadDetailClient({ lead }: LeadDetailClientProps) {
  const router = useRouter();
  const [status, setStatus] = useState<LeadStatus>(lead.status);
  const [notes, setNotes] = useState(lead.admin_notes ?? "");
  const [savedNotes, setSavedNotes] = useState(false);
  const [savedStatus, setSavedStatus] = useState(false);
  const [pending, startTransition] = useTransition();

  const phoneClean = lead.phone?.replace(/[^\d+]/g, "");
  const whatsappHref = phoneClean
    ? `https://wa.me/${phoneClean.replace(/^\+/, "")}?text=${encodeURIComponent(
        `Hola ${lead.full_name.split(" ")[0]}, te escribo de La Tiendita por tu consulta.`,
      )}`
    : null;

  const handleStatusChange = (s: LeadStatus) => {
    setStatus(s);
    setSavedStatus(false);
    startTransition(async () => {
      await updateLeadStatus(lead.id, s);
      setSavedStatus(true);
      router.refresh();
      setTimeout(() => setSavedStatus(false), 1800);
    });
  };

  const handleSaveNotes = () => {
    setSavedNotes(false);
    startTransition(async () => {
      await updateLeadNotes(lead.id, notes);
      setSavedNotes(true);
      router.refresh();
      setTimeout(() => setSavedNotes(false), 1800);
    });
  };

  const handleDelete = () => {
    if (!confirm("¿Eliminar este lead? No se puede deshacer.")) return;
    startTransition(async () => {
      await deleteLead(lead.id);
      router.push("/admin/leads");
    });
  };

  return (
    <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
      <div className="space-y-6">
        <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-7 shadow-sm">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <span className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-[#a79f99]">
              {TYPE_LABELS[lead.lead_type] ?? lead.lead_type}
            </span>
            <span className="font-sans text-[0.65rem] text-[#a79f99]">·</span>
            <span className="font-sans text-[0.7rem] text-[#a79f99]">
              {formatDate(lead.created_at)}
            </span>
          </div>
          <h1 className="font-serif text-3xl text-[#0c1014]">{lead.full_name}</h1>
          {lead.company && (
            <p className="font-sans text-sm text-[#a79f99] mt-1">{lead.company}</p>
          )}

          <div className="grid sm:grid-cols-2 gap-4 mt-6 pt-6 border-t border-[#ebcda8]/40">
            <div>
              <p className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99] mb-1">
                Email
              </p>
              <a
                href={`mailto:${lead.email}`}
                className="font-sans text-sm text-[#0c1014] hover:text-[#ee9c60] transition-colors break-all"
              >
                {lead.email}
              </a>
            </div>
            {lead.phone && (
              <div>
                <p className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99] mb-1">
                  Teléfono
                </p>
                <a
                  href={`tel:${lead.phone}`}
                  className="font-sans text-sm text-[#0c1014] hover:text-[#ee9c60] transition-colors"
                >
                  {lead.phone}
                </a>
                {whatsappHref && (
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ml-3 font-sans text-[0.7rem] text-[#ee9c60] hover:text-[#e08a4a] transition-colors underline"
                  >
                    WhatsApp →
                  </a>
                )}
              </div>
            )}
            {lead.event_date && (
              <div>
                <p className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99] mb-1">
                  Fecha del evento
                </p>
                <p className="font-sans text-sm text-[#0c1014]">
                  {formatDay(lead.event_date)}
                </p>
              </div>
            )}
            {lead.estimated_quantity !== null && lead.estimated_quantity !== undefined && (
              <div>
                <p className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99] mb-1">
                  Cantidad estimada
                </p>
                <p className="font-sans text-sm text-[#0c1014]">
                  {lead.estimated_quantity}
                </p>
              </div>
            )}
            {lead.estimated_budget !== null && lead.estimated_budget !== undefined && (
              <div>
                <p className="font-sans text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99] mb-1">
                  Presupuesto estimado
                </p>
                <p className="font-sans text-sm text-[#0c1014]">
                  ${Number(lead.estimated_budget).toLocaleString("es-UY")}
                </p>
              </div>
            )}
          </div>
        </div>

        <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-7 shadow-sm">
          <h2 className="font-serif text-lg text-[#0c1014] mb-3">Mensaje</h2>
          <p className="font-sans text-sm text-[#665e57] leading-relaxed whitespace-pre-wrap">
            {lead.message}
          </p>
        </div>

        <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-7 shadow-sm">
          <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
            <h2 className="font-serif text-lg text-[#0c1014]">Notas internas</h2>
            {savedNotes && (
              <span className="font-sans text-xs text-green-600">Guardado ✓</span>
            )}
          </div>
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            rows={5}
            placeholder="Notas privadas sobre esta consulta..."
            className="w-full bg-[#faf8f5] border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all resize-none placeholder:text-[#c4bdb8]"
          />
          <div className="mt-3 flex justify-end">
            <button
              type="button"
              onClick={handleSaveNotes}
              disabled={pending}
              className="font-sans text-sm bg-[#0c1014] text-[#fceee5] hover:bg-[#ee9c60] disabled:opacity-50 px-5 py-2 rounded-lg transition-colors"
            >
              {pending ? "Guardando..." : "Guardar notas"}
            </button>
          </div>
        </div>
      </div>

      <aside className="lg:sticky lg:top-8 space-y-5">
        <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-6 shadow-sm">
          <div className="flex items-center justify-between mb-3">
            <h3 className="font-serif text-base text-[#0c1014]">Estado</h3>
            {savedStatus && (
              <span className="font-sans text-xs text-green-600">Actualizado ✓</span>
            )}
          </div>
          <div className="space-y-1.5">
            {STATUSES.map((s) => {
              const isSelected = status === s.value;
              return (
                <button
                  key={s.value}
                  type="button"
                  onClick={() => handleStatusChange(s.value)}
                  disabled={pending}
                  className={`w-full text-left px-3 py-2 rounded-lg font-sans text-sm transition-colors ${
                    isSelected
                      ? "bg-[#fceee5] text-[#0c1014] border border-[#ee9c60]"
                      : "text-[#665e57] hover:bg-[#faf8f5] border border-transparent"
                  } disabled:opacity-50`}
                >
                  {s.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="bg-white border border-red-100 rounded-2xl p-6 shadow-sm">
          <h3 className="font-serif text-base text-[#0c1014] mb-2">Eliminar</h3>
          <p className="font-sans text-xs text-[#a79f99] mb-4 leading-relaxed">
            Si esta consulta ya no es relevante podés archivarla o eliminarla.
          </p>
          <button
            type="button"
            onClick={handleDelete}
            disabled={pending}
            className="w-full font-sans text-sm text-red-500 border border-red-200 hover:bg-red-50 disabled:opacity-50 px-4 py-2 rounded-lg transition-colors"
          >
            Eliminar lead
          </button>
        </div>
      </aside>
    </div>
  );
}
