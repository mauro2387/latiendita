"use client";
import { useState, useTransition, useEffect } from "react";
import Image from "next/image";
import Link from "next/link";
import { ShoppingBag, X } from "lucide-react";
import { useScrollAnimation } from "@/hooks/useScrollAnimation";
import { useCart, type SelectedOption } from "@/contexts/CartContext";

interface Category {
  slug: string;
  name: string;
}

interface ProductVariant {
  id: string;
  name: string;
  price: number;
  stock: number;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
}

interface ProductOptionValue {
  id: string;
  name: string;
  extra_price: number;
  display_order: number;
  is_active: boolean;
  image_url?: string | null;
}

interface ProductOption {
  id: string;
  name: string;
  display_order: number;
  product_option_values: ProductOptionValue[];
}

interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  badge: string | null;
  image_url: string | null;
  is_featured: boolean;
  categories: Category | null;
  product_variants: ProductVariant[];
  product_options?: ProductOption[];
}

interface BoxTemplate {
  id: string;
  slug: string;
  name: string;
  description?: string | null;
  image_url?: string | null;
  item_count: number;
  discount_type: "none" | "percentage" | "fixed";
  discount_value: number;
  purchase_mode?: "cart" | "whatsapp" | null;
}

interface TiendaClientProps {
  products: Product[];
  categories: Category[];
  boxes?: BoxTemplate[];
}

function getActiveOptions(product: Product) {
  return (product.product_options ?? [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((o) => ({
      ...o,
      product_option_values: (o.product_option_values ?? [])
        .filter((v) => v.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    }))
    .filter((o) => o.product_option_values.length > 0);
}

export default function TiendaClient({ products, categories, boxes }: TiendaClientProps) {
  const { addItem } = useCart();
  const [activeCat, setActiveCat] = useState("all");
  useScrollAnimation([activeCat]);
  const [pending, startTransition] = useTransition();
  const [addingId, setAddingId] = useState<string | null>(null);
  const [variantModal, setVariantModal] = useState<Product | null>(null);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>({});

  const hasBoxes = (boxes ?? []).length > 0;
  const showingBoxes = activeCat === "boxes";

  useEffect(() => {
    if (hasBoxes && window.location.hash === "#boxes") {
      setActiveCat("boxes");
    }
  }, [hasBoxes]);

  const allCategories = [{ slug: "all", name: "Todos" }, ...categories];

  const filtered =
    activeCat === "all" || showingBoxes
      ? products
      : products.filter((p) => p.categories?.slug === activeCat);

  const getActiveVariants = (p: Product) =>
    (p.product_variants ?? [])
      .filter((v) => v.is_active)
      .sort((a, b) => a.display_order - b.display_order);

  const hasVariants = (p: Product) => getActiveVariants(p).length > 0;

  const displayPrice = (p: Product) => {
    const variants = getActiveVariants(p);
    if (variants.length === 0) return p.price;
    return Math.min(...variants.map((v) => v.price));
  };

  const isOutOfStock = (p: Product) => {
    if (hasVariants(p)) return getActiveVariants(p).every((v) => v.stock === 0);
    return p.stock === 0;
  };

  const hasOptions = (p: Product) => getActiveOptions(p).length > 0;

  const handleAddToCart = (product: Product) => {
    if (hasVariants(product) || hasOptions(product)) {
      setSelectedVariantId(null);
      setSelectedValues({});
      setVariantModal(product);
      return;
    }

    setAddingId(product.id);
    startTransition(async () => {
      await addItem({
        id: product.id,
        name: product.name,
        price: product.price,
        image_url: product.image_url,
        slug: product.slug,
      });
      setAddingId(null);
    });
  };

  const buildSelectedOptions = (product: Product): SelectedOption[] => {
    return getActiveOptions(product)
      .map((opt) => {
        const valueId = selectedValues[opt.id];
        const val = opt.product_option_values.find((v) => v.id === valueId);
        if (!val) return null;
        return {
          option_id: opt.id,
          option_name: opt.name,
          value_id: val.id,
          value_name: val.name,
          extra_price: Number(val.extra_price) || 0,
        } satisfies SelectedOption;
      })
      .filter((o): o is SelectedOption => o !== null);
  };

  const allOptionsSelectedFor = (product: Product) =>
    getActiveOptions(product).every((o) => selectedValues[o.id]);

  const handleConfirmVariant = () => {
    if (!variantModal) return;
    const product = variantModal;
    if (hasVariants(product) && !selectedVariantId) return;
    if (hasOptions(product) && !allOptionsSelectedFor(product)) return;

    const variant = hasVariants(product)
      ? getActiveVariants(product).find((v) => v.id === selectedVariantId)
      : undefined;
    const options = buildSelectedOptions(product);
    setVariantModal(null);
    setSelectedValues({});
    setAddingId(product.id);
    startTransition(async () => {
      await addItem(
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url,
          slug: product.slug,
        },
        1,
        variant
          ? { id: variant.id, name: variant.name, price: variant.price, stock: variant.stock }
          : null,
        options.length > 0 ? options : null,
      );
      setAddingId(null);
    });
  };

  // Dynamic image for modal: selected variant image > selected option value image > product image
  const modalSelectedVariant = variantModal
    ? getActiveVariants(variantModal).find((v) => v.id === selectedVariantId) ?? null
    : null;
  const modalVariantImageUrl = modalSelectedVariant?.image_url ?? null;
  const modalOptionImageUrl = variantModal
    ? (() => {
        for (const opt of getActiveOptions(variantModal)) {
          const valueId = selectedValues[opt.id];
          const val = opt.product_option_values.find((v) => v.id === valueId);
          if (val?.image_url) return val.image_url;
        }
        return null;
      })()
    : null;
  const modalDisplayImageUrl =
    modalVariantImageUrl ?? modalOptionImageUrl ?? variantModal?.image_url ?? null;

  return (
    <>
      {/* Hero */}
      <section className="relative pt-24 pb-10 md:pt-44 md:pb-28 bg-[#fdf8f4] overflow-hidden">
        <div className="absolute right-0 top-0 w-96 h-96 rounded-full bg-[#fceee5] blur-[100px] opacity-60" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-5 md:mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Colecciones
            </span>
          </div>
          <h1 className="font-serif text-[2rem] sm:text-[2.6rem] md:text-[3.5rem] lg:text-[4.5rem] leading-[1.05] text-[#0c1014] mb-4 max-w-3xl">
            Todo hecho a mano,
            <br />
            <span className="italic font-light text-[#665e57]">con intención</span>
          </h1>
          <p className="font-sans text-sm md:text-lg text-[#665e57] leading-relaxed max-w-lg">
            Cada producto es único. Si querés algo especial o personalizado, escribinos por WhatsApp.
          </p>
        </div>
      </section>

      {/* Filters */}
      <div className="sticky top-16 md:top-20 z-30 bg-[#fffdfb]/95 backdrop-blur-sm border-b border-[#ebcda8]/30">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-2 md:gap-4 overflow-x-auto py-4 hide-scrollbar">
            {allCategories.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => setActiveCat(cat.slug)}
                className={`shrink-0 px-4 py-2 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.1em] transition-all duration-300 ${
                  activeCat === cat.slug
                    ? "bg-[#0c1014] text-[#fceee5]"
                    : "bg-[#fceee5] text-[#665e57] hover:bg-[#ebcda8]/40"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {hasBoxes && (
              <>
                <div className="w-px h-4 bg-[#ebcda8]/60 mx-1 shrink-0" />
                <button
                  onClick={() => setActiveCat("boxes")}
                  className={`shrink-0 flex items-center gap-1.5 px-4 py-2 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.1em] transition-all duration-300 ${
                    showingBoxes
                      ? "bg-[#ee9c60] text-white shadow-[0_0_16px_rgba(238,156,96,0.35)]"
                      : "border border-[#ee9c60]/60 text-[#ee9c60] hover:bg-[#fceee5]"
                  }`}
                >
                  <span className="text-[0.65rem]">✦</span>
                  Regalos
                </button>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Content */}
      <section className="py-16 md:py-24">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">

          <p className="font-sans text-[0.7rem] uppercase tracking-[0.15em] text-[#a79f99] mb-6 md:mb-10">
            {showingBoxes
              ? `${(boxes ?? []).length} box${(boxes ?? []).length !== 1 ? "es" : ""} disponible${(boxes ?? []).length !== 1 ? "s" : ""}`
              : `${filtered.length} producto${filtered.length !== 1 ? "s" : ""}`}
          </p>

          {showingBoxes ? (
            /* Editorial boxes grid */
            <div key="boxes" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
              {(boxes ?? []).map((b, i) => {
                const discountLabel =
                  b.discount_type === "percentage"
                    ? `${b.discount_value}% off`
                    : b.discount_type === "fixed"
                    ? `-$${Number(b.discount_value).toLocaleString("es-UY")}`
                    : null;

                return (
                  <Link
                    key={b.id}
                    href={`/colecciones/${b.slug}`}
                    className="box-reveal group block relative overflow-hidden rounded-2xl"
                    style={{ animationDelay: `${i * 90}ms` }}
                  >
                    <div className="relative aspect-[3/4] bg-[#0c1014]">
                      {b.image_url && (
                        <Image
                          src={b.image_url}
                          alt={b.name}
                          fill
                          className="object-cover opacity-75 transition-all duration-700 group-hover:opacity-50 group-hover:scale-105"
                        />
                      )}
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0c1014] via-[#0c1014]/30 to-transparent" />

                      <div className="absolute inset-0 p-7 flex flex-col justify-between">
                        <div className="flex items-start justify-between">
                          <span className="inline-block px-3 py-1.5 bg-white/10 backdrop-blur-sm text-[0.6rem] font-sans uppercase tracking-[0.15em] text-white/80 rounded-full border border-white/10">
                            {b.item_count} productos
                          </span>
                          {discountLabel && (
                            <span className="inline-block px-3 py-1.5 bg-[#ee9c60] text-white text-[0.65rem] font-sans uppercase tracking-[0.1em] rounded-full">
                              {discountLabel}
                            </span>
                          )}
                        </div>

                        <div>
                          {b.purchase_mode === "whatsapp" && (
                            <span className="inline-block px-2.5 py-1 bg-white/10 text-white/60 text-[0.6rem] font-sans uppercase tracking-[0.1em] rounded-full mb-3">
                              Por WhatsApp
                            </span>
                          )}
                          <h3 className="font-serif text-2xl md:text-3xl text-white leading-[1.1] mb-2 group-hover:text-[#ee9c60] transition-colors duration-500">
                            {b.name}
                          </h3>
                          {b.description && (
                            <p className="font-sans text-xs text-white/50 leading-relaxed mb-5 line-clamp-2">
                              {b.description}
                            </p>
                          )}
                          <span className="inline-flex items-center gap-2 font-sans text-[0.7rem] uppercase tracking-[0.15em] text-[#ee9c60]">
                            Armar este box
                            <span className="transition-transform duration-300 group-hover:translate-x-1" aria-hidden>→</span>
                          </span>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          ) : (
            /* Regular product grid */
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-5 md:gap-8">
              {filtered.map((p, i) => {
                const outOfStock = isOutOfStock(p);
                const price = displayPrice(p);
                const showFromPrefix = hasVariants(p);

                return (
                  <div key={p.id} className={`animate-on-scroll ${i < 4 ? `delay-${i}00` : ""}`}>
                    <Link href={`/productos/${p.slug}`} className="group block">
                      <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-gradient-to-br from-[#ebcda8]/50 via-[#fceee5] to-[#ebcda8]/30 mb-4">
                        {p.image_url && (
                          <Image
                            src={p.image_url}
                            alt={p.name}
                            fill
                            className="object-cover transition-transform duration-700 group-hover:scale-105"
                          />
                        )}
                        {p.badge && (
                          <div className="absolute top-3 left-3 z-10">
                            <span className="inline-block px-3 py-1 bg-white/80 backdrop-blur-sm text-[0.6rem] font-sans uppercase tracking-[0.15em] text-[#0c1014] rounded-full">
                              {p.badge}
                            </span>
                          </div>
                        )}
                        {!outOfStock && (
                          <div className="absolute bottom-3 left-3 right-3 opacity-0 translate-y-2 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-400 z-10">
                            <button
                              onClick={(e) => { e.preventDefault(); handleAddToCart(p); }}
                              disabled={pending && addingId === p.id}
                              className="w-full bg-white/90 backdrop-blur-sm rounded-sm p-2.5 flex items-center justify-center gap-2 hover:bg-white transition-colors"
                            >
                              <ShoppingBag size={12} className="text-[#0c1014]" />
                              <span className="font-sans text-[0.7rem] uppercase tracking-[0.1em] text-[#0c1014] font-medium">
                                {pending && addingId === p.id
                                  ? "Agregando..."
                                  : hasVariants(p) || hasOptions(p)
                                  ? "Elegir opción"
                                  : "Agregar al carrito"}
                              </span>
                            </button>
                          </div>
                        )}
                      </div>
                      <span className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-[#a79f99] block mb-1">
                        {p.categories?.name}
                      </span>
                      <h3 className="font-serif text-sm sm:text-base md:text-lg text-[#0c1014] group-hover:text-[#ee9c60] transition-colors duration-300 mb-1 leading-snug">
                        {p.name}
                      </h3>
                      <p className="hidden sm:block font-sans text-xs text-[#a79f99] mb-2 leading-relaxed">{p.description}</p>
                      <div className="flex items-center gap-2">
                        {price === 0 ? (
                          <span className="font-sans text-sm text-[#a79f99] italic">A consultar</span>
                        ) : (
                          <span className="font-sans text-sm text-[#665e57] font-medium">
                            {showFromPrefix && (
                              <span className="font-normal text-[#a79f99] mr-1">Desde</span>
                            )}
                            ${price.toLocaleString("es-UY")}
                          </span>
                        )}
                        {outOfStock && (
                          <span className="font-sans text-xs text-red-400">Sin stock</span>
                        )}
                      </div>
                    </Link>
                  </div>
                );
              })}
            </div>
          )}

          {/* Bottom CTA */}
          {!showingBoxes && (
            <div className="mt-12 md:mt-20 text-center border-t border-[#ebcda8]/30 pt-12 md:pt-16">
              <p className="font-serif text-xl md:text-2xl text-[#665e57] italic mb-6">
                ¿No encontrás lo que buscás?
              </p>
              <a
                href="https://wa.me/598000000000?text=Hola!%20Quisiera%20consultar%20por%20un%20producto"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary"
              >
                <span>Escribinos por WhatsApp</span>
              </a>
            </div>
          )}
        </div>
      </section>

      {/* Variant selection modal */}
      {variantModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setVariantModal(null)}
        >
          <div
            className="bg-[#fffdfb] rounded-sm w-full max-w-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 p-6 border-b border-[#ebcda8]/30">
              {modalDisplayImageUrl && (
                <div className="relative w-16 h-20 flex-shrink-0 rounded-sm overflow-hidden bg-[#fceee5]">
                  <Image
                    key={modalDisplayImageUrl}
                    src={modalDisplayImageUrl}
                    alt={variantModal.name}
                    fill
                    className="object-cover img-swap"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-[#a79f99] mb-1">
                  {variantModal.categories?.name}
                </p>
                <h3 className="font-serif text-lg text-[#0c1014] leading-snug">{variantModal.name}</h3>
              </div>
              <button
                onClick={() => setVariantModal(null)}
                className="p-1 text-[#a79f99] hover:text-[#0c1014] transition-colors flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              {hasVariants(variantModal) && (
                <div>
                  <p className="font-sans text-xs text-[#665e57] mb-3">Elegí una opción:</p>
                  <div className="flex flex-wrap gap-2">
                    {getActiveVariants(variantModal).map((v) => (
                      <button
                        key={v.id}
                        onClick={() => v.stock > 0 && setSelectedVariantId(v.id)}
                        disabled={v.stock === 0}
                        className={`px-4 py-2.5 border rounded-sm font-sans text-xs transition-all ${
                          selectedVariantId === v.id
                            ? "border-[#ee9c60] bg-[#fceee5] text-[#0c1014]"
                            : v.stock === 0
                            ? "border-[#ebcda8]/30 text-[#a79f99] opacity-50 cursor-not-allowed"
                            : "border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:bg-[#fceee5]/40"
                        }`}
                      >
                        <span>{v.name}</span>
                        <span className="ml-1.5 text-[#a79f99]">
                          ${v.price.toLocaleString("es-UY")}
                        </span>
                        {v.stock === 0 && (
                          <span className="ml-1.5 text-red-400">Agotado</span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {getActiveOptions(variantModal).map((opt) => (
                <div key={opt.id}>
                  <p className="font-sans text-xs text-[#665e57] mb-3">{opt.name}:</p>
                  <div className="flex flex-wrap gap-2">
                    {opt.product_option_values.map((val) => {
                      const isSelected = selectedValues[opt.id] === val.id;
                      return (
                        <button
                          key={val.id}
                          onClick={() =>
                            setSelectedValues((prev) => ({ ...prev, [opt.id]: val.id }))
                          }
                          className={`px-4 py-2.5 border rounded-sm font-sans text-xs transition-all ${
                            isSelected
                              ? "border-[#ee9c60] bg-[#fceee5] text-[#0c1014]"
                              : "border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:bg-[#fceee5]/40"
                          }`}
                        >
                          <span>{val.name}</span>
                          {val.extra_price > 0 && (
                            <span className="ml-1.5 text-[#a79f99]">
                              +${val.extra_price.toLocaleString("es-UY")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>

            <div className="px-6 pb-6">
              <button
                onClick={handleConfirmVariant}
                disabled={
                  (hasVariants(variantModal) && !selectedVariantId) ||
                  (hasOptions(variantModal) && !allOptionsSelectedFor(variantModal))
                }
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#0c1014] text-[#fceee5] font-sans text-[0.7rem] uppercase tracking-[0.1em] rounded-sm transition-opacity disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#1a2330]"
              >
                <ShoppingBag size={14} />
                <span>Agregar al carrito</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
