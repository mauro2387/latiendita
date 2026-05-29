"use client";

import { useTransition, useState, useRef } from "react";
import { createProduct, updateProduct, uploadVariantImage } from "@/lib/actions/products";
import ImageDropZone from "./ImageDropZone";
import { Plus, Trash2 } from "lucide-react";

interface Category {
  id: string;
  slug: string;
  name: string;
}

interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  price: number;
  stock: number;
  badge: string | null;
  image_url: string | null;
  is_featured: boolean;
}

interface VariantRow {
  id?: string;
  name: string;
  price: string;
  stock: string;
  image_url?: string | null;
  _delete?: boolean;
}

interface OptionValueRow {
  id?: string;
  name: string;
  extra_price: string;
  image_url?: string | null;
  _delete?: boolean;
}

interface OptionRow {
  id?: string;
  name: string;
  max_selections: string;
  is_required: boolean;
  values: OptionValueRow[];
  _delete?: boolean;
}

interface InitialOption {
  id: string;
  name: string;
  display_order: number;
  max_selections: number;
  is_required: boolean;
  values: { id: string; name: string; extra_price: number; display_order: number; image_url?: string | null }[];
}

interface ProductFormProps {
  categories: Category[];
  product?: Product;
  initialVariants?: { id: string; name: string; price: number; stock: number; display_order: number; image_url?: string | null }[];
  initialOptions?: InitialOption[];
  boxExclusiveId?: string;
  cancelHref?: string;
}

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass = "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";
const smallInputClass =
  "w-full bg-white border border-[#ebcda8] rounded-md px-3 py-2 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-1 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";

// Compact inline image picker — uploads immediately on file select
function MiniImagePicker({
  currentUrl,
  onUpload,
}: {
  currentUrl: string | null | undefined;
  onUpload: (url: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.set("file", file);
    const result = await uploadVariantImage(fd);
    setUploading(false);
    if ("url" in result) onUpload(result.url);
    e.target.value = "";
  };

  return (
    <button
      type="button"
      title={currentUrl ? "Cambiar imagen" : "Agregar imagen"}
      onClick={() => inputRef.current?.click()}
      className="relative w-8 h-9 rounded border border-dashed border-[#ebcda8] hover:border-[#ee9c60] transition-colors overflow-hidden flex-shrink-0 bg-[#faf8f5] group"
    >
      {uploading ? (
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="w-3 h-3 border border-[#ee9c60] border-t-transparent rounded-full animate-spin" />
        </div>
      ) : currentUrl ? (
        <>
          <img src={currentUrl} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/30 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="2.5">
              <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
              <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
            </svg>
          </div>
        </>
      ) : (
        <div className="absolute inset-0 flex items-center justify-center text-[#c4bdb8] group-hover:text-[#ee9c60] transition-colors">
          <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <rect x="3" y="3" width="18" height="18" rx="2" />
            <circle cx="8.5" cy="8.5" r="1.5" />
            <polyline points="21 15 16 10 5 21" />
          </svg>
        </div>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        className="hidden"
        onChange={handleChange}
      />
    </button>
  );
}

export default function ProductForm({
  categories,
  product,
  initialVariants = [],
  initialOptions = [],
  boxExclusiveId,
  cancelHref,
}: ProductFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [variants, setVariants] = useState<VariantRow[]>(
    initialVariants
      .sort((a, b) => a.display_order - b.display_order)
      .map((v) => ({ id: v.id, name: v.name, price: String(v.price), stock: String(v.stock), image_url: v.image_url ?? null }))
  );
  const [options, setOptions] = useState<OptionRow[]>(
    initialOptions
      .slice()
      .sort((a, b) => a.display_order - b.display_order)
      .map((o) => ({
        id: o.id,
        name: o.name,
        max_selections: String(o.max_selections ?? 1),
        is_required: o.is_required ?? true,
        values: o.values
          .slice()
          .sort((a, b) => a.display_order - b.display_order)
          .map((v) => ({
            id: v.id,
            name: v.name,
            extra_price: String(v.extra_price ?? 0),
            image_url: v.image_url ?? null,
          })),
      }))
  );

  const isEdit = !!product;

  const sanitizeSlug = (str: string) =>
    str
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

  const [slugValue, setSlugValue] = useState(product?.slug ?? "");

  const addVariant = () => {
    setVariants((prev) => [...prev, { name: "", price: "", stock: "0", image_url: null }]);
  };

  const removeVariant = (index: number) => {
    setVariants((prev) =>
      prev
        .map((v, i) => {
          if (i !== index) return v;
          if (v.id) return { ...v, _delete: true };
          return null;
        })
        .filter(Boolean) as VariantRow[]
    );
  };

  const updateVariant = (index: number, field: "name" | "price" | "stock", value: string) => {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, [field]: value } : v)));
  };

  const updateVariantImage = (index: number, url: string) => {
    setVariants((prev) => prev.map((v, i) => (i === index ? { ...v, image_url: url } : v)));
  };

  const visibleVariants = variants.filter((v) => !v._delete);

  const addOption = () => {
    setOptions((prev) => [
      ...prev,
      {
        name: "",
        max_selections: "1",
        is_required: true,
        values: [{ name: "", extra_price: "0", image_url: null }],
      },
    ]);
  };

  const removeOption = (index: number) => {
    setOptions((prev) =>
      prev
        .map((o, i) => {
          if (i !== index) return o;
          if (o.id) return { ...o, _delete: true };
          return null;
        })
        .filter(Boolean) as OptionRow[],
    );
  };

  const updateOptionName = (index: number, name: string) => {
    setOptions((prev) => prev.map((o, i) => (i === index ? { ...o, name } : o)));
  };

  const updateOptionMaxSelections = (index: number, value: string) => {
    setOptions((prev) =>
      prev.map((o, i) => (i === index ? { ...o, max_selections: value } : o)),
    );
  };

  const updateOptionRequired = (index: number, value: boolean) => {
    setOptions((prev) =>
      prev.map((o, i) => (i === index ? { ...o, is_required: value } : o)),
    );
  };

  const addOptionValue = (optionIndex: number) => {
    setOptions((prev) =>
      prev.map((o, i) =>
        i === optionIndex
          ? { ...o, values: [...o.values, { name: "", extra_price: "0", image_url: null }] }
          : o,
      ),
    );
  };

  const removeOptionValue = (optionIndex: number, valueIndex: number) => {
    setOptions((prev) =>
      prev.map((o, i) => {
        if (i !== optionIndex) return o;
        const next = o.values
          .map((v, j) => {
            if (j !== valueIndex) return v;
            if (v.id) return { ...v, _delete: true };
            return null;
          })
          .filter(Boolean) as OptionValueRow[];
        return { ...o, values: next };
      }),
    );
  };

  const updateOptionValue = (
    optionIndex: number,
    valueIndex: number,
    field: "name" | "extra_price",
    value: string,
  ) => {
    setOptions((prev) =>
      prev.map((o, i) =>
        i === optionIndex
          ? {
              ...o,
              values: o.values.map((v, j) =>
                j === valueIndex ? { ...v, [field]: value } : v,
              ),
            }
          : o,
      ),
    );
  };

  const updateOptionValueImage = (optionIndex: number, valueIndex: number, url: string) => {
    setOptions((prev) =>
      prev.map((o, i) =>
        i === optionIndex
          ? {
              ...o,
              values: o.values.map((v, j) =>
                j === valueIndex ? { ...v, image_url: url } : v,
              ),
            }
          : o,
      ),
    );
  };

  const visibleOptions = options.filter((o) => !o._delete);

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const formData = new FormData(e.currentTarget);
    formData.set("variants", JSON.stringify(variants));
    formData.set("options", JSON.stringify(options));
    startTransition(async () => {
      if (isEdit) {
        await updateProduct(product.id, formData);
      } else {
        await createProduct(formData);
      }
    });
  };

  return (
    <form onSubmit={handleSubmit}>
      {boxExclusiveId && (
        <input type="hidden" name="box_exclusive_id" value={boxExclusiveId} />
      )}
      {error && (
        <div className="mb-6 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 font-sans">
          {error}
        </div>
      )}

      <div className="grid lg:grid-cols-5 gap-8">
        {/* Main column */}
        <div className="lg:col-span-3 space-y-5">
          {/* Basic info */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-5">
            <h3 className="font-serif text-base text-[#0c1014]">Información básica</h3>

            <div>
              <label className={labelClass}>Nombre del producto *</label>
              <input
                type="text"
                name="name"
                required
                defaultValue={product?.name}
                onBlur={(e) => {
                  if (!isEdit && !slugValue) {
                    setSlugValue(sanitizeSlug(e.target.value));
                  }
                }}
                className={inputClass}
                placeholder="Vela Ritual — Soja & Lavanda"
              />
            </div>

            <div>
              <label className={labelClass}>Slug (URL) *</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 font-sans text-xs text-[#a79f99]">
                  /
                </span>
                <input
                  type="text"
                  name="slug"
                  required
                  value={slugValue}
                  onChange={(e) => setSlugValue(e.target.value)}
                  onBlur={(e) => setSlugValue(sanitizeSlug(e.target.value))}
                  className={`${inputClass} pl-7`}
                  placeholder="vela-ritual-soja-lavanda"
                />
              </div>
            </div>

            <div>
              <label className={labelClass}>Descripción</label>
              <textarea
                name="description"
                rows={4}
                defaultValue={product?.description ?? ""}
                className={`${inputClass} resize-none`}
                placeholder="Descripción del producto..."
              />
            </div>
          </div>

          {/* Price and stock */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-5">
            <h3 className="font-serif text-base text-[#0c1014]">Precio y stock</h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className={labelClass}>Precio base (UYU) *</label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 font-sans text-sm text-[#a79f99]">
                    $
                  </span>
                  <input
                    type="number"
                    name="price"
                    required
                    min="0"
                    step="1"
                    defaultValue={product?.price}
                    className={`${inputClass} pl-8`}
                    placeholder="890"
                  />
                </div>
              </div>
              <div>
                <label className={labelClass}>Stock disponible *</label>
                <input
                  type="number"
                  name="stock"
                  required
                  min="0"
                  defaultValue={product?.stock ?? 0}
                  className={inputClass}
                  placeholder="50"
                />
              </div>
            </div>
            {visibleVariants.length > 0 && (
              <p className="font-sans text-xs text-[#a79f99] bg-[#fceee5]/60 rounded-lg px-4 py-2.5">
                Este producto tiene variantes. El precio y stock de cada variante reemplazan al precio base en la tienda.
              </p>
            )}

            <div>
              <label className={labelClass}>Categoría</label>
              <select
                name="category_id"
                className={inputClass}
                defaultValue={product?.category_id ?? ""}
              >
                <option value="">Sin categoría</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className={labelClass}>Badge (opcional)</label>
              <input
                type="text"
                name="badge"
                defaultValue={product?.badge ?? ""}
                className={inputClass}
                placeholder="Nuevo, Más vendida, Especial..."
              />
              <p className="mt-1.5 font-sans text-xs text-[#a79f99]">
                Se muestra como etiqueta sobre la imagen del producto.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-1">
              <div className="relative">
                <input
                  type="checkbox"
                  name="is_featured"
                  id="is_featured"
                  defaultChecked={product?.is_featured}
                  className="sr-only peer"
                />
                <label htmlFor="is_featured" className="flex items-center gap-3 cursor-pointer">
                  <div className="w-10 h-5 bg-[#ebcda8] rounded-full peer-checked:bg-[#ee9c60] transition-colors relative">
                    <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow transition-transform peer-checked:translate-x-5" />
                  </div>
                  <span className="font-sans text-sm text-[#665e57]">
                    Destacar en la página de inicio
                  </span>
                </label>
              </div>
            </div>
          </div>

          {/* Variants */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-base text-[#0c1014]">Variantes</h3>
                <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                  Tamaños, fragancias u opciones del producto. La imagen cambia en la tienda al elegir una.
                </p>
              </div>
              <button
                type="button"
                onClick={addVariant}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border border-[#ebcda8] rounded-lg text-xs font-sans text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-colors"
              >
                <Plus size={12} />
                Agregar
              </button>
            </div>

            {visibleVariants.length === 0 ? (
              <p className="font-sans text-sm text-[#a79f99] italic text-center py-4 border border-dashed border-[#ebcda8]/50 rounded-lg">
                Sin variantes — se usa el precio y stock base directamente.
              </p>
            ) : (
              <div className="space-y-2">
                <div className="grid grid-cols-[1fr_90px_80px_34px_32px] gap-2 px-1 pb-1 border-b border-[#ebcda8]/30">
                  <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                    Nombre
                  </span>
                  <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                    Precio
                  </span>
                  <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                    Stock
                  </span>
                  <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                    Foto
                  </span>
                  <span />
                </div>
                {variants.map((v, i) => {
                  if (v._delete) return null;
                  return (
                    <div key={i} className="grid grid-cols-[1fr_90px_80px_34px_32px] gap-2 items-center">
                      <input
                        type="text"
                        value={v.name}
                        onChange={(e) => updateVariant(i, "name", e.target.value)}
                        placeholder="Chico, Mediano..."
                        className={smallInputClass}
                      />
                      <div className="relative">
                        <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#a79f99] text-xs pointer-events-none">
                          $
                        </span>
                        <input
                          type="number"
                          value={v.price}
                          onChange={(e) => updateVariant(i, "price", e.target.value)}
                          placeholder="0"
                          min="0"
                          className={`${smallInputClass} pl-6`}
                        />
                      </div>
                      <input
                        type="number"
                        value={v.stock}
                        onChange={(e) => updateVariant(i, "stock", e.target.value)}
                        placeholder="0"
                        min="0"
                        className={smallInputClass}
                      />
                      <MiniImagePicker
                        currentUrl={v.image_url}
                        onUpload={(url) => updateVariantImage(i, url)}
                      />
                      <button
                        type="button"
                        onClick={() => removeVariant(i)}
                        className="p-1.5 text-[#a79f99] hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Option fields */}
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3 className="font-serif text-base text-[#0c1014]">Campos extra de selección</h3>
                <p className="font-sans text-xs text-[#a79f99] mt-0.5">
                  Atributos adicionales como olores, colores, dedicatorias, etc. Cada valor puede
                  sumar un precio extra y tener su propia foto.
                </p>
              </div>
              <button
                type="button"
                onClick={addOption}
                className="flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 border border-[#ebcda8] rounded-lg text-xs font-sans text-[#665e57] hover:border-[#ee9c60] hover:text-[#ee9c60] transition-colors"
              >
                <Plus size={12} />
                Agregar campo
              </button>
            </div>

            {visibleOptions.length === 0 ? (
              <p className="font-sans text-sm text-[#a79f99] italic text-center py-4 border border-dashed border-[#ebcda8]/50 rounded-lg">
                Sin campos extra — solo se muestran las variantes (si las hay).
              </p>
            ) : (
              <div className="space-y-4">
                {options.map((opt, optIndex) => {
                  if (opt._delete) return null;
                  const visibleValues = opt.values.filter((v) => !v._delete);
                  return (
                    <div
                      key={optIndex}
                      className="rounded-xl border border-[#ebcda8]/50 bg-[#faf8f5]/50 p-4 space-y-3"
                    >
                      <div className="flex items-center gap-2">
                        <input
                          type="text"
                          value={opt.name}
                          onChange={(e) => updateOptionName(optIndex, e.target.value)}
                          placeholder="Título del campo (ej. Olores)"
                          className={smallInputClass}
                        />
                        <button
                          type="button"
                          onClick={() => removeOption(optIndex)}
                          className="p-1.5 text-[#a79f99] hover:text-red-400 transition-colors flex-shrink-0"
                          aria-label="Eliminar campo"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-[140px_1fr] gap-3 items-center">
                        <div>
                          <label className="block font-sans text-[0.6rem] uppercase tracking-widest text-[#a79f99] mb-1">
                            Cant. a elegir
                          </label>
                          <input
                            type="number"
                            min={1}
                            value={opt.max_selections}
                            onChange={(e) =>
                              updateOptionMaxSelections(optIndex, e.target.value)
                            }
                            className={smallInputClass}
                          />
                        </div>
                        <label className="flex items-center gap-2 mt-5 sm:mt-5 cursor-pointer select-none">
                          <input
                            type="checkbox"
                            checked={opt.is_required}
                            onChange={(e) =>
                              updateOptionRequired(optIndex, e.target.checked)
                            }
                            className="w-4 h-4 accent-[#ee9c60]"
                          />
                          <span className="font-sans text-xs text-[#665e57]">
                            Obligatorio para comprar
                          </span>
                        </label>
                      </div>
                      <p className="font-sans text-[0.65rem] text-[#a79f99] leading-relaxed -mt-1">
                        Ej. en un jabón con fragancias: dejá 1 si solo se elige una, o más
                        si se pueden combinar varias. Desmarcá &laquo;obligatorio&raquo; si
                        el cliente puede comprar sin elegir nada.
                      </p>

                      <div className="space-y-2">
                        <div className="grid grid-cols-[1fr_110px_34px_32px] gap-2 px-1 pb-1 border-b border-[#ebcda8]/30">
                          <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                            Opción
                          </span>
                          <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                            Precio extra
                          </span>
                          <span className="font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99]">
                            Foto
                          </span>
                          <span />
                        </div>
                        {opt.values.map((val, valIndex) => {
                          if (val._delete) return null;
                          return (
                            <div
                              key={valIndex}
                              className="grid grid-cols-[1fr_110px_34px_32px] gap-2 items-center"
                            >
                              <input
                                type="text"
                                value={val.name}
                                onChange={(e) =>
                                  updateOptionValue(optIndex, valIndex, "name", e.target.value)
                                }
                                placeholder="Lavanda, Rosa, Vainilla..."
                                className={smallInputClass}
                              />
                              <div className="relative">
                                <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-[#a79f99] text-xs pointer-events-none">
                                  +$
                                </span>
                                <input
                                  type="number"
                                  value={val.extra_price}
                                  onChange={(e) =>
                                    updateOptionValue(
                                      optIndex,
                                      valIndex,
                                      "extra_price",
                                      e.target.value,
                                    )
                                  }
                                  placeholder="0"
                                  min="0"
                                  step="1"
                                  className={`${smallInputClass} pl-7`}
                                />
                              </div>
                              <MiniImagePicker
                                currentUrl={val.image_url}
                                onUpload={(url) => updateOptionValueImage(optIndex, valIndex, url)}
                              />
                              <button
                                type="button"
                                onClick={() => removeOptionValue(optIndex, valIndex)}
                                disabled={visibleValues.length <= 1}
                                className="p-1.5 text-[#a79f99] hover:text-red-400 disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                                aria-label="Eliminar opción"
                              >
                                <Trash2 size={13} />
                              </button>
                            </div>
                          );
                        })}
                        <button
                          type="button"
                          onClick={() => addOptionValue(optIndex)}
                          className="mt-1 inline-flex items-center gap-1.5 text-xs font-sans text-[#ee9c60] hover:text-[#e08a4a] transition-colors"
                        >
                          <Plus size={12} />
                          Agregar opción
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        {/* Sidebar — image */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6 space-y-4 sticky top-8">
            <h3 className="font-serif text-base text-[#0c1014]">Imagen del producto</h3>
            <ImageDropZone currentImageUrl={product?.image_url} name="image" />
            <p className="font-sans text-xs text-[#a79f99] leading-relaxed">
              Recomendado: 800×800px, fondo claro o neutro. JPG o WEBP para mejor rendimiento.
            </p>
          </div>
        </div>
      </div>

      {/* Form footer */}
      <div className="mt-8 flex items-center justify-between">
        <a
          href={cancelHref ?? "/admin/productos"}
          className="font-sans text-sm text-[#a79f99] hover:text-[#665e57] transition-colors"
        >
          ← Cancelar
        </a>
        <button
          type="submit"
          disabled={pending}
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-8 py-3 rounded-xl transition-colors disabled:opacity-60 shadow-sm"
        >
          {pending ? "Guardando..." : isEdit ? "Guardar cambios" : "Crear producto"}
        </button>
      </div>
    </form>
  );
}
