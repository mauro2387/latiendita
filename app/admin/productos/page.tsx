import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ProductsTable from "@/components/admin/ProductsTable";

export const metadata = { title: "Productos — Admin" };

export default async function AdminProductosPage() {
  const supabase = createAdminClient();

  const { data: products } = await supabase
    .from("products")
    .select(`
      id, name, price, stock, badge, image_url, is_active, is_featured,
      categories (name),
      product_variants ( stock, is_active )
    `)
    .order("created_at", { ascending: false });

  const mapped = (products ?? []).map((p) => {
    const variants = (p.product_variants as unknown as { stock: number; is_active: boolean }[] | null) ?? [];
    const activeVariants = variants.filter((v) => v.is_active);
    const hasVariants = activeVariants.length > 0;
    const effectiveStock = hasVariants
      ? activeVariants.reduce((sum, v) => sum + (Number(v.stock) || 0), 0)
      : p.stock;

    return {
      id: p.id,
      name: p.name,
      price: p.price,
      stock: effectiveStock,
      base_stock: p.stock,
      has_variants: hasVariants,
      badge: p.badge,
      image_url: p.image_url,
      is_active: p.is_active,
      is_featured: p.is_featured,
      categories: (p.categories as unknown as { name: string } | null),
    };
  });

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-3xl text-[#0c1014]">Productos</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            {mapped.length} productos registrados
          </p>
        </div>
        <Link
          href="/admin/productos/nuevo"
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          + Nuevo producto
        </Link>
      </div>

      <ProductsTable products={mapped} />
    </div>
  );
}
