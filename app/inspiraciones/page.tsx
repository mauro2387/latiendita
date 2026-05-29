import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import {
  getPublishedInspiraciones,
  getPublishedCategories,
} from "@/lib/actions/inspiraciones";

export const metadata: Metadata = {
  title: "Inspiraciones — La Tiendita",
  description:
    "Explorá nuestra galería de inspiraciones artesanales. Encontrá ideas para velas, jabones, aromaterapia y más — pedí tu creación personalizada.",
};

export const revalidate = 60;

export default async function InspiracionesPage({
  searchParams,
}: {
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { categoria } = await searchParams;

  const [items, categories] = await Promise.all([
    getPublishedInspiraciones(60, categoria),
    getPublishedCategories(),
  ]);

  return (
    <>
      {/* ── Hero ── */}
      <section className="relative pt-36 pb-16 md:pt-48 md:pb-20 overflow-hidden">
        {/* Ambient blobs */}
        <div className="absolute left-0 top-0 w-[600px] h-[600px] rounded-full bg-[#fceee5] blur-[160px] opacity-50 pointer-events-none -translate-x-1/2 -translate-y-1/4" />
        <div className="absolute right-0 bottom-0 w-[400px] h-[400px] rounded-full bg-[#f5ede2] blur-[120px] opacity-40 pointer-events-none translate-x-1/3" />

        <div className="relative max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.65rem] uppercase tracking-[0.25em] text-[#ee9c60] font-medium">
              Galería
            </span>
          </div>

          <div className="max-w-2xl">
            <h1 className="font-serif text-[2.8rem] md:text-[5rem] lg:text-[6rem] leading-[1.02] text-[#0c1014] mb-6">
              Ins&shy;pi&shy;ra&shy;cio&shy;nes
            </h1>
            <p className="font-sans text-base md:text-lg text-[#665e57] leading-relaxed max-w-md">
              Cada imagen es un punto de partida. Elegí la que te llame y pedí
              tu versión personalizada — la hacemos para vos.
            </p>
          </div>
        </div>
      </section>

      {/* ── Category filters ── */}
      {categories.length > 0 && (
        <section className="sticky top-16 md:top-20 z-30 bg-[#fffdfb]/90 backdrop-blur-sm border-b border-[#ebcda8]/30">
          <div className="max-w-[1400px] mx-auto px-6 md:px-10">
            <div className="flex items-center gap-2 overflow-x-auto py-3 scrollbar-hide">
              <Link
                href="/inspiraciones"
                className={`shrink-0 font-sans text-xs uppercase tracking-widest px-4 py-1.5 rounded-full border transition-all ${
                  !categoria
                    ? "bg-[#0c1014] text-white border-[#0c1014]"
                    : "bg-transparent text-[#665e57] border-[#ebcda8] hover:border-[#ee9c60] hover:text-[#ee9c60]"
                }`}
              >
                Todo
              </Link>
              {categories.map((cat) => (
                <Link
                  key={cat}
                  href={`/inspiraciones?categoria=${encodeURIComponent(cat)}`}
                  className={`shrink-0 font-sans text-xs uppercase tracking-widest px-4 py-1.5 rounded-full border transition-all ${
                    categoria === cat
                      ? "bg-[#0c1014] text-white border-[#0c1014]"
                      : "bg-transparent text-[#665e57] border-[#ebcda8] hover:border-[#ee9c60] hover:text-[#ee9c60]"
                  }`}
                >
                  {cat}
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── Gallery ── */}
      <section className="py-12 md:py-20 pb-32">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          {items.length === 0 ? (
            <div className="py-32 text-center">
              <p className="font-serif text-xl text-[#0c1014] mb-3">
                Próximamente
              </p>
              <p className="font-sans text-sm text-[#a79f99] mb-8">
                Estamos preparando nuestra galería de inspiraciones.
              </p>
              <Link
                href="/colecciones#boxes"
                className="inline-flex items-center gap-2 bg-[#0c1014] text-white font-sans text-sm px-6 py-3 rounded-full hover:bg-[#ee9c60] transition-colors"
              >
                Ver boxes de regalo
              </Link>
            </div>
          ) : (
            <>
              {/* Masonry editorial grid */}
              <div className="columns-2 md:columns-3 lg:columns-4 gap-3 md:gap-4 [column-fill:_balance]">
                {items.map((item, i) => (
                  <Link
                    key={item.id}
                    href={`/inspiraciones/${item.slug}`}
                    className="group break-inside-avoid mb-3 md:mb-4 block"
                  >
                    <div className="relative overflow-hidden rounded-xl md:rounded-2xl bg-[#faf8f5]">
                      {/* Image */}
                      <div className={`relative ${i % 5 === 0 ? "aspect-[3/4]" : i % 3 === 0 ? "aspect-square" : "aspect-[4/5]"}`}>
                        <Image
                          src={item.image_url}
                          alt={item.image_alt ?? item.title}
                          fill
                          sizes="(max-width: 768px) 50vw, (max-width: 1200px) 33vw, 25vw"
                          className="object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                        {/* Overlay */}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-400" />
                        {/* Hover content */}
                        <div className="absolute inset-0 flex flex-col justify-end p-4 translate-y-2 opacity-0 group-hover:translate-y-0 group-hover:opacity-100 transition-all duration-400">
                          <p className="font-serif text-sm md:text-base text-white leading-snug line-clamp-2 mb-2">
                            {item.title}
                          </p>
                          <span className="inline-flex items-center gap-1.5 font-sans text-[0.65rem] uppercase tracking-widest text-white/80">
                            <span className="w-3 h-px bg-white/70" />
                            Ver y pedir
                          </span>
                        </div>
                        {/* Category pill (always visible) */}
                        {item.category && (
                          <span className="absolute top-3 left-3 font-sans text-[0.6rem] uppercase tracking-widest text-[#665e57] bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-full">
                            {item.category}
                          </span>
                        )}
                      </div>
                    </div>
                  </Link>
                ))}
              </div>

              {/* CTA banner */}
              <div className="mt-20 md:mt-28 relative overflow-hidden rounded-3xl bg-[#0c1014] px-8 py-14 md:py-20 text-center">
                <div className="absolute inset-0 bg-gradient-to-br from-[#ee9c60]/20 to-transparent pointer-events-none" />
                <div className="absolute top-0 right-0 w-[300px] h-[300px] rounded-full bg-[#ee9c60]/10 blur-[80px] pointer-events-none" />
                <div className="relative">
                  <div className="flex items-center justify-center gap-3 mb-6">
                    <div className="w-8 h-px bg-[#ee9c60]" />
                    <span className="font-sans text-[0.65rem] uppercase tracking-[0.25em] text-[#ee9c60]">
                      Boxes de regalo
                    </span>
                    <div className="w-8 h-px bg-[#ee9c60]" />
                  </div>
                  <h2 className="font-serif text-[2rem] md:text-[3.5rem] leading-[1.08] text-white mb-6 max-w-xl mx-auto">
                    ¿Te inspiró algo?
                    <br />
                    <span className="italic font-light text-[#ee9c60]">Lo hacemos para vos</span>
                  </h2>
                  <p className="font-sans text-sm md:text-base text-white/60 max-w-md mx-auto mb-10 leading-relaxed">
                    Cada pieza puede adaptarse a tu gusto — fragancia, color, forma, mensaje.
                    Contanos qué tenés en mente.
                  </p>
                  <Link
                    href="/colecciones#boxes"
                    className="inline-flex items-center gap-3 bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-8 py-4 rounded-full transition-colors"
                  >
                    Ver boxes de regalo
                    <span className="text-base">→</span>
                  </Link>
                </div>
              </div>
            </>
          )}
        </div>
      </section>
    </>
  );
}
