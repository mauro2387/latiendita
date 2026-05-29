"use client";

import { useMemo, useState, useTransition } from "react";
import Image from "next/image";
import { Search } from "lucide-react";
import { createBox, updateBox } from "@/lib/actions/boxes";
import ImageDropZone from "./ImageDropZone";

interface Box {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  image_url: string | null;
  item_count: number;
  discount_type: "none" | "percentage" | "fixed";
  discount_value: number;
  preset_price: number | null;
  display_order: number;
  is_active: boolean;
  is_preset?: boolean;
  purchase_mode?: "cart" | "whatsapp" | null;
}

interface ProductOption {
  id: string;
  name: string;
  image_url: string | null;
  price: number;
  is_active: boolean;
  excluded_from_box: boolean;
  categories: { name: string } | null;
}

interface BoxFormProps {
  box?: Box;
  products?: ProductOption[];
  initiallyExcludedIds?: string[];
}

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass = "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";

export default function BoxForm({ box, products = [], initiallyExcludedIds = [] }: BoxFormProps) {
  const [pending, startTransition] = useTransition();
  const [discountType, setDiscountType] = useState<"none" | "percentage" | "fixed">(
    box?.discount_type ?? "none",
  );
  const [purchaseMode, setPurchaseMode] = useState<"cart" | "whatsapp">(
    box?.purchase_mode ?? "cart",
  );
  const [isPreset, setIsPreset] = useState<boolean>(box?.is_preset ?? false);
  const [error, setError] = useState<string | null>(null);
  const [excluded, setExcluded] = useState<Set<string>>(new Set(initiallyExcludedIds));
  const [query, setQuery] = useState("");

  const isEdit = !!box;

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.categories?.name?.toLowerCase().includes(q),
    );
  }, [products, query]);

  const toggleProduct = (id: string) => {
    setExcluded((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const excludedCount = excluded.size;
  const globallyExcludedCount = products.filter((p) => p.excluded_from_box).length;

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("excluded_product_ids", Array.from(excluded).join(","));
    startTransition(async () => {
      const result = isEdit
        ? await updateBox(box.id, formData)
        : await createBox(formData);
      if (result && "error" in result && result.error) {
        setError(result.error);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && (
        <div className="mb-6 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 font-sans">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-3 space-y-5">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-5">
            <h3 className="font-serif text-base text-[#0c1014]">Información del box</h3>

            <div>
              <label className={labelClass}>Nombre del box *</label>
              <input
                type="text"
                name="name"
                required
                defaultValue={box?.name}
                className={inputClass}
                placeholder="Box Aromaterapia"
              />
            </div>

            <div>
              <label className={labelClass}>Slug (URL)</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-sans text-xs text-[#a79f99]">
                  /
                </span>
                <input
                  type="text"
                  name="slug"
                  defaultValue={box?.slug}
                  className={`${inputClass} pl-7`}
                  placeholder="box-aromaterapia (auto si lo dejás vacío)"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Descripción</label>
              <textarea
                name="description"
                rows={3}
                defaultValue={box?.description ?? ""}
                className={`${inputClass} resize-none`}
                placeholder="Una experiencia armada por vos — elegí los productos que más resuenen con la persona."
              />
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-5">
            <h3 className="font-serif text-base text-[#0c1014]">Cantidad y precio</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Productos por box *</label>
                <input
                  type="number"
                  name="item_count"
                  required
                  min={1}
                  step={1}
                  defaultValue={box?.item_count ?? 3}
                  className={inputClass}
                  placeholder="3"
                />
                <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
                  {isPreset
                    ? "Cantidad máxima de productos en el box."
                    : "Cantidad total de productos que el cliente puede elegir."}
                </p>
              </div>
              <div>
                <label className={labelClass}>Orden</label>
                <input
                  type="number"
                  name="display_order"
                  min={0}
                  step={1}
                  defaultValue={box?.display_order ?? 0}
                  className={inputClass}
                  placeholder="0"
                />
              </div>
            </div>

            {isPreset ? (
              <div>
                <label className={labelClass}>Precio fijo del box ($ UYU)</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#a79f99]">$</span>
                  <input
                    type="number"
                    name="preset_price"
                    min="0"
                    step="1"
                    defaultValue={box?.preset_price ?? ""}
                    className={`${inputClass} pl-8`}
                    placeholder="Ej: 2500 (dejá vacío para sumar precios)"
                  />
                </div>
                <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
                  Si lo completás, este será el precio total del box. Si lo dejás vacío, se calcula sumando los precios de los productos.
                </p>
              </div>
            ) : (
              <>
                <div>
                  <label className={labelClass}>Tipo de descuento</label>
                  <select
                    name="discount_type"
                    value={discountType}
                    onChange={(e) =>
                      setDiscountType(e.target.value as "none" | "percentage" | "fixed")
                    }
                    className={inputClass}
                  >
                    <option value="none">Sin descuento</option>
                    <option value="percentage">Porcentaje (%)</option>
                    <option value="fixed">Monto fijo ($)</option>
                  </select>
                </div>

                {discountType !== "none" && (
                  <div>
                    <label className={labelClass}>
                      Valor del descuento {discountType === "percentage" ? "(%)" : "($ UYU)"}
                    </label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 text-sm text-[#a79f99]">
                        {discountType === "percentage" ? "%" : "$"}
                      </span>
                      <input
                        type="number"
                        name="discount_value"
                        min="0.01"
                        step="0.01"
                        defaultValue={box?.discount_value ?? ""}
                        className={`${inputClass} pl-8`}
                        placeholder={discountType === "percentage" ? "10" : "200"}
                      />
                    </div>
                  </div>
                )}
              </>
            )}

            <div className="flex items-center gap-3 pt-2">
              <input
                type="checkbox"
                name="is_active"
                id="is_active"
                defaultChecked={box?.is_active ?? true}
                className="sr-only peer"
              />
              <label htmlFor="is_active" className="flex items-center gap-3 cursor-pointer">
                <div className="w-10 h-5 bg-[#ebcda8] rounded-full peer-checked:bg-[#ee9c60] transition-colors relative">
                  <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
                </div>
                <span className="font-sans text-sm text-[#665e57]">
                  Box activo (visible en la sección de Colecciones)
                </span>
              </label>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <input type="hidden" name="is_preset" value={isPreset ? "on" : "off"} />
              <button
                type="button"
                onClick={() => setIsPreset((v) => !v)}
                className="flex items-center gap-3 cursor-pointer group"
              >
                <div
                  className={`w-10 h-5 rounded-full transition-colors relative flex-shrink-0 ${
                    isPreset ? "bg-[#ee9c60]" : "bg-[#ebcda8]"
                  }`}
                >
                  <div
                    className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                      isPreset ? "left-[1.375rem]" : "left-0.5"
                    }`}
                  />
                </div>
                <span className="font-sans text-sm text-[#665e57] text-left">
                  Box predeterminado (productos fijos, no a elección del cliente)
                </span>
              </button>
            </div>
            {!isEdit && isPreset && (
              <p className="font-sans text-xs text-[#a79f99] bg-[#fceee5]/60 rounded-lg px-4 py-2.5 leading-relaxed">
                Después de crear el box podrás asignar los productos predeterminados y crear productos exclusivos desde la página de edición.
              </p>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
            <div>
              <h3 className="font-serif text-base text-[#0c1014]">Modo de compra</h3>
              <p className="font-sans text-xs text-[#a79f99] mt-1">
                Elegí cómo el cliente finaliza este box.
              </p>
            </div>

            <input type="hidden" name="purchase_mode" value={purchaseMode} />

            <div className="grid sm:grid-cols-2 gap-3">
              {[
                {
                  value: "cart" as const,
                  icon: "◉",
                  title: "Carrito",
                  desc: "El cliente lo agrega al carrito y completa el checkout normal.",
                },
                {
                  value: "whatsapp" as const,
                  icon: "◍",
                  title: "Solo WhatsApp",
                  desc: "El cliente arma el box y lo consulta por WhatsApp. No se agrega al carrito.",
                },
              ].map((opt) => {
                const isSelected = purchaseMode === opt.value;
                return (
                  <button
                    type="button"
                    key={opt.value}
                    onClick={() => setPurchaseMode(opt.value)}
                    className={`text-left p-4 rounded-xl border-2 transition-all ${
                      isSelected
                        ? "border-[#ee9c60] bg-[#fceee5]/30"
                        : "border-[#ebcda8]/60 hover:border-[#ebcda8]"
                    }`}
                  >
                    <div className="flex items-center gap-2 mb-1">
                      <span
                        className={`text-lg ${
                          isSelected ? "text-[#ee9c60]" : "text-[#ebcda8]"
                        }`}
                      >
                        {opt.icon}
                      </span>
                      <span
                        className={`font-sans text-sm font-medium ${
                          isSelected ? "text-[#0c1014]" : "text-[#665e57]"
                        }`}
                      >
                        {opt.title}
                      </span>
                    </div>
                    <p className="font-sans text-xs text-[#a79f99] leading-relaxed">
                      {opt.desc}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {products.length > 0 && (
            <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm">
              <div className="p-6 border-b border-[#ebcda8]/40 flex items-start justify-between gap-4 flex-wrap">
                <div>
                  <h3 className="font-serif text-base text-[#0c1014]">
                    Productos que pueden aparecer en este box
                  </h3>
                  <p className="font-sans text-xs text-[#a79f99] mt-1 leading-relaxed max-w-md">
                    Activá o desactivá productos para este box puntual. Es un filtro
                    individual — la exclusión general en{" "}
                    <span className="italic">Productos disponibles en boxes</span> sigue
                    aplicando.
                  </p>
                </div>
                <span className="font-sans text-xs px-3 py-1.5 bg-[#fceee5] text-[#ee9c60] rounded-full whitespace-nowrap">
                  {excludedCount} excluido{excludedCount !== 1 ? "s" : ""} en este box
                </span>
              </div>

              <div className="p-6 border-b border-[#ebcda8]/30">
                <div className="relative">
                  <Search
                    size={16}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#a79f99] pointer-events-none"
                  />
                  <input
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Buscar producto..."
                    className="w-full bg-[#faf8f5] border border-[#ebcda8] rounded-lg pl-10 pr-3 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]"
                  />
                </div>
                {globallyExcludedCount > 0 && (
                  <p className="mt-3 font-sans text-[0.7rem] text-[#a79f99]">
                    {globallyExcludedCount} producto{globallyExcludedCount !== 1 ? "s" : ""}{" "}
                    están excluido{globallyExcludedCount !== 1 ? "s" : ""} globalmente y
                    aparecen marcado{globallyExcludedCount !== 1 ? "s" : ""} acá.
                  </p>
                )}
              </div>

              <div className="max-h-[460px] overflow-y-auto divide-y divide-[#ebcda8]/30">
                {filtered.length === 0 ? (
                  <div className="p-10 text-center font-sans text-sm text-[#a79f99]">
                    Ningún producto coincide.
                  </div>
                ) : (
                  filtered.map((p) => {
                    const isExcludedLocal = excluded.has(p.id);
                    const isGloballyExcluded = p.excluded_from_box;
                    const willHide = isExcludedLocal || isGloballyExcluded;
                    return (
                      <button
                        type="button"
                        key={p.id}
                        onClick={() => !isGloballyExcluded && toggleProduct(p.id)}
                        disabled={isGloballyExcluded}
                        title={
                          isGloballyExcluded
                            ? "Excluido globalmente — gestionalo desde 'Productos disponibles en boxes'."
                            : undefined
                        }
                        className={`w-full flex items-center gap-4 p-4 text-left transition-colors ${
                          isGloballyExcluded
                            ? "bg-[#faf8f5]/80 cursor-not-allowed"
                            : willHide
                            ? "bg-[#faf8f5]/50 hover:bg-[#faf8f5]"
                            : "hover:bg-[#faf8f5]"
                        }`}
                      >
                        <div className="relative w-10 h-12 rounded-lg overflow-hidden bg-[#fceee5] flex-shrink-0">
                          {p.image_url && (
                            <Image src={p.image_url} alt={p.name} fill className="object-cover" />
                          )}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p
                            className={`font-sans text-sm truncate ${
                              willHide ? "text-[#a79f99] line-through" : "text-[#0c1014]"
                            }`}
                          >
                            {p.name}
                          </p>
                          <p className="font-sans text-[0.7rem] text-[#a79f99] truncate">
                            {p.categories?.name ?? "Sin categoría"} · ${Number(p.price).toLocaleString("es-UY")}
                            {!p.is_active && (
                              <span className="ml-2 text-red-400">(inactivo)</span>
                            )}
                            {isGloballyExcluded && (
                              <span className="ml-2 text-[#ee9c60]">excluido global</span>
                            )}
                          </p>
                        </div>
                        <span
                          className={`font-sans text-[0.7rem] px-2.5 py-1 rounded-full whitespace-nowrap ${
                            willHide
                              ? "bg-red-50 text-red-500"
                              : "bg-green-50 text-green-600"
                          }`}
                        >
                          {willHide ? "Oculto" : "Visible"}
                        </span>
                      </button>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>

        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4 sticky top-8">
            <h3 className="font-serif text-base text-[#0c1014]">Imagen del box</h3>
            <ImageDropZone currentImageUrl={box?.image_url} name="image" />
            <p className="font-sans text-xs text-[#a79f99] leading-relaxed">
              Foto principal que se muestra en la galería de boxes. Recomendado 800×800px.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-center justify-between">
        <a
          href="/admin/boxes"
          className="font-sans text-sm text-[#a79f99] hover:text-[#665e57] transition-colors"
        >
          ← Cancelar
        </a>
        <button
          type="submit"
          disabled={pending}
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-8 py-3 rounded-xl transition-colors disabled:opacity-60 shadow-sm"
        >
          {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear box"}
        </button>
      </div>
    </form>
  );
}
