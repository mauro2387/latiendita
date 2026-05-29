import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Nuevo producto — Admin" };

export default async function NuevoProductoPage() {
  const supabase = createAdminClient();
  const { data: categories } = await supabase
    .from("categories")
    .select("id, slug, name")
    .order("display_order");

  return (
    <div>
      <Link
        href="/admin/productos"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver a productos
      </Link>
      <h1 className="font-serif text-3xl text-[#0c1014] mb-8">Nuevo producto</h1>
      <ProductForm categories={categories ?? []} />
    </div>
  );
}
