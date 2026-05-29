import { notFound } from "next/navigation";
import Link from "next/link";
import { createAdminClient } from "@/lib/supabase/admin";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Editar producto — Admin" };

export default async function EditarProductoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: product }, { data: categories }, { data: variants }, { data: options }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).single(),
    supabase.from("categories").select("id, slug, name").order("display_order"),
    supabase.from("product_variants").select("id, name, price, stock, display_order, image_url").eq("product_id", id).eq("is_active", true).order("display_order"),
    supabase
      .from("product_options")
      .select(`id, name, display_order, max_selections, is_required, product_option_values (id, name, extra_price, display_order, is_active, image_url)`)
      .eq("product_id", id)
      .order("display_order"),
  ]);

  if (!product) notFound();

  const initialOptions = (options ?? []).map((o) => ({
    id: o.id,
    name: o.name,
    display_order: o.display_order,
    max_selections: (o as { max_selections?: number }).max_selections ?? 1,
    is_required: (o as { is_required?: boolean }).is_required ?? true,
    values: (o.product_option_values as unknown as {
      id: string;
      name: string;
      extra_price: number;
      display_order: number;
      is_active: boolean;
      image_url?: string | null;
    }[] ?? [])
      .filter((v) => v.is_active)
      .map((v) => ({
        id: v.id,
        name: v.name,
        extra_price: v.extra_price ?? 0,
        display_order: v.display_order,
        image_url: v.image_url ?? null,
      })),
  }));

  return (
    <div>
      <Link
        href="/admin/productos"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver a productos
      </Link>
      <h1 className="font-serif text-3xl text-[#0c1014] mb-8">Editar producto</h1>
      <ProductForm
        categories={categories ?? []}
        product={product}
        initialVariants={variants ?? []}
        initialOptions={initialOptions}
      />
    </div>
  );
}
