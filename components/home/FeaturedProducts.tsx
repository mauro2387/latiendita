"use client";
import Link from "next/link";
import Image from "next/image";
import { ShoppingBag } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useCart } from "@/contexts/CartContext";
import { useState, useTransition } from "react";

interface FeaturedProduct {
  id: string;
  slug: string;
  name: string;
  price: number;
  badge: string | null;
  image_url: string | null;
  categories: { name: string } | null;
}

export default function FeaturedProducts({ products }: { products: FeaturedProduct[] }) {
  useScrollAnimation();
  const { addItem } = useCart();
  const [pending, startTransition] = useTransition();
  const [addingId, setAddingId] = useState<string | null>(null);

  const handleAddToCart = (p: FeaturedProduct) => {
    setAddingId(p.id);
    startTransition(async () => {
      await addItem({
        id: p.id,
        name: p.name,
        price: p.price,
        image_url: p.image_url,
        slug: p.slug,
      });
      setAddingId(null);
    });
  };

  return (
    <section className="relative py-16 md:py-40 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px organic-divider" />
      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between mb-10 md:mb-20 gap-4 md:gap-6">
          <div>
            <div className="animate-on-scroll flex items-center gap-3 mb-5 md:mb-6">
              <div className="w-8 h-px bg-[#ee9c60]" />
              <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                Destacados
              </span>
            </div>
            <div className="animate-on-scroll delay-100">
              <h2 className="font-serif text-[1.9rem] sm:text-[2.4rem] md:text-[3.5rem] text-[#0c1014] leading-[1.1]">
                Piezas que<span className="italic font-light"> enamoran</span>
              </h2>
            </div>
          </div>
          <div className="animate-on-scroll delay-200">
            <Link
              href="/colecciones"
              className="group flex items-center gap-2 font-sans text-[0.75rem] uppercase tracking-[0.12em] text-[#665e57] hover:text-[#0c1014] transition-colors duration-300"
            >
              Ver todo
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="transition-transform duration-300 group-hover:translate-x-1">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          </div>
        </div>

        {/* Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-3 sm:gap-6 md:gap-8">
          {products.map((p, i) => (
            <div key={p.id} className={`animate-on-scroll ${i > 0 ? `delay-${Math.min(i, 5)}00` : ""}`}>
              <Link href={`/productos/${p.slug}`} className="group block">
                <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-gradient-to-br from-[#ebcda8]/50 via-[#fceee5] to-[#ebcda8]/30 mb-5">
                  {p.image_url && (
                    <Image src={p.image_url} alt={p.name} fill className="object-cover transition-transform duration-700 group-hover:scale-105" />
                  )}
                  {p.badge && (
                    <div className="absolute top-4 left-4 z-10">
                      <span className="inline-block px-3 py-1.5 bg-white/80 backdrop-blur-sm text-[0.6rem] font-sans uppercase tracking-[0.15em] text-[#0c1014] rounded-full">
                        {p.badge}
                      </span>
                    </div>
                  )}
                  <div className="absolute bottom-4 left-4 right-4 opacity-0 translate-y-3 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-500 z-10">
                    <button
                      onClick={(e) => { e.preventDefault(); handleAddToCart(p); }}
                      disabled={pending && addingId === p.id}
                      className="w-full bg-white/90 backdrop-blur-sm rounded-sm p-3 flex items-center justify-center gap-2 hover:bg-white transition-colors"
                    >
                      <ShoppingBag size={12} className="text-[#0c1014]" />
                      <span className="font-sans text-[0.7rem] uppercase tracking-[0.1em] text-[#0c1014] font-medium">
                        {pending && addingId === p.id ? "Agregando..." : "Agregar al carrito"}
                      </span>
                    </button>
                  </div>
                </div>
                <div>
                  <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-[#a79f99] block mb-1 md:mb-1.5">
                    {p.categories?.name}
                  </span>
                  <h3 className="font-serif text-sm sm:text-base md:text-xl text-[#0c1014] group-hover:text-[#ee9c60] transition-colors duration-300 mb-1 md:mb-1.5 leading-snug">
                    {p.name}
                  </h3>
                  <span className="font-sans text-sm text-[#665e57] font-medium">
                    ${p.price.toLocaleString("es-UY")}
                  </span>
                </div>
              </Link>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
