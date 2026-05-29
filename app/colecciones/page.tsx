import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import TiendaClient from "@/components/tienda/TiendaClient";

export const metadata: Metadata = {
  title: "Colecciones",
  description: "Explorá todas nuestras velas artesanales, sahúmos y cosmética natural hecha a mano en Uruguay.",
};

export default async function TiendaPage() {
  const supabase = await createClient();
  const adminClient = createAdminClient();

  const [{ data: products }, { data: categories }, { data: boxes }] = await Promise.all([
    supabase
      .from("products")
      .select(`
        id, slug, name, description, price, stock, badge, image_url, is_featured,
        categories ( slug, name ),
        product_variants ( id, name, price, stock, display_order, is_active, image_url ),
        product_options ( id, name, display_order, product_option_values ( id, name, extra_price, display_order, is_active, image_url ) )
      `)
      .eq("is_active", true)
      .is("box_exclusive_id", null)
      .order("created_at", { ascending: false }),
    supabase
      .from("categories")
      .select("slug, name")
      .order("display_order", { ascending: true }),
    adminClient
      .from("box_templates")
      .select("id, slug, name, description, image_url, item_count, discount_type, discount_value, purchase_mode")
      .eq("is_active", true)
      .order("display_order", { ascending: true })
      .order("created_at", { ascending: false }),
  ]);

  return (
    <TiendaClient
      products={(products ?? []) as any}
      categories={categories ?? []}
      boxes={(boxes ?? []) as any}
    />
  );
}
