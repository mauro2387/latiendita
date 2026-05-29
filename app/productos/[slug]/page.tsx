import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";
import ProductDetailClient from "@/components/producto/ProductDetailClient";

// ─── Helpers ────────────────────────────────────────────────────────────────

function getActiveVariants(
  variants: { price: number; stock: number; is_active: boolean; display_order: number }[]
) {
  return (variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.display_order - b.display_order);
}

function getMinPrice(product: {
  price: number;
  product_variants: { price: number; is_active: boolean; display_order: number; stock: number }[];
}): number {
  const variants = getActiveVariants(product.product_variants);
  if (variants.length === 0) return product.price;
  return Math.min(...variants.map((v) => v.price));
}

function isProductOutOfStock(product: {
  stock: number;
  product_variants: { stock: number; is_active: boolean; display_order: number; price: number }[];
}): boolean {
  const variants = getActiveVariants(product.product_variants);
  if (variants.length > 0) return variants.every((v) => v.stock === 0);
  return product.stock === 0;
}

const PRODUCT_SELECT = `
  id, slug, name, description, price, stock, badge, image_url, is_featured,
  category_id,
  categories ( slug, name ),
  product_variants ( id, name, price, stock, display_order, is_active, image_url ),
  product_options ( id, name, display_order, max_selections, is_required, product_option_values ( id, name, extra_price, display_order, is_active, image_url ) )
`;

// ─── generateStaticParams — usa admin client (sin cookies) ──────────────────

export async function generateStaticParams() {
  const supabase = createAdminClient();
  const { data } = await supabase
    .from("products")
    .select("slug")
    .eq("is_active", true)
    .is("box_exclusive_id", null);
  return (data ?? []).map((p) => ({ slug: p.slug }));
}

// ─── generateMetadata — usa server client (tiene contexto HTTP) ─────────────

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.latiendita.uy";
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select("name, description, price, image_url, categories(name), product_variants(price, is_active, stock, display_order)")
    .eq("slug", slug)
    .eq("is_active", true)
    .single();

  if (!product) return { title: "Producto no encontrado" };

  const cats = product.categories as { name: string } | null;
  const minPrice = getMinPrice(product as any);
  const canonicalUrl = `${base}/productos/${slug}`;
  const ogImage = product.image_url ?? undefined;

  const description =
    product.description ??
    `${product.name} artesanal hecho a mano en Uruguay. ${cats?.name ?? "Cosmética y velas naturales"}.${minPrice > 0 ? ` Desde $${minPrice.toLocaleString("es-UY")} UYU.` : ""}`;

  return {
    title: product.name,
    description,
    alternates: { canonical: canonicalUrl },
    openGraph: {
      title: `${product.name} | La Tiendita`,
      description,
      url: canonicalUrl,
      type: "website",
      images: ogImage ? [{ url: ogImage, width: 1200, height: 900, alt: product.name }] : [],
    },
    twitter: {
      card: "summary_large_image",
      title: `${product.name} | La Tiendita`,
      description,
      images: ogImage ? [ogImage] : [],
    },
  };
}

// ─── Page ────────────────────────────────────────────────────────────────────

export default async function ProductoPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://www.latiendita.uy";
  const supabase = await createClient();

  const { data: product } = await supabase
    .from("products")
    .select(PRODUCT_SELECT)
    .eq("slug", slug)
    .eq("is_active", true)
    .is("box_exclusive_id", null)
    .single();

  if (!product) notFound();

  const { data: related } = await supabase
    .from("products")
    .select(`
      id, slug, name, price, image_url, badge,
      categories ( name ),
      product_variants ( price, is_active, stock, display_order )
    `)
    .eq("is_active", true)
    .is("box_exclusive_id", null)
    .eq("category_id", product.category_id)
    .neq("slug", slug)
    .limit(4);

  const cats = product.categories as { slug: string; name: string } | null;
  const minPrice = getMinPrice(product as any);
  const availability = isProductOutOfStock(product as any) ? "OutOfStock" : "InStock";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description:
      product.description ??
      `${product.name} artesanal hecho a mano en Uruguay.`,
    ...(product.image_url ? { image: product.image_url } : {}),
    brand: { "@type": "Brand", name: "La Tiendita" },
    category: cats?.name ?? "Artesanías",
    url: `${base}/productos/${product.slug}`,
    offers: {
      "@type": "Offer",
      priceCurrency: "UYU",
      ...(minPrice > 0 ? { price: minPrice } : {}),
      availability: `https://schema.org/${availability}`,
      url: `${base}/productos/${product.slug}`,
      seller: { "@type": "Organization", name: "La Tiendita" },
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <div className="min-h-screen bg-[#fffdfb]">
        {/* Breadcrumb */}
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 pt-28 md:pt-32 pb-2">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 font-sans text-[0.65rem] text-[#a79f99] overflow-x-auto whitespace-nowrap"
          >
            <Link href="/" className="hover:text-[#665e57] transition-colors">
              Inicio
            </Link>
            <span>/</span>
            <Link href="/colecciones" className="hover:text-[#665e57] transition-colors">
              Colecciones
            </Link>
            {cats && (
              <>
                <span>/</span>
                <span className="text-[#665e57]">{cats.name}</span>
              </>
            )}
            <span>/</span>
            <span className="text-[#0c1014] font-medium truncate max-w-[180px]">
              {product.name}
            </span>
          </nav>
        </div>

        {/* Product hero */}
        <section className="max-w-[1400px] mx-auto px-6 md:px-10 py-10 md:py-16">
          <ProductDetailClient product={product as any} />
        </section>

        {/* Related products */}
        {related && related.length > 0 && (
          <section className="max-w-[1400px] mx-auto px-6 md:px-10 pb-24 pt-8">
            <div className="border-t border-[#ebcda8]/30 pt-16">
              <div className="flex items-center gap-3 mb-10">
                <div className="w-8 h-px bg-[#ee9c60]" />
                <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                  {cats ? `Otros de ${cats.name}` : "También te puede gustar"}
                </span>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5 md:gap-6">
                {related.map((r) => {
                  const rVariants = (
                    (r.product_variants ?? []) as {
                      price: number;
                      is_active: boolean;
                      stock: number;
                      display_order: number;
                    }[]
                  )
                    .filter((v) => v.is_active)
                    .sort((a, b) => a.display_order - b.display_order);
                  const rHasVariants = rVariants.length > 0;
                  const rMinPrice = rHasVariants
                    ? Math.min(...rVariants.map((v) => v.price))
                    : r.price;
                  const rCats = r.categories as { name: string } | null;

                  return (
                    <Link key={r.id} href={`/productos/${r.slug}`} className="group block">
                      <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-gradient-to-br from-[#ebcda8]/50 via-[#fceee5] to-[#ebcda8]/30 mb-3">
                        {r.image_url && (
                          <Image
                            src={r.image_url}
                            alt={r.name}
                            fill
                            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        {r.badge && (
                          <div className="absolute top-2.5 left-2.5 z-10">
                            <span className="inline-block px-2.5 py-1 bg-white/80 backdrop-blur-sm text-[0.55rem] font-sans uppercase tracking-[0.15em] text-[#0c1014] rounded-full">
                              {r.badge}
                            </span>
                          </div>
                        )}
                      </div>
                      <span className="font-sans text-[0.55rem] uppercase tracking-[0.2em] text-[#a79f99] block mb-1">
                        {rCats?.name}
                      </span>
                      <h3 className="font-serif text-sm md:text-base text-[#0c1014] group-hover:text-[#ee9c60] transition-colors duration-300 leading-snug mb-1">
                        {r.name}
                      </h3>
                      <span className="font-sans text-xs text-[#665e57] font-medium">
                        {rMinPrice === 0 ? (
                          <span className="italic text-[#a79f99]">A consultar</span>
                        ) : (
                          <>
                            {rHasVariants && (
                              <span className="font-normal text-[#a79f99] mr-1">Desde</span>
                            )}
                            ${rMinPrice.toLocaleString("es-UY")}
                          </>
                        )}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          </section>
        )}

        {/* Bottom CTA */}
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 pb-20 text-center">
          <div className="border-t border-[#ebcda8]/30 pt-12">
            <p className="font-serif text-lg md:text-xl text-[#665e57] italic mb-5">
              ¿Querés algo especial o personalizado?
            </p>
            <a
              href="https://wa.me/598000000000?text=Hola!%20Quisiera%20consultar%20por%20un%20producto%20personalizado"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 font-sans text-[0.7rem] uppercase tracking-[0.12em] text-[#665e57] border border-[#ebcda8] px-6 py-3 rounded-sm hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300"
            >
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
