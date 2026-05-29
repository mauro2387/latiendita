import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import HeroHome from "@/components/home/HeroHome";
import CategoriesPreview from "@/components/home/CategoriesPreview";
import FeaturedProducts from "@/components/home/FeaturedProducts";
import PhilosophyStrip from "@/components/home/PhilosophyStrip";
export const metadata: Metadata = {
  title: "La Tiendita — Ritual, Aroma y Cuidado Artesanal",
};

export default async function HomePage() {
  const supabase = await createClient();

  const { data: featured } = await supabase
    .from("products")
    .select(`id, slug, name, price, badge, image_url, categories ( name )`)
    .eq("is_active", true)
    .eq("is_featured", true)
    .order("created_at", { ascending: false })
    .limit(6);

  return (
    <>
      <HeroHome />
      <CategoriesPreview />
      <FeaturedProducts products={(featured ?? []) as any} />
      <PhilosophyStrip />
    </>
  );
}
