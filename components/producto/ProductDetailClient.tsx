"use client";
import { useState, useTransition } from "react";
import Image from "next/image";
import { ShoppingBag, MessageCircle } from "lucide-react";
import { useCart, type SelectedOption } from "@/contexts/CartContext";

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
  max_selections?: number;
  is_required?: boolean;
  product_option_values: ProductOptionValue[];
}

interface Product {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  price: number;
  stock: number;
  badge?: string | null;
  image_url?: string | null;
  categories: { slug: string; name: string } | null;
  product_variants: ProductVariant[];
  product_options?: ProductOption[];
}

export default function ProductDetailClient({ product }: { product: Product }) {
  const { addItem } = useCart();
  const [isPending, startTransition] = useTransition();
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedValues, setSelectedValues] = useState<Record<string, string[]>>({});
  const [added, setAdded] = useState(false);

  const activeVariants = (product.product_variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.display_order - b.display_order);

  const sortedOptions = (product.product_options ?? [])
    .slice()
    .sort((a, b) => a.display_order - b.display_order)
    .map((o) => ({
      ...o,
      max_selections: Math.max(1, o.max_selections ?? 1),
      is_required: o.is_required ?? true,
      product_option_values: (o.product_option_values ?? [])
        .filter((v) => v.is_active)
        .sort((a, b) => a.display_order - b.display_order),
    }))
    .filter((o) => o.product_option_values.length > 0);

  const hasVariants = activeVariants.length > 0;
  const hasOptions = sortedOptions.length > 0;
  const selectedVariant = activeVariants.find((v) => v.id === selectedVariantId) ?? null;
  const minPrice = hasVariants
    ? Math.min(...activeVariants.map((v) => v.price))
    : product.price;

  // Priority: selected variant image > first selected option value image > product default
  const variantImageUrl = selectedVariant?.image_url ?? null;
  const optionImageUrl = (() => {
    for (const opt of sortedOptions) {
      const valueIds = selectedValues[opt.id] ?? [];
      for (const valueId of valueIds) {
        const val = opt.product_option_values.find((v) => v.id === valueId);
        if (val?.image_url) return val.image_url;
      }
    }
    return null;
  })();
  const displayImageUrl = variantImageUrl ?? optionImageUrl ?? product.image_url ?? null;

  const requiredOptionsSatisfied = sortedOptions.every(
    (o) => !o.is_required || (selectedValues[o.id]?.length ?? 0) > 0,
  );

  const toggleOptionValue = (optId: string, valueId: string, maxSelections: number) => {
    setSelectedValues((prev) => {
      const current = prev[optId] ?? [];
      const isSelected = current.includes(valueId);
      if (isSelected) {
        return { ...prev, [optId]: current.filter((v) => v !== valueId) };
      }
      if (maxSelections === 1) {
        return { ...prev, [optId]: [valueId] };
      }
      if (current.length >= maxSelections) {
        return { ...prev, [optId]: [...current.slice(1), valueId] };
      }
      return { ...prev, [optId]: [...current, valueId] };
    });
  };

  const selectedOptionPayload: SelectedOption[] = sortedOptions.flatMap((o) => {
    const valueIds = selectedValues[o.id] ?? [];
    return valueIds
      .map((valueId) => {
        const val = o.product_option_values.find((v) => v.id === valueId);
        if (!val) return null;
        return {
          option_id: o.id,
          option_name: o.name,
          value_id: val.id,
          value_name: val.name,
          extra_price: Number(val.extra_price) || 0,
        } satisfies SelectedOption;
      })
      .filter((p): p is SelectedOption => p !== null);
  });

  const optionsExtra = selectedOptionPayload.reduce(
    (sum, o) => sum + (Number(o.extra_price) || 0),
    0,
  );

  const basePrice = selectedVariant ? selectedVariant.price : minPrice;
  const displayPrice = basePrice + optionsExtra;
  const isConsultar = basePrice === 0;

  const isOutOfStock = hasVariants
    ? activeVariants.every((v) => v.stock === 0)
    : product.stock === 0;

  const selectedVariantStock = selectedVariant
    ? selectedVariant.stock
    : hasVariants
    ? null
    : product.stock;

  const canAddToCart =
    !isOutOfStock &&
    !isConsultar &&
    (!hasVariants || selectedVariantId !== null) &&
    requiredOptionsSatisfied;

  const handleAddToCart = () => {
    startTransition(async () => {
      const variant = selectedVariant
        ? {
            id: selectedVariant.id,
            name: selectedVariant.name,
            price: selectedVariant.price,
            stock: selectedVariant.stock,
          }
        : null;
      const result = await addItem(
        {
          id: product.id,
          name: product.name,
          price: product.price,
          image_url: product.image_url ?? null,
          slug: product.slug,
        },
        1,
        variant,
        selectedOptionPayload.length > 0 ? selectedOptionPayload : null,
      );
      if (result.ok) {
        setAdded(true);
        setSelectedValues({});
        setSelectedVariantId(null);
        setTimeout(() => setAdded(false), 2000);
        return;
      }
    });
  };

  const optionsLabel = selectedOptionPayload
    .map((o) => `${o.option_name}: ${o.value_name}`)
    .join(", ");

  const waText = encodeURIComponent(
    `Hola! Me interesa el producto: ${product.name}${
      selectedVariant ? ` (${selectedVariant.name})` : ""
    }${optionsLabel ? ` — ${optionsLabel}` : ""}. ¿Me podés dar más info?`,
  );

  return (
    <div className="grid md:grid-cols-2 gap-6 md:gap-14 lg:gap-20 items-start">
      {/* Image column */}
      <div className="md:sticky md:top-24">
        <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-gradient-to-br from-[#ebcda8]/50 via-[#fceee5] to-[#ebcda8]/30">
          {displayImageUrl ? (
            <Image
              key={displayImageUrl}
              src={displayImageUrl}
              alt={product.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover img-swap"
            />
          ) : (
            <div className="absolute inset-0 flex items-center justify-center">
              <svg
                width="64"
                height="64"
                viewBox="0 0 24 24"
                fill="none"
                stroke="#ebcda8"
                strokeWidth="1"
                className="opacity-60"
              >
                <path d="M12 2C8 2 5 5 5 9c0 5 7 13 7 13s7-8 7-13c0-4-3-7-7-7z" />
              </svg>
            </div>
          )}
          {product.badge && (
            <div className="absolute top-4 left-4 z-10">
              <span className="inline-block px-3 py-1.5 bg-white/80 backdrop-blur-sm text-[0.6rem] font-sans uppercase tracking-[0.15em] text-[#0c1014] rounded-full">
                {product.badge}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Details column */}
      <div className="flex flex-col gap-6">
        {/* Category + name */}
        <div>
          {product.categories && (
            <span className="font-sans text-[0.65rem] uppercase tracking-[0.25em] text-[#ee9c60] font-medium block mb-3">
              {product.categories.name}
            </span>
          )}
          <h1 className="font-serif text-[1.8rem] md:text-[2.4rem] lg:text-[3rem] text-[#0c1014] leading-[1.1] mb-4">
            {product.name}
          </h1>

          {/* Price */}
          {isConsultar ? (
            <p className="font-serif text-2xl text-[#665e57] italic">A consultar</p>
          ) : (
            <div className="flex items-baseline gap-2">
              {hasVariants && !selectedVariantId && (
                <span className="font-sans text-sm text-[#a79f99]">Desde</span>
              )}
              <span className="font-serif text-[1.8rem] text-[#0c1014] font-light">
                ${displayPrice.toLocaleString("es-UY")}
              </span>
              <span className="font-sans text-xs text-[#a79f99] self-end mb-1">UYU</span>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="w-full h-px bg-[#ebcda8]/50" />

        {/* Description */}
        {product.description && (
          <p className="font-sans text-sm md:text-base text-[#665e57] leading-relaxed">
            {product.description}
          </p>
        )}

        {/* Variants */}
        {hasVariants && (
          <div>
            <p className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#a79f99] mb-3">
              Elegí una opción
            </p>
            <div className="flex flex-wrap gap-2">
              {activeVariants.map((v) => (
                <button
                  key={v.id}
                  onClick={() => v.stock > 0 && setSelectedVariantId(v.id)}
                  disabled={v.stock === 0}
                  className={`px-4 py-2.5 border rounded-sm font-sans text-xs transition-all duration-200 ${
                    selectedVariantId === v.id
                      ? "border-[#ee9c60] bg-[#fceee5] text-[#0c1014]"
                      : v.stock === 0
                      ? "border-[#ebcda8]/30 text-[#a79f99] opacity-40 cursor-not-allowed"
                      : "border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:bg-[#fceee5]/40"
                  }`}
                >
                  <span>{v.name}</span>
                  <span className="ml-2 text-[#a79f99]">${v.price.toLocaleString("es-UY")}</span>
                  {v.stock === 0 && (
                    <span className="ml-2 text-red-400 text-[0.6rem]">Agotado</span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Extra option groups */}
        {hasOptions && (
          <div className="space-y-5">
            {sortedOptions.map((opt) => {
              const selected = selectedValues[opt.id] ?? [];
              const max = opt.max_selections;
              const hint =
                max > 1
                  ? `Elegí hasta ${max}${opt.is_required ? "" : " · opcional"}`
                  : opt.is_required
                  ? "Elegí una opción"
                  : "Opcional";
              return (
                <div key={opt.id}>
                  <div className="flex items-baseline justify-between gap-2 mb-3">
                    <p className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#a79f99]">
                      {opt.name}
                    </p>
                    <p className="font-sans text-[0.6rem] text-[#a79f99]">{hint}</p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {opt.product_option_values.map((val) => {
                      const isSelected = selected.includes(val.id);
                      return (
                        <button
                          key={val.id}
                          onClick={() => toggleOptionValue(opt.id, val.id, max)}
                          className={`flex items-center gap-2 px-4 py-2.5 border rounded-sm font-sans text-xs transition-all duration-200 ${
                            isSelected
                              ? "border-[#ee9c60] bg-[#fceee5] text-[#0c1014]"
                              : "border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:bg-[#fceee5]/40"
                          }`}
                        >
                          {val.image_url && (
                            <div className="relative w-5 h-5 rounded-full overflow-hidden flex-shrink-0 border border-[#ebcda8]/60">
                              <Image
                                src={val.image_url}
                                alt={val.name}
                                fill
                                className="object-cover"
                              />
                            </div>
                          )}
                          <span>{val.name}</span>
                          {val.extra_price > 0 && (
                            <span className="text-[#a79f99]">
                              +${val.extra_price.toLocaleString("es-UY")}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* Stock status */}
        {!isConsultar && !isOutOfStock && selectedVariantStock !== null && selectedVariantStock > 0 && selectedVariantStock <= 5 && (
          <p className="font-sans text-xs text-amber-600">
            ¡Quedan solo {selectedVariantStock} unidades!
          </p>
        )}
        {isOutOfStock && (
          <p className="font-sans text-xs text-red-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-red-400 inline-block" />
            Sin stock disponible
          </p>
        )}

        {/* CTA buttons */}
        <div className="flex flex-col sm:flex-row gap-3 pt-2">
          {!isConsultar ? (
            <button
              onClick={handleAddToCart}
              disabled={!canAddToCart || isPending}
              className={`flex-1 flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-sm font-sans text-[0.7rem] uppercase tracking-[0.12em] font-medium transition-all duration-300 ${
                canAddToCart && !isPending
                  ? "bg-[#0c1014] text-[#fceee5] hover:bg-[#1a2330]"
                  : "bg-[#0c1014]/30 text-[#fceee5]/60 cursor-not-allowed"
              }`}
            >
              <ShoppingBag size={14} />
              <span>
                {isPending
                  ? "Agregando..."
                  : added
                  ? "¡Agregado!"
                  : isOutOfStock
                  ? "Sin stock"
                  : hasVariants && !selectedVariantId
                  ? "Elegí una opción"
                  : !requiredOptionsSatisfied
                  ? "Completá la selección"
                  : "Agregar al carrito"}
              </span>
            </button>
          ) : null}

          <a
            href={`https://wa.me/598000000000?text=${waText}`}
            target="_blank"
            rel="noopener noreferrer"
            className={`flex items-center justify-center gap-2.5 px-6 py-3.5 rounded-sm font-sans text-[0.7rem] uppercase tracking-[0.12em] font-medium border border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300 ${
              isConsultar ? "flex-1" : ""
            }`}
          >
            <MessageCircle size={14} />
            <span>Consultar por WhatsApp</span>
          </a>
        </div>

        {/* Helper text */}
        {((hasVariants && !selectedVariantId) || !requiredOptionsSatisfied) &&
          !isOutOfStock && (
            <p className="font-sans text-[0.65rem] text-[#a79f99]">
              Seleccioná {!requiredOptionsSatisfied ? "los campos obligatorios" : "una opción"} para
              agregar al carrito
            </p>
          )}
      </div>
    </div>
  );
}
