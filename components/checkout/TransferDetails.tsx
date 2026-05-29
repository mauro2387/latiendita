"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { markTransferAsPaid } from "@/lib/actions/bank";
import type { BankSettings } from "@/lib/actions/bank";

interface TransferDetailsProps {
  orderId: string;
  total: number;
  status: string;
  markedPaidAt: string | null;
  approvedAt: string | null;
  rejectedAt: string | null;
  adminNote: string | null;
  bank: BankSettings;
  whatsappNumber?: string;
}

const formatAmount = (n: number, currency: string) => {
  const c = currency || "UYU";
  if (c === "USD") return `US$ ${n.toLocaleString("es-UY", { minimumFractionDigits: 2 })}`;
  return `$ ${n.toLocaleString("es-UY")}`;
};

export default function TransferDetails({
  orderId,
  total,
  status,
  markedPaidAt,
  approvedAt,
  rejectedAt,
  adminNote,
  bank,
  whatsappNumber,
}: TransferDetailsProps) {
  const [pending, startTransition] = useTransition();
  const [copied, setCopied] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [marked, setMarked] = useState<boolean>(Boolean(markedPaidAt));

  const handleCopy = async (value: string, key: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(key);
      setTimeout(() => setCopied(null), 1500);
    } catch {
      setError("No pudimos copiar al portapapeles");
    }
  };

  const handleMarkPaid = () => {
    setError(null);
    startTransition(async () => {
      const result = await markTransferAsPaid(orderId);
      if ("error" in result && result.error) {
        setError(result.error);
        return;
      }
      setMarked(true);
    });
  };

  const rows: { key: string; label: string; value: string | null }[] = [
    { key: "bank", label: "Banco", value: bank.bank_name },
    { key: "holder", label: "Titular", value: bank.account_holder },
    { key: "ci", label: "C.I. / RUT", value: bank.account_holder_id },
    { key: "type", label: "Tipo de cuenta", value: bank.account_type },
    { key: "branch", label: "Sucursal", value: bank.branch },
    { key: "number", label: "Número de cuenta", value: bank.account_number },
    { key: "currency", label: "Moneda", value: bank.currency },
  ].filter((r) => r.value && r.value.trim().length > 0);

  const approved = status === "paid" || Boolean(approvedAt);
  const rejected = Boolean(rejectedAt) && !approved;

  const waMessage = encodeURIComponent(
    `Hola! Acabo de hacer la transferencia del pedido #${orderId
      .slice(0, 8)
      .toUpperCase()}. Te paso el comprobante.`
  );

  return (
    <div className="space-y-6">
      {/* Estado actual */}
      {approved && (
        <div className="bg-green-50 border border-green-200 rounded-2xl p-5">
          <p className="font-sans text-sm text-green-700">
            <span className="font-semibold">¡Transferencia confirmada!</span> Tu pago fue verificado
            y tu pedido está siendo preparado.
          </p>
        </div>
      )}

      {rejected && (
        <div className="bg-red-50 border border-red-200 rounded-2xl p-5">
          <p className="font-sans text-sm text-red-700 mb-1">
            <span className="font-semibold">Aún no recibimos tu transferencia.</span>
          </p>
          {adminNote && (
            <p className="font-sans text-xs text-red-600">{adminNote}</p>
          )}
          <p className="font-sans text-xs text-red-600 mt-2">
            Si ya la hiciste, contactanos para verificar el comprobante.
          </p>
        </div>
      )}

      {!approved && !rejected && marked && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-5">
          <p className="font-sans text-sm text-amber-700">
            <span className="font-semibold">Estamos verificando tu transferencia.</span> Te avisaremos
            apenas confirmemos el pago. Podés cerrar esta página tranquila — los datos quedan en{" "}
            <Link href="/cuenta/pedidos" className="underline">
              Mis pedidos
            </Link>
            .
          </p>
        </div>
      )}

      {/* Monto a transferir */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
        <p className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2">
          Monto a transferir
        </p>
        <div className="flex items-center justify-between gap-4">
          <p className="font-serif text-4xl text-[#ee9c60]">
            {formatAmount(total, bank.currency || "UYU")}
          </p>
          <button
            type="button"
            onClick={() => handleCopy(String(total), "amount")}
            className="font-sans text-xs px-3 py-2 bg-[#fceee5] text-[#ee9c60] rounded-lg hover:bg-[#ebcda8]/40 transition-colors whitespace-nowrap"
          >
            {copied === "amount" ? "✓ Copiado" : "Copiar monto"}
          </button>
        </div>
        <p className="font-sans text-xs text-[#a79f99] mt-3">
          Pedido <span className="font-mono">#{orderId.slice(0, 8).toUpperCase()}</span> — usá este número
          como referencia si tu banco te lo permite.
        </p>
      </div>

      {/* Datos bancarios */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
        <h2 className="font-serif text-lg text-[#0c1014] mb-4">Datos para la transferencia</h2>
        {rows.length === 0 ? (
          <p className="font-sans text-sm text-[#a79f99]">
            Los datos bancarios todavía no fueron configurados. Por favor contactanos para
            recibirlos.
          </p>
        ) : (
          <dl className="divide-y divide-[#ebcda8]/40">
            {rows.map((row) => (
              <div key={row.key} className="grid grid-cols-[110px_1fr_auto] items-center gap-3 py-3">
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99]">
                  {row.label}
                </dt>
                <dd className="font-sans text-sm text-[#0c1014] break-all">{row.value}</dd>
                <button
                  type="button"
                  onClick={() => handleCopy(row.value || "", row.key)}
                  className="font-sans text-[11px] px-2 py-1 bg-[#faf8f5] text-[#665e57] rounded-md hover:bg-[#fceee5] transition-colors whitespace-nowrap"
                >
                  {copied === row.key ? "✓" : "Copiar"}
                </button>
              </div>
            ))}
          </dl>
        )}

        {bank.extra_info && (
          <p className="mt-4 pt-4 border-t border-[#ebcda8]/40 font-sans text-xs text-[#665e57] whitespace-pre-line">
            {bank.extra_info}
          </p>
        )}
      </div>

      {/* Instrucciones */}
      {bank.instructions && (
        <div className="bg-[#fceee5]/30 rounded-2xl border border-[#ebcda8]/40 p-5">
          <p className="font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2">
            Instrucciones
          </p>
          <p className="font-sans text-sm text-[#665e57] leading-relaxed whitespace-pre-line">
            {bank.instructions}
          </p>
          {whatsappNumber && (
            <a
              href={`https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}?text=${waMessage}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-3 font-sans text-xs bg-green-50 text-green-700 hover:bg-green-100 px-3 py-2 rounded-lg transition-colors"
            >
              Enviar comprobante por WhatsApp →
            </a>
          )}
        </div>
      )}

      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3 font-sans">
          {error}
        </div>
      )}

      {/* Botón de listo */}
      {!approved && (
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-2">¿Ya hiciste la transferencia?</h2>
          <p className="font-sans text-sm text-[#a79f99] mb-4 leading-relaxed">
            Hacé click en el botón cuando hayas completado la transferencia. Vamos a verificarla y
            te confirmaremos el pedido por mail.
          </p>
          <button
            type="button"
            onClick={handleMarkPaid}
            disabled={pending || marked}
            className="w-full btn-primary justify-center disabled:opacity-60 py-4"
          >
            <span>
              {pending
                ? "Procesando..."
                : marked
                ? "✓ Transferencia reportada — verificando"
                : "Listo, ya realicé la transferencia"}
            </span>
          </button>
        </div>
      )}

      <div className="flex flex-col sm:flex-row gap-3">
        <Link href="/cuenta/pedidos" className="btn-secondary justify-center flex-1">
          <span>Ver mis pedidos</span>
        </Link>
        <Link href="/colecciones" className="btn-secondary justify-center flex-1">
          <span>Seguir comprando</span>
        </Link>
      </div>
    </div>
  );
}
