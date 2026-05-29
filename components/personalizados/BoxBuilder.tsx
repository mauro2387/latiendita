"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import Link from "next/link";
import { Search, Plus, Minus, Trash2, Check, X, ShoppingBag, ChevronUp } from "lucide-react";
import { useCart, type BoxContentItem } from "@/contexts/CartContext";

interface Category {
  slug: string;
  name: string;
}

interface ProductVariant {
  id: string;
  name: string;
  price: number;
  stock: number;
  is_active: boolean;
  display_order: number;
}

interface ProductOptionValue {
  id: string;
  name: string;
  extra_price: number;
  display_order: number;
  is_active: boolean;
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
  categories: Category | null;
  product_variants: ProductVariant[];
  product_options?: ProductOption[];
}

interface SelectedOptionSnapshot {
  option_id: string;
  option_name: string;
  value_id: string;
  value_name: string;
  extra_price: number;
}

interface Box {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  item_count: number;
  discount_type: "none" | "percentage" | "fixed";
  discount_value: number;
  preset_price?: number | null;
  purchase_mode?: "cart" | "whatsapp" | null;
}

interface SelectedItem {
  key: string;
  product: Product;
  variant: ProductVariant | null;
  options: SelectedOptionSnapshot[];
  quantity: number;
}

interface BoxBuilderProps {
  box: Box;
  products: Product[];
  categories: Category[];
  whatsappNumber: string;
}

function getActiveVariants(product: Product) {
  return (product.product_variants ?? [])
    .filter((v) => v.is_active)
    .sort((a, b) => a.display_order - b.display_order);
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

function productMinPrice(product: Product) {
  const variants = getActiveVariants(product);
  if (variants.length === 0) return product.price;
  return Math.min(...variants.map((v) => v.price));
}

function makeKey(
  productId: string,
  variantId: string | null,
  options: SelectedOptionSnapshot[],
) {
  const optionKey = options
    .slice()
    .sort((a, b) => a.option_id.localeCompare(b.option_id))
    .map((o) => `${o.option_id}:${o.value_id}`)
    .join("|");
  const base = variantId ? `${productId}::${variantId}` : productId;
  return optionKey ? `${base}::${optionKey}` : base;
}

export default function BoxBuilder({ box, products, categories, whatsappNumber }: BoxBuilderProps) {
  const { addBoxItem } = useCart();
  const [pendingAdd, startAddTransition] = useTransition();
  const [addedToCart, setAddedToCart] = useState(false);
  const [activeCat, setActiveCat] = useState("all");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<SelectedItem[]>([]);
  const [variantModal, setVariantModal] = useState<Product | null>(null);
  const [barExpanded, setBarExpanded] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(null);
  const [selectedValues, setSelectedValues] = useState<Record<string, string>>({});

  const allCategories = [{ slug: "all", name: "Todos" }, ...categories];
  const whatsappOnly = box.purchase_mode === "whatsapp";

  const totalSelected = selected.reduce((sum, it) => sum + it.quantity, 0);
  const remaining = Math.max(0, box.item_count - totalSelected);
  const progress = Math.min(100, Math.round((totalSelected / box.item_count) * 100));
  const complete = totalSelected >= box.item_count;

  const subtotal = selected.reduce((sum, it) => {
    const base = it.variant?.price ?? it.product.price;
    const extra = it.options.reduce((s, o) => s + (Number(o.extra_price) || 0), 0);
    return sum + (base + extra) * it.quantity;
  }, 0);

  const hasFixedPrice = box.preset_price != null && box.preset_price > 0;

  const discountAmount = hasFixedPrice
    ? 0
    : box.discount_type === "percentage"
    ? Math.round((subtotal * box.discount_value) / 100)
    : box.discount_type === "fixed"
    ? Math.min(box.discount_value, subtotal)
    : 0;

  const total = hasFixedPrice
    ? box.preset_price!
    : Math.max(0, subtotal - discountAmount);

  const filteredProducts = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (activeCat !== "all" && p.categories?.slug !== activeCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.description?.toLowerCase().includes(q) ||
        p.categories?.name.toLowerCase().includes(q)
      );
    });
  }, [products, activeCat, query]);

  const addToBox = (
    product: Product,
    variant: ProductVariant | null,
    options: SelectedOptionSnapshot[],
  ) => {
    if (complete) return;
    const key = makeKey(product.id, variant?.id ?? null, options);
    setSelected((prev) => {
      const existing = prev.find((it) => it.key === key);
      if (existing) {
        return prev.map((it) =>
          it.key === key ? { ...it, quantity: it.quantity + 1 } : it,
        );
      }
      return [...prev, { key, product, variant, options, quantity: 1 }];
    });
  };

  const handleAdd = (product: Product) => {
    const variants = getActiveVariants(product);
    const options = getActiveOptions(product);
    if (variants.length === 0 && options.length === 0) {
      addToBox(product, null, []);
      return;
    }
    setSelectedVariantId(null);
    setSelectedValues({});
    setVariantModal(product);
  };

  const buildOptionsFromState = (product: Product): SelectedOptionSnapshot[] => {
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
        };
      })
      .filter((o): o is SelectedOptionSnapshot => o !== null);
  };

  const allOptionsSelectedFor = (product: Product) =>
    getActiveOptions(product).every((o) => selectedValues[o.id]);

  const confirmVariant = () => {
    if (!variantModal) return;
    const product = variantModal;
    const variants = getActiveVariants(product);
    const options = getActiveOptions(product);
    if (variants.length > 0 && !selectedVariantId) return;
    if (options.length > 0 && !allOptionsSelectedFor(product)) return;
    const variant = variants.length > 0
      ? variants.find((v) => v.id === selectedVariantId) ?? null
      : null;
    addToBox(product, variant, buildOptionsFromState(product));
    setVariantModal(null);
    setSelectedVariantId(null);
    setSelectedValues({});
  };

  const inc = (key: string) => {
    if (complete) return;
    setSelected((prev) =>
      prev.map((it) => (it.key === key ? { ...it, quantity: it.quantity + 1 } : it)),
    );
  };

  const dec = (key: string) => {
    setSelected((prev) =>
      prev
        .map((it) => (it.key === key ? { ...it, quantity: it.quantity - 1 } : it))
        .filter((it) => it.quantity > 0),
    );
  };

  const remove = (key: string) => {
    setSelected((prev) => prev.filter((it) => it.key !== key));
  };

  const resetBox = () => setSelected([]);

  const handleAddToCart = () => {
    if (!complete) return;
    const contents: BoxContentItem[] = selected.map((it) => {
      const base = it.variant?.price ?? it.product.price;
      const extra = it.options.reduce((s, o) => s + (Number(o.extra_price) || 0), 0);
      return {
        product_id: it.product.id,
        product_name: it.product.name,
        product_image: it.product.image_url,
        variant_id: it.variant?.id ?? null,
        variant_name: it.variant?.name ?? null,
        selected_options: it.options,
        quantity: it.quantity,
        unit_price: base + extra,
      };
    });

    startAddTransition(async () => {
      const result = await addBoxItem(
        { id: box.id, slug: box.slug, name: box.name, image_url: box.image_url },
        contents,
        total,
        1,
      );
      if (result.ok) {
        setAddedToCart(true);
        setSelected([]);
        setTimeout(() => setAddedToCart(false), 2200);
      }
    });
  };

  const whatsappMessage = useMemo(() => {
    const lines = [
      `Hola! Quiero pedir el ${box.name}.`,
      "",
      "Productos que elegí:",
      ...selected.map((it) => {
        const name = it.variant ? `${it.product.name} — ${it.variant.name}` : it.product.name;
        const optsLabel = it.options.length
          ? ` (${it.options.map((o) => `${o.option_name}: ${o.value_name}`).join(", ")})`
          : "";
        return `• ${name}${optsLabel} ×${it.quantity}`;
      }),
      "",
      `Subtotal: $${subtotal.toLocaleString("es-UY")}`,
    ];
    if (discountAmount > 0) {
      const label =
        box.discount_type === "percentage"
          ? `${box.discount_value}%`
          : `$${box.discount_value.toLocaleString("es-UY")}`;
      lines.push(`Descuento del box (${label}): -$${discountAmount.toLocaleString("es-UY")}`);
    }
    lines.push(`Total: $${total.toLocaleString("es-UY")}`);
    return encodeURIComponent(lines.join("\n"));
  }, [box, selected, subtotal, discountAmount, total]);

  const discountBadge =
    box.discount_type === "percentage"
      ? `${box.discount_value}% off`
      : box.discount_type === "fixed"
      ? `-$${box.discount_value.toLocaleString("es-UY")}`
      : null;

  return (
    <div className="bg-[#fdf8f4] min-h-screen pt-28 md:pt-32 pb-32 lg:pb-16">
      <div className="max-w-[1500px] mx-auto px-6 md:px-10">
        {/* Header */}
        <div className="mb-8">
          <Link
            href="/colecciones#boxes"
            className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors inline-flex items-center gap-1 mb-4"
          >
            ← Volver a Colecciones
          </Link>
          <div className="flex items-center gap-3 mb-3">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Armá tu box
            </span>
          </div>
          <h1 className="font-serif text-[2.2rem] md:text-[3rem] text-[#0c1014] leading-[1.05] max-w-3xl">
            {box.name}
          </h1>
          {box.description && (
            <p className="font-sans text-sm md:text-base text-[#665e57] mt-3 max-w-2xl leading-relaxed">
              {box.description}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-[1fr_380px] gap-8 lg:gap-10">
          {/* Products grid */}
          <div>
            {/* Filters */}
            <div className="sticky top-20 z-20 -mx-2 px-2 pt-2 pb-4 bg-[#fdf8f4]/95 backdrop-blur-sm">
              <div className="relative mb-3">
                <Search
                  size={16}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-[#a79f99] pointer-events-none"
                />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Buscar productos..."
                  className="w-full bg-white border border-[#ebcda8] rounded-full pl-11 pr-10 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8] shadow-sm"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#a79f99] hover:text-[#0c1014]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <div className="flex items-center gap-2 overflow-x-auto hide-scrollbar">
                {allCategories.map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => setActiveCat(cat.slug)}
                    className={`shrink-0 px-4 py-1.5 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.1em] transition-all duration-300 ${
                      activeCat === cat.slug
                        ? "bg-[#0c1014] text-[#fceee5]"
                        : "bg-[#fceee5] text-[#665e57] hover:bg-[#ebcda8]/40"
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid */}
            <p className="font-sans text-[0.7rem] uppercase tracking-[0.15em] text-[#a79f99] mb-5">
              {filteredProducts.length} producto{filteredProducts.length !== 1 ? "s" : ""} disponibles
            </p>

            {filteredProducts.length === 0 ? (
              <div className="text-center py-16 bg-white/60 rounded-2xl border border-[#ebcda8]/40">
                <p className="font-serif text-lg text-[#665e57] italic">
                  No encontramos productos con ese filtro.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 xl:grid-cols-3 gap-3 sm:gap-5">
                {filteredProducts.map((p) => {
                  const inBox = selected.filter(
                    (it) => it.product.id === p.id,
                  );
                  const qty = inBox.reduce((sum, it) => sum + it.quantity, 0);
                  const price = productMinPrice(p);
                  const showFrom = getActiveVariants(p).length > 0;
                  const outOfStock =
                    getActiveVariants(p).length > 0
                      ? getActiveVariants(p).every((v) => v.stock === 0)
                      : p.stock === 0;
                  const isHighlighted = qty > 0;
                  const disabled = complete && !isHighlighted;

                  return (
                    <div
                      key={p.id}
                      className={`group relative bg-white rounded-2xl overflow-hidden border transition-all duration-300 ${
                        isHighlighted
                          ? "border-[#ee9c60] shadow-[0_8px_30px_rgba(238,156,96,0.18)]"
                          : "border-[#ebcda8]/40 hover:border-[#ee9c60]/60 hover:shadow-[0_8px_30px_rgba(12,16,20,0.06)]"
                      }`}
                    >
                      <div className="relative aspect-[4/3] bg-gradient-to-br from-[#fceee5] to-[#ebcda8]/40">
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
                            <span className="inline-block px-2.5 py-1 bg-white/85 backdrop-blur-sm text-[0.6rem] font-sans uppercase tracking-[0.15em] text-[#0c1014] rounded-full">
                              {p.badge}
                            </span>
                          </div>
                        )}
                        {qty > 0 && (
                          <div className="absolute top-3 right-3 z-10 w-8 h-8 rounded-full bg-[#ee9c60] flex items-center justify-center text-white font-sans text-xs font-semibold shadow-md">
                            {qty}
                          </div>
                        )}
                      </div>
                      <div className="p-3 sm:p-4">
                        <span className="font-sans text-[0.6rem] uppercase tracking-[0.18em] text-[#a79f99] block mb-1">
                          {p.categories?.name ?? ""}
                        </span>
                        <h3 className="font-serif text-sm sm:text-base text-[#0c1014] leading-snug mb-1">
                          {p.name}
                        </h3>
                        {p.description && (
                          <p className="hidden sm:block font-sans text-xs text-[#a79f99] mb-3 line-clamp-2 leading-relaxed">
                            {p.description}
                          </p>
                        )}
                        <div className="flex items-center justify-between gap-3 mt-3">
                          <div>
                            <span className="font-sans text-sm text-[#665e57] font-medium">
                              {showFrom && (
                                <span className="font-normal text-[#a79f99] mr-1 text-xs">desde</span>
                              )}
                              ${price.toLocaleString("es-UY")}
                            </span>
                            {outOfStock && (
                              <span className="block font-sans text-xs text-red-400 mt-0.5">
                                Sin stock
                              </span>
                            )}
                          </div>
                          <button
                            type="button"
                            onClick={() => handleAdd(p)}
                            disabled={disabled || outOfStock}
                            className={`flex items-center gap-1 sm:gap-1.5 px-2.5 sm:px-3.5 py-2 rounded-full font-sans text-xs transition-all ${
                              disabled || outOfStock
                                ? "bg-[#faf8f5] text-[#c4bdb8] cursor-not-allowed"
                                : isHighlighted
                                ? "bg-[#fceee5] text-[#ee9c60] hover:bg-[#ee9c60] hover:text-white"
                                : "bg-[#0c1014] text-white hover:bg-[#ee9c60]"
                            }`}
                          >
                            <Plus size={13} />
                            <span className="hidden sm:inline">{isHighlighted ? "Otro" : "Agregar"}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right sidebar — progress */}
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-[0_12px_40px_rgba(12,16,20,0.06)] overflow-hidden">
              {/* Header */}
              <div className="p-6 border-b border-[#ebcda8]/30 bg-gradient-to-br from-[#fceee5]/60 to-white">
                <div className="flex items-center justify-between mb-3">
                  <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                    Tu box
                  </span>
                  {discountBadge && (
                    <span className="inline-block px-2.5 py-1 bg-[#0c1014] text-[#fceee5] text-[0.6rem] font-sans uppercase tracking-[0.15em] rounded-full">
                      {discountBadge}
                    </span>
                  )}
                </div>
                <h3 className="font-serif text-xl text-[#0c1014] leading-snug mb-4">
                  {box.name}
                </h3>

                {/* Progress bar */}
                <div className="relative h-2 bg-[#fceee5] rounded-full overflow-hidden mb-3">
                  <div
                    className={`absolute inset-y-0 left-0 transition-all duration-500 ${
                      complete ? "bg-green-500" : "bg-[#ee9c60]"
                    }`}
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <div className="flex items-baseline justify-between">
                  <span className="font-serif text-2xl text-[#0c1014]">
                    {totalSelected}
                    <span className="text-[#a79f99] text-base"> / {box.item_count}</span>
                  </span>
                  <span
                    className={`font-sans text-xs ${
                      complete ? "text-green-600" : "text-[#a79f99]"
                    }`}
                  >
                    {complete ? (
                      <span className="inline-flex items-center gap-1">
                        <Check size={12} /> Box completo
                      </span>
                    ) : (
                      `Te ${remaining === 1 ? "falta" : "faltan"} ${remaining} producto${
                        remaining !== 1 ? "s" : ""
                      }`
                    )}
                  </span>
                </div>
              </div>

              {/* Selected items */}
              <div className="max-h-[300px] overflow-y-auto px-6 py-4">
                {selected.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="font-serif text-sm text-[#665e57] italic mb-1">
                      Tu box está vacío.
                    </p>
                    <p className="font-sans text-xs text-[#a79f99]">
                      Elegí los productos que más te gusten.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-3">
                    {selected.map((it) => {
                      const base = it.variant?.price ?? it.product.price;
                      const extra = it.options.reduce(
                        (s, o) => s + (Number(o.extra_price) || 0),
                        0,
                      );
                      const unit = base + extra;
                      return (
                        <li key={it.key} className="flex items-start gap-3">
                          <div className="relative w-12 h-14 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                            {it.product.image_url && (
                              <Image
                                src={it.product.image_url}
                                alt={it.product.name}
                                fill
                                className="object-cover"
                              />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="font-sans text-sm text-[#0c1014] truncate">
                              {it.product.name}
                            </p>
                            {it.variant && (
                              <p className="font-sans text-[0.7rem] text-[#a79f99] truncate">
                                {it.variant.name}
                              </p>
                            )}
                            {it.options.map((o) => (
                              <p
                                key={`${o.option_id}-${o.value_id}`}
                                className="font-sans text-[0.7rem] text-[#a79f99] truncate"
                              >
                                {o.option_name}: {o.value_name}
                              </p>
                            ))}
                            <p className="font-sans text-xs text-[#665e57]">
                              ${unit.toLocaleString("es-UY")}
                            </p>
                          </div>
                          <div className="flex items-center gap-1.5 flex-shrink-0">
                            <button
                              type="button"
                              onClick={() => dec(it.key)}
                              className="w-6 h-6 rounded-full border border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] flex items-center justify-center transition-colors"
                              aria-label="Quitar uno"
                            >
                              <Minus size={12} />
                            </button>
                            <span className="font-sans text-sm w-5 text-center">
                              {it.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => inc(it.key)}
                              disabled={complete}
                              className="w-6 h-6 rounded-full border border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                              aria-label="Agregar uno"
                            >
                              <Plus size={12} />
                            </button>
                            <button
                              type="button"
                              onClick={() => remove(it.key)}
                              className="w-6 h-6 text-[#c4bdb8] hover:text-red-400 flex items-center justify-center transition-colors"
                              aria-label="Eliminar"
                            >
                              <Trash2 size={12} />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>

              {/* Totals */}
              {selected.length > 0 && (
                <div className="px-6 py-4 border-t border-[#ebcda8]/30 bg-[#faf8f5]/60 space-y-1.5">
                  <div className="flex items-center justify-between font-sans text-xs text-[#665e57]">
                    <span>Subtotal</span>
                    <span>${subtotal.toLocaleString("es-UY")}</span>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex items-center justify-between font-sans text-xs text-[#ee9c60]">
                      <span>Descuento del box</span>
                      <span>-${discountAmount.toLocaleString("es-UY")}</span>
                    </div>
                  )}
                  <div className="flex items-center justify-between pt-1.5 border-t border-[#ebcda8]/30">
                    <span className="font-sans text-sm text-[#665e57]">Total</span>
                    <span className="font-serif text-xl text-[#0c1014]">
                      ${total.toLocaleString("es-UY")}
                    </span>
                  </div>
                </div>
              )}

              {/* CTA */}
              <div className="p-6 border-t border-[#ebcda8]/30 space-y-3">
                {whatsappOnly ? (
                  <p className="font-sans text-[0.7rem] text-[#a79f99] text-center leading-relaxed">
                    Este box se coordina por WhatsApp — armalo y mandanos tu selección
                    para confirmar disponibilidad, precio final y envío.
                  </p>
                ) : (
                  <button
                    type="button"
                    onClick={handleAddToCart}
                    disabled={!complete || pendingAdd}
                    className={`w-full flex items-center justify-center gap-2 px-6 py-3.5 rounded-full font-sans text-[0.75rem] uppercase tracking-[0.15em] transition-all ${
                      complete && !pendingAdd
                        ? "bg-[#0c1014] text-[#fceee5] hover:bg-[#ee9c60] cursor-pointer"
                        : "bg-[#faf8f5] text-[#c4bdb8] cursor-not-allowed"
                    }`}
                  >
                    <ShoppingBag size={14} />
                    <span>
                      {pendingAdd
                        ? "Agregando..."
                        : addedToCart
                        ? "¡Box agregado!"
                        : complete
                        ? "Agregar al carrito"
                        : `Faltan ${remaining}`}
                    </span>
                  </button>
                )}

                <a
                  href={
                    complete
                      ? `https://wa.me/${whatsappNumber}?text=${whatsappMessage}`
                      : undefined
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-disabled={!complete}
                  className={`w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.15em] border transition-all ${
                    !complete
                      ? "border-[#ebcda8]/40 text-[#c4bdb8] cursor-not-allowed pointer-events-none"
                      : whatsappOnly
                      ? "bg-[#0c1014] text-[#fceee5] border-[#0c1014] hover:bg-[#ee9c60] hover:border-[#ee9c60] cursor-pointer"
                      : "border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] cursor-pointer"
                  }`}
                >
                  <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                  </svg>
                  <span>Consultar por WhatsApp</span>
                </a>

                {selected.length > 0 && (
                  <button
                    type="button"
                    onClick={resetBox}
                    className="w-full text-center font-sans text-xs text-[#a79f99] hover:text-red-400 transition-colors"
                  >
                    Vaciar box
                  </button>
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>

      {/* Sticky bottom bar — mobile/tablet only */}
      <div
        className={`lg:hidden fixed bottom-0 left-0 right-0 z-30 transition-transform duration-300 ease-in-out ${
          totalSelected > 0 ? "translate-y-0" : "translate-y-full"
        }`}
      >
        {/* Expandable items panel */}
        <div
          className={`bg-white border-t border-[#ebcda8]/40 overflow-hidden transition-all duration-300 ease-in-out ${
            barExpanded && selected.length > 0 ? "max-h-[55vh]" : "max-h-0"
          }`}
        >
          <div className="overflow-y-auto max-h-[55vh]">
            <div className="px-4 pt-4 pb-2 flex items-center justify-between border-b border-[#ebcda8]/30">
              <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                Tu box · {totalSelected}/{box.item_count}
              </span>
              <button
                type="button"
                onClick={() => setBarExpanded(false)}
                className="p-1 text-[#a79f99] hover:text-[#0c1014] transition-colors"
              >
                <X size={14} />
              </button>
            </div>
            <ul className="px-4 py-3 space-y-3">
              {selected.map((it) => {
                const base = it.variant?.price ?? it.product.price;
                const extra = it.options.reduce((s, o) => s + (Number(o.extra_price) || 0), 0);
                const unit = base + extra;
                return (
                  <li key={it.key} className="flex items-center gap-3">
                    <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-[#fceee5] shrink-0">
                      {it.product.image_url && (
                        <Image src={it.product.image_url} alt={it.product.name} fill className="object-cover" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-sans text-xs text-[#0c1014] truncate">{it.product.name}</p>
                      {it.variant && (
                        <p className="font-sans text-[0.65rem] text-[#a79f99] truncate">{it.variant.name}</p>
                      )}
                      {it.options.map((o) => (
                        <p key={`${o.option_id}-${o.value_id}`} className="font-sans text-[0.65rem] text-[#a79f99] truncate">
                          {o.option_name}: {o.value_name}
                        </p>
                      ))}
                      <p className="font-sans text-xs text-[#665e57] font-medium">${unit.toLocaleString("es-UY")}</p>
                    </div>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => dec(it.key)}
                        className="w-6 h-6 rounded-full border border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] flex items-center justify-center transition-colors"
                      >
                        <Minus size={11} />
                      </button>
                      <span className="font-sans text-xs w-4 text-center">{it.quantity}</span>
                      <button
                        type="button"
                        onClick={() => inc(it.key)}
                        disabled={complete}
                        className="w-6 h-6 rounded-full border border-[#ebcda8] text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] disabled:opacity-30 disabled:cursor-not-allowed flex items-center justify-center transition-colors"
                      >
                        <Plus size={11} />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(it.key)}
                        className="w-6 h-6 text-[#c4bdb8] hover:text-red-400 flex items-center justify-center transition-colors"
                      >
                        <Trash2 size={11} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>

        {/* Progress bar strip */}
        <div className="h-1 bg-[#fceee5] relative overflow-hidden">
          <div
            className={`absolute inset-y-0 left-0 transition-all duration-500 ${complete ? "bg-green-500" : "bg-[#ee9c60]"}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        {/* Main row */}
        <div className="bg-white border-t border-[#ebcda8]/60 shadow-[0_-8px_30px_rgba(12,16,20,0.12)] px-4 py-3 pb-5">
          <div className="flex items-center gap-3">
            {/* Count — tappable toggle */}
            <button
              type="button"
              onClick={() => setBarExpanded((v) => !v)}
              className="flex items-center gap-2 min-w-0"
            >
              <div>
                <div className="flex items-baseline gap-1">
                  <span className="font-serif text-[1.4rem] text-[#0c1014] leading-none">{totalSelected}</span>
                  <span className="font-sans text-xs text-[#a79f99]">/ {box.item_count}</span>
                </div>
                <p className={`font-sans text-[0.65rem] mt-0.5 text-left ${complete ? "text-green-600" : "text-[#a79f99]"}`}>
                  {complete ? (
                    <span className="inline-flex items-center gap-1">
                      <Check size={10} /> Box completo
                    </span>
                  ) : (
                    `Faltan ${remaining} producto${remaining !== 1 ? "s" : ""}`
                  )}
                </p>
              </div>
              <ChevronUp
                size={14}
                className={`text-[#a79f99] transition-transform duration-200 shrink-0 ${barExpanded ? "rotate-180" : ""}`}
              />
            </button>

            <div className="flex-1" />

            {selected.length > 0 && (
              <div className="text-right shrink-0">
                {discountAmount > 0 && (
                  <p className="font-sans text-[0.6rem] text-[#ee9c60] leading-none mb-0.5">
                    -{discountBadge}
                  </p>
                )}
                <p className="font-serif text-lg text-[#0c1014] leading-none">
                  ${total.toLocaleString("es-UY")}
                </p>
              </div>
            )}

            {whatsappOnly ? (
              <a
                href={complete ? `https://wa.me/${whatsappNumber}?text=${whatsappMessage}` : undefined}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={!complete}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.1em] transition-all ${
                  complete
                    ? "bg-[#0c1014] text-[#fceee5]"
                    : "bg-[#faf8f5] text-[#c4bdb8] pointer-events-none"
                }`}
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                </svg>
                <span>WhatsApp</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={handleAddToCart}
                disabled={!complete || pendingAdd}
                className={`shrink-0 flex items-center gap-1.5 px-4 py-2.5 rounded-full font-sans text-[0.7rem] uppercase tracking-[0.1em] transition-all ${
                  complete && !pendingAdd
                    ? "bg-[#0c1014] text-[#fceee5] cursor-pointer"
                    : "bg-[#faf8f5] text-[#c4bdb8] cursor-not-allowed"
                }`}
              >
                <ShoppingBag size={13} />
                <span>
                  {pendingAdd ? "..." : addedToCart ? "¡Listo!" : complete ? "Agregar" : `Faltan ${remaining}`}
                </span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Variant modal */}
      {variantModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm"
          onClick={() => setVariantModal(null)}
        >
          <div
            className="bg-[#fffdfb] rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-4 p-6 border-b border-[#ebcda8]/30">
              {variantModal.image_url && (
                <div className="relative w-16 h-20 flex-shrink-0 rounded-lg overflow-hidden bg-[#fceee5]">
                  <Image
                    src={variantModal.image_url}
                    alt={variantModal.name}
                    fill
                    className="object-cover"
                  />
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="font-sans text-[0.6rem] uppercase tracking-[0.2em] text-[#a79f99] mb-1">
                  {variantModal.categories?.name}
                </p>
                <h3 className="font-serif text-lg text-[#0c1014] leading-snug">
                  {variantModal.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setVariantModal(null)}
                className="p-1 text-[#a79f99] hover:text-[#0c1014] transition-colors flex-shrink-0"
              >
                <X size={16} />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[60vh] overflow-y-auto">
              {getActiveVariants(variantModal).length > 0 && (
                <div>
                  <p className="font-sans text-xs text-[#665e57] mb-3">Elegí una opción:</p>
                  <div className="flex flex-wrap gap-2">
                    {getActiveVariants(variantModal).map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => v.stock > 0 && setSelectedVariantId(v.id)}
                        disabled={v.stock === 0}
                        className={`px-4 py-2.5 border rounded-lg font-sans text-xs transition-all ${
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
                          type="button"
                          onClick={() =>
                            setSelectedValues((prev) => ({ ...prev, [opt.id]: val.id }))
                          }
                          className={`px-4 py-2.5 border rounded-lg font-sans text-xs transition-all ${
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
                type="button"
                onClick={confirmVariant}
                disabled={
                  (getActiveVariants(variantModal).length > 0 && !selectedVariantId) ||
                  (getActiveOptions(variantModal).length > 0 &&
                    !allOptionsSelectedFor(variantModal))
                }
                className="w-full flex items-center justify-center gap-2 px-6 py-3 bg-[#0c1014] text-[#fceee5] font-sans text-[0.7rem] uppercase tracking-[0.1em] rounded-full transition-opacity disabled:opacity-30 disabled:cursor-not-allowed hover:bg-[#ee9c60]"
              >
                <Plus size={14} />
                <span>Agregar al box</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
