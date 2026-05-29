"use client";
import Link from "next/link";
import Image from "next/image";

export default function HeroHome() {
  return (
    <section className="relative min-h-screen flex flex-col md:justify-center overflow-hidden bg-[#fdf8f4]">
      {/* Background shapes */}
      <div className="absolute inset-0 pointer-events-none">
        {/* Blob: en mobile va abajo para no bloquear el texto */}
        <div className="absolute -right-10 bottom-0 md:-right-20 md:top-1/2 md:-translate-y-1/2 w-[80vw] h-[40vh] md:w-[60vw] md:h-[80vh] rounded-[40%_60%_55%_45%/50%_40%_60%_50%] bg-[#fceee5] opacity-60" />
        <div className="hidden md:block absolute right-[15%] top-[20%] w-32 h-32 rounded-full bg-[#ebcda8]/30" />
        <div className="hidden md:block absolute left-[8%] top-[15%] w-px h-32 bg-[#ebcda8]/50" />
        <div className="hidden md:block absolute left-[8%] top-[15%] w-8 h-px bg-[#ebcda8]/50" />
      </div>

      {/* Hero image — desktop absolute */}
      <div className="hidden md:block absolute right-[8%] md:right-[10%] top-1/2 -translate-y-[45%] md:w-[380px] lg:w-[440px] aspect-[3/4] rounded-sm overflow-hidden shadow-[0_20px_60px_rgba(12,16,20,0.1)]">
        <Image
          src="/images/inicio-seccion.jpg"
          alt="Vela artesanal de cera de soja — La Tiendita"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1014]/10 via-transparent to-transparent" />
        <div className="absolute inset-3 border border-white/30 rounded-[1px]" />
      </div>
      <div className="hidden lg:block absolute right-[5%] bottom-[12%] w-[180px] aspect-square rounded-sm overflow-hidden shadow-[0_12px_40px_rgba(12,16,20,0.08)]">
        <Image
          src="/images/hero-secondary.jpg"
          alt="Velas artesanales en frascos de vidrio"
          fill
          className="object-cover"
        />
        <div className="absolute inset-2 border border-white/20 rounded-[1px]" />
      </div>

      {/* Content */}
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-10 w-full pt-24 md:pt-0 md:mt-[-2rem]">
        <div className="max-w-full md:max-w-2xl">
          <div className="flex items-center gap-3 mb-6 md:mb-8">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Artesanal · Uruguay
            </span>
          </div>

          <h1 className="font-serif text-[2.2rem] sm:text-[2.6rem] md:text-[4rem] lg:text-[5.2rem] leading-[1.05] text-[#0c1014] mb-5 md:mb-6">
            Cada aroma,
            <br />
            <span className="italic font-light text-[#665e57]">un ritual</span>
            <br />
            de cuidado
          </h1>

          <p className="font-sans text-sm sm:text-base md:text-lg text-[#665e57] leading-relaxed max-w-md mb-8 md:mb-10">
            Velas artesanales, sahúmos y cosmética natural.
            Hechos a mano con intención, para transformar
            lo cotidiano en un momento de pausa.
          </p>

          <div className="flex flex-wrap items-center gap-3 md:gap-4 mb-8 md:mb-16">
            <Link href="/colecciones" className="btn-primary">
              <span>Explorar tienda</span>
            </Link>
            <Link href="/colecciones#boxes" className="btn-secondary">
              <span>Ver boxes de regalo</span>
            </Link>
          </div>

          <div className="flex items-center gap-4 md:gap-6">
            {["Cera de soja", "100% Natural", "Hecho a mano"].map((tag) => (
              <div key={tag} className="flex items-center gap-1.5 md:gap-2">
                <div className="w-1.5 h-1.5 rounded-full bg-[#ee9c60]/60" />
                <span className="font-sans text-[0.6rem] md:text-[0.65rem] uppercase tracking-[0.15em] text-[#a79f99]">{tag}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Hero image — mobile (flujo normal, debajo del texto) */}
      <div className="md:hidden relative w-full aspect-[4/3] mt-8 overflow-hidden">
        <Image
          src="/images/inicio-seccion.jpg"
          alt="Vela artesanal de cera de soja — La Tiendita"
          fill
          className="object-cover object-center"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1014]/10 via-transparent to-transparent" />
      </div>

      {/* Scroll hint — solo desktop */}
      <div className="hidden md:flex absolute bottom-8 left-1/2 -translate-x-1/2 flex-col items-center gap-2">
        <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-[#a79f99]">Descubrí</span>
        <div className="w-px h-8 bg-[#a79f99]/30 animate-pulse" />
      </div>
    </section>
  );
}
