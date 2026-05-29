import { getShippingSettings, updateShippingCost } from "@/lib/actions/shipping";
import { getBankSettings, updateBankSettings } from "@/lib/actions/bank";

export const metadata = { title: "Configuración — Admin" };

const SHIPPING_LABELS: Record<string, string> = {
  local: "Envío local (Maldonado)",
  departamental: "Envío a otro departamento",
  retiro: "Retiro en punto de entrega",
};

const SHIPPING_DESCRIPTIONS: Record<string, string> = {
  local: "Para entregas dentro de Maldonado",
  departamental: "El costo se cotiza al cliente según destino — en el checkout aparece como “Consultar precio”",
  retiro: "El cliente retira sin costo adicional",
};

export default async function ConfiguracionPage() {
  const [settings, bank] = await Promise.all([getShippingSettings(), getBankSettings()]);

  const inputClass =
    "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
  const labelClass =
    "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">Configuración</h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1">Costos de envío, datos bancarios y ajustes de la tienda</p>
      </div>

      <div className="max-w-xl space-y-6">
        {/* Costos de envío */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-1">Costos de envío</h2>
          <p className="font-sans text-xs text-[#a79f99] mb-6">
            Estos valores se muestran automáticamente en el checkout cuando el cliente elige el tipo de entrega.
          </p>

          <div className="space-y-5">
            {(["local", "departamental", "retiro"] as const).map((type) => {
              const setting = settings.find((s) => s.type === type);
              const currentCost = setting?.cost ?? 0;
              const isFixed = type === "retiro" || type === "departamental";

              return (
                <div key={type} className="border border-[#ebcda8]/40 rounded-xl p-4">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <p className="font-sans text-sm font-medium text-[#0c1014]">
                        {SHIPPING_LABELS[type]}
                      </p>
                      <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                        {SHIPPING_DESCRIPTIONS[type]}
                      </p>
                    </div>
                    {type === "retiro" && (
                      <span className="font-sans text-xs bg-green-50 text-green-600 px-2 py-0.5 rounded-full">
                        Gratis
                      </span>
                    )}
                    {type === "departamental" && (
                      <span className="font-sans text-xs bg-amber-50 text-amber-600 px-2 py-0.5 rounded-full whitespace-nowrap">
                        A consultar
                      </span>
                    )}
                  </div>
                  <form
                    action={async (formData: FormData) => {
                      "use server";
                      const cost = parseFloat(formData.get("cost") as string) || 0;
                      await updateShippingCost(type, cost);
                    }}
                    className="flex items-center gap-3"
                  >
                    <div className="relative flex-1">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-sans text-sm text-[#a79f99]">
                        $
                      </span>
                      <input
                        type="number"
                        name="cost"
                        min="0"
                        step="1"
                        defaultValue={currentCost}
                        className={`${inputClass} pl-8`}
                        placeholder="0"
                        disabled={isFixed}
                      />
                    </div>
                    <button
                      type="submit"
                      disabled={isFixed}
                      className="bg-[#ee9c60] hover:bg-[#e08a4a] disabled:opacity-40 text-white font-sans text-xs px-4 py-2.5 rounded-lg transition-colors whitespace-nowrap"
                    >
                      Guardar
                    </button>
                  </form>
                </div>
              );
            })}
          </div>
        </div>

        {/* Datos bancarios */}
        <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
          <h2 className="font-serif text-lg text-[#0c1014] mb-1">Datos bancarios para transferencias</h2>
          <p className="font-sans text-xs text-[#a79f99] mb-6">
            Estos datos se muestran a los clientes que eligen pagar por transferencia. Mantenelos actualizados.
          </p>

          <form
            action={async (formData: FormData) => {
              "use server";
              await updateBankSettings(formData);
            }}
            className="space-y-4"
          >
            <label className="flex items-center gap-3 p-3 border border-[#ebcda8]/40 rounded-xl bg-[#faf8f5]/60 cursor-pointer">
              <input
                type="checkbox"
                name="is_enabled"
                defaultChecked={bank.is_enabled}
                className="w-4 h-4 accent-[#ee9c60]"
              />
              <div>
                <p className="font-sans text-sm text-[#0c1014]">Transferencia bancaria habilitada</p>
                <p className="font-sans text-xs text-[#a79f99]">
                  Si lo desactivás, la opción no aparece en el checkout (próximamente).
                </p>
              </div>
            </label>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Banco</label>
                <input
                  type="text"
                  name="bank_name"
                  defaultValue={bank.bank_name ?? ""}
                  placeholder="Ej: BROU"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Moneda</label>
                <select
                  name="currency"
                  defaultValue={bank.currency ?? "UYU"}
                  className={inputClass}
                >
                  <option value="UYU">Pesos uruguayos (UYU)</option>
                  <option value="USD">Dólares (USD)</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Titular de la cuenta</label>
                <input
                  type="text"
                  name="account_holder"
                  defaultValue={bank.account_holder ?? ""}
                  placeholder="Nombre y apellido"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>C.I. / RUT del titular</label>
                <input
                  type="text"
                  name="account_holder_id"
                  defaultValue={bank.account_holder_id ?? ""}
                  placeholder="1.234.567-8"
                  className={inputClass}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Tipo de cuenta</label>
                <input
                  type="text"
                  name="account_type"
                  defaultValue={bank.account_type ?? ""}
                  placeholder="Caja de ahorro / Corriente"
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>Sucursal</label>
                <input
                  type="text"
                  name="branch"
                  defaultValue={bank.branch ?? ""}
                  placeholder="Sucursal o agencia"
                  className={inputClass}
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Número de cuenta</label>
              <input
                type="text"
                name="account_number"
                defaultValue={bank.account_number ?? ""}
                placeholder="Ej: 001-1234567-00001"
                className={inputClass}
              />
            </div>

            <div>
              <label className={labelClass}>Información adicional (opcional)</label>
              <textarea
                name="extra_info"
                rows={2}
                defaultValue={bank.extra_info ?? ""}
                placeholder="Datos extra como código SWIFT, IBAN, etc."
                className={`${inputClass} resize-none`}
              />
            </div>

            <div>
              <label className={labelClass}>Instrucciones para el cliente</label>
              <textarea
                name="instructions"
                rows={4}
                defaultValue={bank.instructions ?? ""}
                placeholder="Indicaciones sobre cómo enviar el comprobante, plazos, etc."
                className={`${inputClass} resize-none`}
              />
              <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
                Este texto aparece debajo de los datos en la página de transferencia.
              </p>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-6 py-2.5 rounded-lg transition-colors"
              >
                Guardar datos bancarios
              </button>
            </div>
          </form>
        </div>

        <div className="bg-[#fceee5]/50 rounded-xl border border-[#ebcda8]/40 p-4">
          <p className="font-sans text-xs text-[#665e57]">
            <span className="font-semibold">Nota:</span> Los cambios se aplican de inmediato para nuevos pedidos.
            Los pedidos existentes no se ven afectados.
          </p>
        </div>
      </div>
    </div>
  );
}
