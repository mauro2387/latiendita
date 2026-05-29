"use client";
import Link from "next/link";
import Image from "next/image";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";

const categories = [
  {
    slug: "velas-soja",
    label: "Fragancia & calidez",
    title: "Velas de Soja",
    desc: "Cera 100% de soja, mechas de algodón y fragancias naturales.",
    image: "/images/cat-velas-soja.jpg",
    // Ancho completo en todas las resoluciones
    aspectCls: "aspect-[4/3]",
    col: "col-span-2 lg:col-span-7",
  },
  {
    slug: "velas-miel",
    label: "Dulzura natural",
    title: "Velas de Miel",
    desc: "La calidez de la cera de abeja con la pureza de lo artesanal.",
    image: "/images/cat-velas-miel.jpg",
    // En mobile (2-col): cuadrado. En lg+: 3/4 vertical
    aspectCls: "aspect-square lg:aspect-[3/4]",
    col: "lg:col-span-5",
  },
  {
    slug: "sahumos",
    label: "Ritual & limpieza",
    title: "Sahúmos",
    desc: "Hierbas naturales seleccionadas, atadas a mano.",
    image: "/images/cat-sahumos.jpg",
    aspectCls: "aspect-square lg:aspect-[3/4]",
    col: "lg:col-span-5",
  },
  {
    slug: "cosmetica",
    label: "Piel & cuidado",
    title: "Cosmética Natural",
    desc: "Jabones, bálsamos, agua de rosas. Formulados con ingredientes puros.",
    image: "/images/cat-cosmetica.jpg",
    aspectCls: "aspect-[4/3]",
    col: "col-span-2 lg:col-span-7",
  },
];

function CategoryCard({ cat }: { cat: typeof categories[0] }) {
  return (
    <Link
      href={`/colecciones?cat=${cat.slug}`}
      className="group block relative overflow-hidden rounded-sm"
    >
      <div className={`${cat.aspectCls} relative overflow-hidden bg-[#fceee5]`}>
        <Image
          src={cat.image}
          alt={cat.title}
          fill
          className="object-cover group-hover:scale-105 transition-transform duration-700"
        />
        <div className="absolute inset-0 bg-[#0c1014]/5 group-hover:bg-[#0c1014]/20 transition-all duration-700" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0c1014]/60 via-[#0c1014]/10 to-transparent" />
        <div className="absolute inset-4 md:inset-6 border border-white/20 rounded-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <div className="absolute inset-0 flex flex-col justify-end p-4 md:p-8 lg:p-10">
          <div className="transform group-hover:-translate-y-2 transition-transform duration-500">
            <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-white/80 block mb-1.5 md:mb-2">
              {cat.label}
            </span>
            <h3 className="font-serif text-xl md:text-3xl lg:text-4xl text-white mb-2 md:mb-3">
              {cat.title}
            </h3>
            <p className="font-sans text-sm text-white/80 leading-relaxed max-w-sm opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-100">
              {cat.desc}
            </p>
          </div>
          <div className="mt-3 md:mt-4 flex items-center gap-2 opacity-0 group-hover:opacity-100 transition-all duration-500 delay-150 -translate-x-2 group-hover:translate-x-0">
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.15em] text-white font-medium">
              Descubrir
            </span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-white">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </div>
        </div>
      </div>
    </Link>
  );
}

export default function CategoriesPreview() {
  useScrollAnimation();
  return (
    <section className="relative py-16 md:py-40 bg-warm-gradient">
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="mb-10 md:mb-24">
          <div className="animate-on-scroll flex items-center gap-3 mb-5 md:mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Colecciones
            </span>
          </div>
          <div className="animate-on-scroll delay-100">
            <h2 className="font-serif text-[1.9rem] sm:text-[2.4rem] md:text-[3.5rem] lg:text-[4rem] text-[#0c1014] leading-[1.1] max-w-3xl">
              Explorá nuestro
              <span className="italic font-light"> universo</span>
              <br />
              de cuidado artesanal
            </h2>
          </div>
        </div>

        {/*
          Mobile (grid-cols-2):
            [Velas Soja — col-span-2, full width]
            [Velas Miel][Sahúmos]
            [Cosmética — col-span-2, full width]

          Desktop (grid-cols-12): layout asimétrico editorial
        */}
        <div className="grid grid-cols-2 lg:grid-cols-12 gap-3 md:gap-5">

          {/* Col izquierda desktop: Velas Soja + text box */}
          <div className="animate-on-scroll col-span-2 lg:col-span-7 flex flex-col gap-3 md:gap-5">
            <CategoryCard cat={categories[0]} />
            {/* Text box oscuro — solo desktop */}
            <div className="hidden lg:flex bg-[#0c1014] rounded-sm p-6 md:p-8 flex-col justify-between border border-white/5">
              <span className="font-serif text-2xl md:text-3xl italic text-[#fdf8f4]/90 leading-snug">
                "Hechas despacio,<br />sentidas diferente."
              </span>
              <div className="mt-4 flex items-center gap-2">
                <div className="w-6 h-px bg-[#ee9c60]" />
                <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60]">
                  100% artesanal · Uruguay
                </span>
              </div>
            </div>
          </div>

          {/* Col derecha desktop / col 1 row 2 mobile: Velas Miel */}
          <div className="animate-on-scroll delay-100 lg:col-span-5">
            <CategoryCard cat={categories[1]} />
          </div>

          {/* Col izquierda desktop / col 2 row 2 mobile: Sahúmos */}
          <div className="animate-on-scroll delay-200 lg:col-span-5">
            <CategoryCard cat={categories[2]} />
          </div>

          {/* Col derecha desktop: Cosmética + text box */}
          <div className="animate-on-scroll delay-300 col-span-2 lg:col-span-7 flex flex-col gap-3 md:gap-5">
            <CategoryCard cat={categories[3]} />
            {/* Text box claro — solo desktop */}
            <div className="hidden lg:flex bg-[#fceee5] rounded-sm p-6 md:p-8 flex-col justify-between border border-[#ebcda8]/60">
              <div>
                <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60] block mb-3">
                  Ingredientes puros
                </span>
                <p className="font-serif text-xl md:text-2xl text-[#0c1014] leading-snug">
                  Sin parabenos, sin sintéticos.
                  <span className="italic font-light text-[#665e57]"> Solo lo que la piel necesita.</span>
                </p>
              </div>
              <Link
                href="/colecciones?cat=cosmetica"
                className="mt-6 self-start flex items-center gap-2 group"
              >
                <span className="font-sans text-[0.7rem] uppercase tracking-[0.15em] text-[#665e57] group-hover:text-[#0c1014] transition-colors duration-300">
                  Ver cosmética
                </span>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#665e57] group-hover:text-[#0c1014] transition-colors duration-300 group-hover:translate-x-1 transition-transform">
                  <path d="M5 12h14M12 5l7 7-7 7" />
                </svg>
              </Link>
            </div>
          </div>

        </div>

        <div className="text-center mt-10 md:mt-12">
          <Link href="/colecciones" className="btn-secondary">
            <span>Ver todas las colecciones</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
