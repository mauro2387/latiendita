import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import BoxBuilder from "@/components/personalizados/BoxBuilder";
import PresetBoxView from "@/components/personalizados/PresetBoxView";

const WHATSAPP_NUMBER = "598000000000";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const supabase = createAdminClient();
  const { data: box } = await supabase
    .from("box_templates")
    .select("name, description")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!box) return { title: "Box no encontrado" };

  return {
    title: `${box.name} — La Tiendita`,
    description:
      box.description ??
      "Elegí los productos que más te gusten y armá un regalo personalizado.",
  };
}

export default async function BoxBuilderPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const supabase = createAdminClient();

  const { data: box } = await supabase
    .from("box_templates")
    .select("*")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!box) notFound();

  // ── Preset box: show fixed contents, no product picker ────────────────────
  if (box.is_preset) {
    const { data: presetRaw } = await supabase
      .from("box_preset_items")
      .select(
        "product_id, quantity, display_order, products (id, name, image_url, price, description, slug)",
      )
      .eq("box_template_id", box.id)
      .order("display_order", { ascending: true });

    type PresetProductRow = {
      id: string;
      name: string;
      image_url: string | null;
      price: number;
      description: string | null;
      slug: string;
    };

    const presetItems = (presetRaw ?? []).map((item) => {
      const p = item.products as unknown as PresetProductRow;
      return {
        product_id: item.product_id,
        quantity: item.quantity,
        product: {
          id: p.id,
          name: p.name,
          image_url: p.image_url,
          price: p.price,
          description: p.description,
          slug: p.slug,
        },
      };
    });

    return (
      <PresetBoxView
        box={{
          id: box.id,
          slug: box.slug,
          name: box.name,
          description: box.description,
          image_url: box.image_url,
          preset_price: box.preset_price ?? null,
          purchase_mode: box.purchase_mode,
        }}
        presetItems={presetItems}
        whatsappNumber={WHATSAPP_NUMBER}
      />
    );
  }

  // ── Customizable box: let the customer pick products ─────────────────────
  const [{ data: products }, { data: categories }, { data: excluded }] =
    await Promise.all([
      supabase
        .from("products")
        .select(
          `id, slug, name, description, price, stock, badge, image_url,
           categories (slug, name),
           product_variants (id, name, price, stock, is_active, display_order),
           product_options (id, name, display_order, product_option_values (id, name, extra_price, display_order, is_active))`,
        )
        .eq("is_active", true)
        .or(`box_exclusive_id.is.null,box_exclusive_id.eq.${box.id}`)
        .or("excluded_from_box.is.null,excluded_from_box.eq.false")
        .order("name", { ascending: true }),
      supabase
        .from("categories")
        .select("slug, name")
        .order("display_order"),
      supabase
        .from("box_template_excluded_products")
        .select("product_id")
        .eq("box_template_id", box.id),
    ]);

  const excludedSet = new Set((excluded ?? []).map((row) => row.product_id));

  const mappedProducts = (products ?? [])
    .filter((p) => !excludedSet.has(p.id))
    .map((p) => ({
      ...p,
      categories: p.categories as unknown as { slug: string; name: string } | null,
      product_variants:
        (p.product_variants as unknown as {
          id: string;
          name: string;
          price: number;
          stock: number;
          is_active: boolean;
          display_order: number;
        }[]) ?? [],
      product_options:
        (p.product_options as unknown as {
          id: string;
          name: string;
          display_order: number;
          product_option_values: {
            id: string;
            name: string;
            extra_price: number;
            display_order: number;
            is_active: boolean;
          }[];
        }[]) ?? [],
    }));

  return (
    <BoxBuilder
      box={box}
      products={mappedProducts}
      categories={categories ?? []}
      whatsappNumber={WHATSAPP_NUMBER}
    />
  );
}
