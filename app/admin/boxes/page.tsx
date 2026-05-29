import Link from "next/link";
import Image from "next/image";
import { createAdminClient } from "@/lib/supabase/admin";
import { toggleBox, deleteBox } from "@/lib/actions/boxes";
import ExcludedProductsManager from "@/components/admin/ExcludedProductsManager";

export const metadata = { title: "Boxes — Admin" };

async function toggleAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const current = formData.get("current") === "true";
  await toggleBox(id, !current);
}

async function deleteAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await deleteBox(id);
}

export default async function AdminBoxesPage() {
  const supabase = createAdminClient();

  const [{ data: boxes }, { data: products }] = await Promise.all([
    supabase
      .from("box_templates")
      .select("*")
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
    supabase
      .from("products")
      .select("id, name, image_url, price, is_active, excluded_from_box, categories (name)")
      .order("name", { ascending: true }),
  ]);

  const mappedProducts = (products ?? []).map((p) => ({
    ...p,
    categories: p.categories as unknown as { name: string } | null,
  }));

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Boxes</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            Plantillas para que el cliente arme su propio regalo personalizado
          </p>
        </div>
        <Link
          href="/admin/boxes/nuevo"
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          + Nuevo box
        </Link>
      </div>

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-[#ebcda8]/40">
              <h2 className="font-serif text-lg text-[#0c1014]">
                Boxes existentes
                <span className="ml-2 font-sans text-sm text-[#a79f99] font-normal">
                  ({boxes?.length ?? 0})
                </span>
              </h2>
            </div>

            {!boxes?.length ? (
              <div className="p-12 text-center">
                <p className="font-sans text-sm text-[#a79f99]">
                  Todavía no creaste ningún box.
                </p>
                <Link
                  href="/admin/boxes/nuevo"
                  className="mt-3 inline-block font-sans text-sm text-[#ee9c60] hover:underline"
                >
                  Crear el primero →
                </Link>
              </div>
            ) : (
              <div className="divide-y divide-[#ebcda8]/30">
                {boxes.map((b) => {
                  const discountLabel =
                    b.discount_type === "percentage"
                      ? `${b.discount_value}% off`
                      : b.discount_type === "fixed"
                      ? `$${Number(b.discount_value).toLocaleString("es-UY")} off`
                      : "Sin descuento";

                  return (
                    <div key={b.id} className="p-5 flex items-start gap-4">
                      <div className="relative w-16 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-[#fceee5]">
                        {b.image_url && (
                          <Image src={b.image_url} alt={b.name} fill className="object-cover" />
                        )}
                      </div>

                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap mb-1">
                          <span className="font-sans text-sm font-semibold text-[#0c1014]">
                            {b.name}
                          </span>
                          <span
                            className={`font-sans text-xs px-2 py-0.5 rounded-full ${
                              b.is_active
                                ? "bg-green-50 text-green-600"
                                : "bg-[#faf8f5] text-[#a79f99]"
                            }`}
                          >
                            {b.is_active ? "Activo" : "Inactivo"}
                          </span>
                        </div>
                        <p className="font-sans text-xs text-[#665e57]">
                          {b.item_count} productos · {discountLabel}
                        </p>
                        {b.description && (
                          <p className="font-sans text-xs text-[#a79f99] mt-1 line-clamp-2">
                            {b.description}
                          </p>
                        )}
                      </div>

                      <div className="flex items-center gap-2 flex-shrink-0">
                        <Link
                          href={`/admin/boxes/${b.id}`}
                          className="font-sans text-xs px-3 py-1.5 rounded-lg border border-[#ebcda8] text-[#665e57] hover:bg-[#faf8f5] transition-colors"
                        >
                          Editar
                        </Link>
                        <form action={toggleAction}>
                          <input type="hidden" name="id" value={b.id} />
                          <input
                            type="hidden"
                            name="current"
                            value={String(b.is_active)}
                          />
                          <button
                            type="submit"
                            className={`font-sans text-xs px-3 py-1.5 rounded-lg border transition-colors ${
                              b.is_active
                                ? "border-[#ebcda8] text-[#665e57] hover:bg-[#faf8f5]"
                                : "border-green-200 text-green-600 hover:bg-green-50"
                            }`}
                          >
                            {b.is_active ? "Desactivar" : "Activar"}
                          </button>
                        </form>
                        <form action={deleteAction}>
                          <input type="hidden" name="id" value={b.id} />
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

        <div className="lg:col-span-2">
          <ExcludedProductsManager products={mappedProducts} />
        </div>
      </div>
    </div>
  );
}
