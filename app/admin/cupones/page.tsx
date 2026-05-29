import { createClient } from "@/lib/supabase/server";
import { createCoupon, toggleCoupon, deleteCoupon } from "@/lib/actions/coupons";
import { revalidatePath } from "next/cache";

export const metadata = { title: "Cupones — Admin" };

async function toggleAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const current = formData.get("current") === "true";
  await toggleCoupon(id, !current);
}

async function deleteAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await deleteCoupon(id);
}

export default async function CuponesPage() {
  const supabase = await createClient();
  const { data: coupons } = await supabase
    .from("coupons")
    .select("*")
    .order("created_at", { ascending: false });

  const labelClass = "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";
  const inputClass =
    "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">Cupones</h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1">Creá y gestioná códigos de descuento</p>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Formulario crear cupón */}
        <div className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
            <h2 className="font-serif text-lg text-[#0c1014] mb-5">Nuevo cupón</h2>
            <form action={createCoupon} className="space-y-4">
              <div>
                <label className={labelClass}>Código *</label>
                <input
                  type="text"
                  name="code"
                  required
                  className={inputClass}
                  placeholder="BIENVENIDA20"
                  style={{ textTransform: "uppercase" }}
                />
              </div>

              <div>
                <label className={labelClass}>Tipo *</label>
                <select name="type" required className={inputClass}>
                  <option value="percentage">Porcentaje (%)</option>
                  <option value="fixed">Monto fijo ($)</option>
                </select>
              </div>

              <div>
                <label className={labelClass}>Valor *</label>
                <input
                  type="number"
                  name="value"
                  required
                  min="0.01"
                  step="0.01"
                  className={inputClass}
                  placeholder="20"
                />
                <p className="mt-1 font-sans text-xs text-[#a79f99]">
                  Para porcentaje: 1–100. Para fijo: monto en UYU.
                </p>
              </div>

              <div>
                <label className={labelClass}>Monto mínimo de pedido</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#a79f99]">$</span>
                  <input
                    type="number"
                    name="min_order_amount"
                    min="0"
                    step="1"
                    className={`${inputClass} pl-8`}
                    placeholder="0"
                  />
                </div>
              </div>

              <div>
                <label className={labelClass}>Máximo de usos (vacío = ilimitado)</label>
                <input
                  type="number"
                  name="max_uses"
                  min="1"
                  step="1"
                  className={inputClass}
                  placeholder="100"
                />
              </div>

              <div>
                <label className={labelClass}>Vence el (opcional)</label>
                <input type="datetime-local" name="expires_at" className={inputClass} />
              </div>

              <button
                type="submit"
                className="w-full bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm py-3 rounded-xl transition-colors shadow-sm"
              >
                Crear cupón
              </button>
            </form>
          </div>
        </div>

        {/* Tabla de cupones */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#ebcda8]/40">
              <h2 className="font-serif text-lg text-[#0c1014]">
                Cupones existentes
                <span className="ml-2 font-sans text-sm text-[#a79f99] font-normal">
                  ({coupons?.length ?? 0})
                </span>
              </h2>
            </div>

            {!coupons?.length ? (
              <div className="p-12 text-center">
                <p className="font-sans text-sm text-[#a79f99]">Todavía no creaste ningún cupón.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#ebcda8]/30">
                {coupons.map((c) => {
                  const expired = c.expires_at && new Date(c.expires_at) < new Date();
                  const exhausted = c.max_uses !== null && c.uses_count >= c.max_uses;
                  const isUsable = c.is_active && !expired && !exhausted;

                  return (
                    <div key={c.id} className="p-5 flex items-start justify-between gap-4">
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-sans text-sm font-semibold text-[#0c1014] tracking-wide">
                            {c.code}
                          </span>
                          <span
                            className={`font-sans text-xs px-2 py-0.5 rounded-full ${
                              isUsable
                                ? "bg-green-50 text-green-600"
                                : "bg-[#faf8f5] text-[#a79f99]"
                            }`}
                          >
                            {isUsable ? "Activo" : expired ? "Vencido" : exhausted ? "Agotado" : "Inactivo"}
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#665e57]">
                          {c.type === "percentage"
                            ? `${c.value}% de descuento`
                            : `$${c.value.toLocaleString("es-UY")} de descuento`}
                          {c.min_order_amount > 0 &&
                            ` · Mínimo $${c.min_order_amount.toLocaleString("es-UY")}`}
                        </p>
                        <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                          Usos: {c.uses_count}
                          {c.max_uses !== null ? `/${c.max_uses}` : " (ilimitado)"}
                          {c.expires_at &&
                            ` · Vence: ${new Date(c.expires_at).toLocaleDateString("es-UY")}`}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        {/* Toggle activo/inactivo */}
                        <form action={toggleAction}>
                          <input type="hidden" name="id" value={c.id} />
                          <input type="hidden" name="current" value={String(c.is_active)} />
                          <button
                            type="submit"
                            className={`font-sans text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                              c.is_active
                                ? "border-[#ebcda8] text-[#665e57] hover:bg-[#faf8f5]"
                                : "border-green-200 text-green-600 hover:bg-green-50"
                            }`}
                          >
                            {c.is_active ? "Desactivar" : "Activar"}
                          </button>
                        </form>

                        {/* Eliminar */}
                        <form action={deleteAction}>
                          <input type="hidden" name="id" value={c.id} />
                          <button
                            type="submit"
                            className="font-sans text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-400 hover:bg-red-50 transition-colors"
                          >
                            Eliminar
                          </button>
                        </form>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
