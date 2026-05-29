import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import BoxForm from "@/components/admin/BoxForm";
import BoxPresetProducts from "@/components/admin/BoxPresetProducts";

export const metadata = { title: "Editar box — Admin" };

export default async function EditBoxPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [
    { data: box },
    { data: products },
    { data: excluded },
    { data: presetRaw },
    { data: exclusiveProducts },
  ] = await Promise.all([
    supabase.from("box_templates").select("*").eq("id", id).single(),
    supabase
      .from("products")
      .select("id, name, image_url, price, is_active, excluded_from_box, categories (name)")
      .is("box_exclusive_id", null)
      .order("name", { ascending: true }),
    supabase
      .from("box_template_excluded_products")
      .select("product_id")
      .eq("box_template_id", id),
    supabase
      .from("box_preset_items")
      .select("id, product_id, quantity, display_order, products (id, name, image_url, price, is_active, categories (name))")
      .eq("box_template_id", id)
      .order("display_order", { ascending: true }),
    supabase
      .from("products")
      .select("id, name, image_url, price, is_active")
      .eq("box_exclusive_id", id)
      .order("name", { ascending: true }),
  ]);

  if (!box) notFound();

  const mappedProducts = (products ?? []).map((p) => ({
    ...p,
    categories: p.categories as unknown as { name: string } | null,
  }));
  const excludedIds = (excluded ?? []).map((row) => row.product_id);

  type PresetProductRow = {
    id: string;
    name: string;
    image_url: string | null;
    price: number;
    is_active: boolean;
    categories: { name: string } | null;
  };

  const presetItems = (presetRaw ?? []).map((item) => {
    const p = item.products as unknown as PresetProductRow;
    return {
      id: item.id,
      product_id: item.product_id,
      quantity: item.quantity,
      display_order: item.display_order,
      product: {
        id: p.id,
        name: p.name,
        image_url: p.image_url,
        price: p.price,
        is_active: p.is_active,
        categories: p.categories,
      },
    };
  });

  // Products available for preset selector: all non-exclusive + this box's exclusive products
  const exclusiveForSelector = (exclusiveProducts ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    image_url: p.image_url,
    price: p.price,
    is_active: p.is_active,
    categories: null as { name: string } | null,
    excluded_from_box: false,
  }));

  const allForPreset = [...mappedProducts, ...exclusiveForSelector];

  return (
    <div>
      <Link
        href="/admin/boxes"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver a boxes
      </Link>
      <h1 className="font-serif text-3xl text-[#0c1014] mb-8">Editar box</h1>
      <BoxForm
        box={box}
        products={mappedProducts}
        initiallyExcludedIds={excludedIds}
      />

      {box.is_preset && (
        <BoxPresetProducts
          boxId={id}
          itemCount={box.item_count}
          allProducts={allForPreset}
          presetItems={presetItems}
          exclusiveProducts={exclusiveProducts ?? []}
        />
      )}
    </div>
  );
}
