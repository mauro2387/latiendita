import type { MetadataRoute } from "next";
import { createClient } from "@/lib/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.latiendita.uy";
  const supabase = await createClient();

  const { data: products } = await supabase
    .from("products")
    .select("slug, updated_at")
    .eq("is_active", true)
    .is("box_exclusive_id", null);

  const productEntries: MetadataRoute.Sitemap = (products ?? []).map((p) => ({
    url: `${base}/productos/${p.slug}`,
    lastModified: p.updated_at ? new Date(p.updated_at) : new Date(),
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const staticPages: MetadataRoute.Sitemap = [
    { url: base, changeFrequency: "weekly", priority: 1.0, lastModified: new Date() },
    { url: `${base}/colecciones`, changeFrequency: "weekly", priority: 0.9, lastModified: new Date() },
    { url: `${base}/nosotros`, changeFrequency: "monthly", priority: 0.5, lastModified: new Date() },
    { url: `${base}/contacto`, changeFrequency: "monthly", priority: 0.5, lastModified: new Date() },
  ];

  return [...staticPages, ...productEntries];
}
