import { notFound } from "next/navigation";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { getInspiracionBySlug, getPublishedInspiraciones } from "@/lib/actions/inspiraciones";
import { createAdminClient } from "@/lib/supabase/admin";

export const revalidate = 60;

export async function generateStaticParams() {
  const admin = createAdminClient();
  const { data } = await admin
    .from("inspiraciones")
    .select("slug")
    .eq("is_published", true);
  return (data ?? []).map((r: { slug: string }) => ({ slug: r.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const item = await getInspiracionBySlug(slug);
  if (!item) return { title: "Inspiración no encontrada" };
  return {
    title: `${item.title} — Inspiraciones La Tiendita`,
    description: item.description ?? "Pedí tu versión personalizada de esta creación artesanal.",
    openGraph: {
      title: item.title,
      images: [{ url: item.image_url, alt: item.image_alt ?? item.title }],
    },
  };
}

export default async function InspiracionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [item, related] = await Promise.all([
    getInspiracionBySlug(slug),
    getPublishedInspiraciones(7, undefined),
  ]);

  if (!item) notFound();

  const relatedItems = related.filter((r) => r.slug !== slug).slice(0, 6);

  return (
    <>
      {/* ── Hero / Detail ── */}
      <section className="pt-28 md:pt-36 pb-20 md:pb-32">
        <div className="max-w-[1300px] mx-auto px-6 md:px-10">
          {/* Breadcrumb */}
          <div className="flex items-center gap-2 mb-10 font-sans text-xs text-[#a79f99]">
            <Link href="/" className="hover:text-[#665e57] transition-colors">Inicio</Link>
            <span>/</span>
            <Link href="/inspiraciones" className="hover:text-[#665e57] transition-colors">Inspiraciones</Link>
            {item.category && (
              <>
                <span>/</span>
                <Link
                  href={`/inspiraciones?categoria=${encodeURIComponent(item.category)}`}
                  className="hover:text-[#665e57] transition-colors capitalize"
                >
                  {item.category}
                </Link>
              </>
            )}
          </div>

          <div className="grid md:grid-cols-[1fr_420px] lg:grid-cols-[1fr_480px] gap-12 lg:gap-20 items-start">
            {/* Image */}
            <div className="relative overflow-hidden rounded-2xl md:rounded-3xl bg-[#faf8f5] shadow-xl shadow-[#0c1014]/5">
              <div className="relative aspect-[4/5]">
                <Image
                  src={item.image_url}
                  alt={item.image_alt ?? item.title}
                  fill
                  sizes="(max-width: 768px) 100vw, 55vw"
                  className="object-cover"
                  priority
                />
              </div>
            </div>

            {/* Info */}
            <div className="md:sticky md:top-28">
              {/* Category + tags */}
              <div className="flex flex-wrap items-center gap-2 mb-6">
                {item.category && (
                  <Link
                    href={`/inspiraciones?categoria=${encodeURIComponent(item.category)}`}
                    className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60] bg-[#fceee5] px-3 py-1.5 rounded-full hover:bg-[#ebcda8]/40 transition-colors"
                  >
                    {item.category}
                  </Link>
                )}
                {item.tags.map((tag) => (
                  <span
                    key={tag}
                    className="font-sans text-[0.6rem] uppercase tracking-widest text-[#a79f99] border border-[#ebcda8] px-2.5 py-1 rounded-full"
                  >
                    {tag}
                  </span>
                ))}
              </div>

              <h1 className="font-serif text-[2rem] md:text-[2.8rem] lg:text-[3.2rem] leading-[1.08] text-[#0c1014] mb-5">
                {item.title}
              </h1>

              {item.description && (
                <p className="font-sans text-base text-[#665e57] leading-[1.8] mb-8">
                  {item.description}
                </p>
              )}

              {/* Divider */}
              <div className="w-12 h-px bg-[#ebcda8] mb-8" />

              {/* CTA block */}
              <div className="bg-[#faf8f5] rounded-2xl border border-[#ebcda8]/40 p-6 mb-6">
                <p className="font-serif text-lg text-[#0c1014] mb-2">
                  ¿Te gustó esta creación?
                </p>
                <p className="font-sans text-sm text-[#665e57] mb-5 leading-relaxed">
                  Podemos hacerla tal como la ves o adaptarla con tu fragancia,
                  color o mensaje favorito.
                </p>
                <Link
                  href="/colecciones#boxes"
                  className="flex items-center justify-center gap-2 w-full bg-[#0c1014] hover:bg-[#ee9c60] text-white font-sans text-sm py-3.5 rounded-xl transition-colors duration-300"
                >
                  Quiero algo similar
                  <span>→</span>
                </Link>
              </div>

              <Link
                href="/contacto"
                className="flex items-center justify-center gap-2 w-full border border-[#ebcda8] hover:border-[#ee9c60] text-[#665e57] hover:text-[#ee9c60] font-sans text-sm py-3 rounded-xl transition-colors"
              >
                Consultar por esta pieza
              </Link>

              {/* Back link */}
              <Link
                href="/inspiraciones"
                className="inline-flex items-center gap-2 mt-8 font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors"
              >
                <span>←</span> Volver a la galería
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Related ── */}
      {relatedItems.length > 0 && (
        <section className="py-20 bg-[#faf8f5] border-t border-[#ebcda8]/30">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="flex items-center gap-3 mb-10">
              <div className="w-8 h-px bg-[#ee9c60]" />
              <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                Más inspiraciones
              </span>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
              {relatedItems.map((r) => (
                <Link
                  key={r.id}
                  href={`/inspiraciones/${r.slug}`}
                  className="group block overflow-hidden rounded-xl bg-white border border-[#ebcda8]/30 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="relative aspect-square overflow-hidden">
                    <Image
                      src={r.image_url}
                      alt={r.image_alt ?? r.title}
                      fill
                      sizes="(max-width: 768px) 50vw, 16vw"
                      className="object-cover group-hover:scale-[1.05] transition-transform duration-500"
                    />
                  </div>
                  <div className="p-2.5">
                    <p className="font-sans text-xs text-[#0c1014] truncate">{r.title}</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
