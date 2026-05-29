import { createAdminClient } from "@/lib/supabase/admin";
import CategoriesManager from "@/components/admin/CategoriesManager";

export const metadata = { title: "Categorías — Admin" };
export const dynamic = "force-dynamic";

export default async function CategoriasPage() {
  const supabase = createAdminClient();

  const [{ data: categories }, { data: productsByCategory }] = await Promise.all([
    supabase
      .from("categories")
      .select("id, slug, name, description")
      .order("display_order")
      .order("name"),
    supabase.from("products").select("category_id").eq("is_active", true),
  ]);

  const countByCat = new Map<string, number>();
  (productsByCategory ?? []).forEach((row) => {
    if (row.category_id) {
      countByCat.set(row.category_id, (countByCat.get(row.category_id) ?? 0) + 1);
    }
  });

  const enriched = (categories ?? []).map((c) => ({
    ...c,
    productCount: countByCat.get(c.id) ?? 0,
  }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">Categorías</h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1">
          Agregá, editá o eliminá las categorías que se asignan a los productos.
        </p>
      </div>

      <div className="max-w-3xl">
        <CategoriesManager categories={enriched} />
      </div>
    </div>
  );
}
