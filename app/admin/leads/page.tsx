import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Pedidos mayoristas — Admin" };
export const dynamic = "force-dynamic";

const STATUS_LABELS: Record<string, string> = {
  nuevo: "Nuevo",
  contactado: "Contactado",
  en_proceso: "En proceso",
  cerrado: "Cerrado",
  archivado: "Archivado",
};

const STATUS_STYLES: Record<string, string> = {
  nuevo: "bg-amber-50 text-amber-600 border-amber-200",
  contactado: "bg-sky-50 text-sky-600 border-sky-200",
  en_proceso: "bg-violet-50 text-violet-600 border-violet-200",
  cerrado: "bg-green-50 text-green-600 border-green-200",
  archivado: "bg-[#faf8f5] text-[#a79f99] border-[#ebcda8]",
};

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
      month: "short",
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

export default async function AdminLeadsPage() {
  const supabase = createAdminClient();

  const { data: leads } = await supabase
    .from("leads")
    .select("*")
    .order("created_at", { ascending: false });

  const list = leads ?? [];

  const counts: Record<string, number> = {};
  list.forEach((l) => {
    counts[l.status] = (counts[l.status] ?? 0) + 1;
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8 flex-wrap gap-4">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Pedidos mayoristas</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            Consultas de pedidos mayoristas, eventos y otras recibidas desde el formulario público.
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {Object.keys(STATUS_LABELS).map((s) => (
            <span
              key={s}
              className={`font-sans text-[0.7rem] px-3 py-1.5 rounded-full border ${STATUS_STYLES[s]}`}
            >
              {STATUS_LABELS[s]} · {counts[s] ?? 0}
            </span>
          ))}
        </div>
      </div>

      {list.length === 0 ? (
        <div className="bg-white border border-[#ebcda8]/50 rounded-2xl p-16 text-center shadow-sm">
          <p className="font-sans text-sm text-[#a79f99]">
            Todavía no llegaron pedidos mayoristas ni consultas. Cuando alguien complete el formulario en{" "}
            <Link href="/mayoristas" className="text-[#ee9c60] hover:underline">
              /mayoristas
            </Link>{" "}
            vas a verlo acá.
          </p>
        </div>
      ) : (
        <div className="grid lg:grid-cols-2 gap-5">
          {list.map((l) => {
            const statusKey = String(l.status ?? "nuevo");
            return (
              <Link
                key={l.id}
                href={`/admin/leads/${l.id}`}
                className="block bg-white border border-[#ebcda8]/50 rounded-2xl shadow-sm p-6 hover:border-[#ee9c60]/40 transition-colors"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <span className="font-sans text-[0.65rem] uppercase tracking-[0.18em] text-[#a79f99]">
                        {TYPE_LABELS[l.lead_type] ?? l.lead_type}
                      </span>
                      <span
                        className={`font-sans text-[0.65rem] uppercase tracking-[0.15em] px-2 py-0.5 rounded-full border ${STATUS_STYLES[statusKey]}`}
                      >
                        {STATUS_LABELS[statusKey] ?? statusKey}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg text-[#0c1014] leading-snug">
                      {l.full_name}
                    </h3>
                    {l.company && (
                      <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                        {l.company}
                      </p>
                    )}
                  </div>
                  <span className="font-sans text-[0.7rem] text-[#a79f99] whitespace-nowrap">
                    {formatDate(l.created_at)}
                  </span>
                </div>

                <div className="grid sm:grid-cols-2 gap-2 mb-4">
                  <p className="font-sans text-xs text-[#665e57] truncate">
                    <span className="text-[#a79f99]">Email:</span>{" "}
                    <span className="text-[#0c1014]">{l.email}</span>
                  </p>
                  {l.phone && (
                    <p className="font-sans text-xs text-[#665e57] truncate">
                      <span className="text-[#a79f99]">Tel:</span>{" "}
                      <span className="text-[#0c1014]">{l.phone}</span>
                    </p>
                  )}
                  {l.event_date && (
                    <p className="font-sans text-xs text-[#665e57]">
                      <span className="text-[#a79f99]">Fecha evento:</span>{" "}
                      <span className="text-[#0c1014]">{formatDay(l.event_date)}</span>
                    </p>
                  )}
                  {l.estimated_quantity && (
                    <p className="font-sans text-xs text-[#665e57]">
                      <span className="text-[#a79f99]">Cantidad:</span>{" "}
                      <span className="text-[#0c1014]">{l.estimated_quantity}</span>
                    </p>
                  )}
                  {l.estimated_budget && (
                    <p className="font-sans text-xs text-[#665e57]">
                      <span className="text-[#a79f99]">Presupuesto:</span>{" "}
                      <span className="text-[#0c1014]">
                        ${Number(l.estimated_budget).toLocaleString("es-UY")}
                      </span>
                    </p>
                  )}
                </div>

                <p className="font-sans text-sm text-[#665e57] leading-relaxed line-clamp-3 border-t border-[#ebcda8]/30 pt-4">
                  {l.message}
                </p>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
