"use client";

import { useTransition, useState } from "react";
import { createInspiracion, updateInspiracion } from "@/lib/actions/inspiraciones";
import type { Inspiracion } from "@/lib/actions/inspiraciones";

interface Props {
  inspiracion?: Inspiracion;
}

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass =
  "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";

export default function InspiracionForm({ inspiracion }: Props) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState(inspiracion?.image_url ?? "");
  const [formValues, setFormValues] = useState({
    title: inspiracion?.title ?? "",
    slug: inspiracion?.slug ?? "",
    description: inspiracion?.description ?? "",
    image_url: inspiracion?.image_url ?? "",
    image_alt: inspiracion?.image_alt ?? "",
    category: inspiracion?.category ?? "",
    tags: (inspiracion?.tags ?? []).join(", "),
    display_order: String(inspiracion?.display_order ?? 0),
    is_published: inspiracion?.is_published ?? false,
  });
  const isEdit = !!inspiracion;

  function slugify(v: string) {
    return v.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "").trim().replace(/\s+/g, "-");
  }

  function set(k: keyof typeof formValues, v: string | boolean) {
    setFormValues((p) => ({ ...p, [k]: v }));
  }

  async function handleImageUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload-inspiration-image", { method: "POST", body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        setImagePreview(json.url);
        set("image_url", json.url);
      } else {
        setError(json.error ?? "Error al subir la imagen");
      }
    } catch {
      setError("Error al subir la imagen");
    } finally {
      setUploading(false);
    }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!formValues.image_url) {
      setError("Se requiere una imagen");
      return;
    }
    setError(null);
    const data = new FormData();
    data.set("title", formValues.title);
    data.set("slug", formValues.slug);
    data.set("description", formValues.description);
    data.set("image_url", formValues.image_url);
    data.set("image_alt", formValues.image_alt);
    data.set("category", formValues.category);
    data.set("tags", formValues.tags);
    data.set("display_order", formValues.display_order);
    if (formValues.is_published) data.set("is_published", "on");

    startTransition(async () => {
      try {
        if (isEdit) {
          await updateInspiracion(inspiracion.id, data);
        } else {
          await createInspiracion(data);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          setError(err.message);
        }
      }
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 font-sans text-sm">
          {error}
        </div>
      )}

      {/* Imagen */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-6 space-y-4">
        <h2 className="font-serif text-base text-[#0c1014]">Imagen *</h2>

        {imagePreview ? (
          <div className="relative group">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={imagePreview}
              alt="Preview"
              className="w-full max-h-80 object-contain rounded-xl border border-[#ebcda8]/50 bg-[#faf8f5]"
            />
            <button
              type="button"
              onClick={() => { setImagePreview(""); set("image_url", ""); }}
              className="absolute top-3 right-3 bg-white/80 backdrop-blur-sm border border-[#ebcda8] rounded-lg px-3 py-1.5 font-sans text-xs text-[#665e57] hover:text-red-500 transition-colors opacity-0 group-hover:opacity-100"
            >
              Cambiar
            </button>
          </div>
        ) : (
          <label className="flex flex-col items-center justify-center gap-4 border-2 border-dashed border-[#ebcda8] rounded-2xl p-12 cursor-pointer hover:border-[#ee9c60] hover:bg-[#fceee5]/30 transition-all">
            <input
              type="file"
              accept="image/*"
              onChange={handleImageUpload}
              className="hidden"
              disabled={uploading}
            />
            <div className="w-14 h-14 rounded-full bg-[#fceee5] flex items-center justify-center">
              <svg className="w-6 h-6 text-[#ee9c60]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div className="text-center">
              <p className="font-sans text-sm text-[#665e57]">
                {uploading ? "Subiendo…" : "Hacé clic para subir una imagen"}
              </p>
              <p className="font-sans text-xs text-[#a79f99] mt-1">JPG, PNG, WebP — máx. 20MB</p>
            </div>
          </label>
        )}

        {/* URL manual como fallback */}
        <div>
          <label className={labelClass}>O pegá una URL de imagen</label>
          <input
            type="url"
            value={formValues.image_url}
            onChange={(e) => { set("image_url", e.target.value); setImagePreview(e.target.value); }}
            className={inputClass}
            placeholder="https://…"
          />
        </div>

        <div>
          <label className={labelClass}>Texto alternativo (alt)</label>
          <input
            type="text"
            value={formValues.image_alt}
            onChange={(e) => set("image_alt", e.target.value)}
            className={inputClass}
            placeholder="Descripción breve de la imagen para accesibilidad"
          />
        </div>
      </div>

      {/* Info */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-6 space-y-4">
        <h2 className="font-serif text-base text-[#0c1014]">Información</h2>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Título *</label>
            <input
              type="text"
              required
              value={formValues.title}
              onChange={(e) => {
                set("title", e.target.value);
                if (!isEdit) set("slug", slugify(e.target.value));
              }}
              className={inputClass}
              placeholder="Velas de soja con flores secas"
            />
          </div>
          <div>
            <label className={labelClass}>Slug *</label>
            <input
              type="text"
              required
              value={formValues.slug}
              onChange={(e) => set("slug", e.target.value)}
              className={inputClass}
              placeholder="velas-soja-flores-secas"
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>Descripción</label>
          <textarea
            rows={3}
            value={formValues.description}
            onChange={(e) => set("description", e.target.value)}
            className="w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8] resize-y"
            placeholder="Contá brevemente qué hace especial a esta inspiración y qué tipo de personalización ofrece."
          />
        </div>

        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Categoría</label>
            <input
              type="text"
              value={formValues.category}
              onChange={(e) => set("category", e.target.value)}
              className={inputClass}
              placeholder="velas, jabones, aromaterapia, sets…"
            />
          </div>
          <div>
            <label className={labelClass}>Tags</label>
            <input
              type="text"
              value={formValues.tags}
              onChange={(e) => set("tags", e.target.value)}
              className={inputClass}
              placeholder="lavanda, natural, regalo"
            />
            <p className="mt-1 font-sans text-xs text-[#a79f99]">Separados por coma.</p>
          </div>
        </div>

        <div className="w-32">
          <label className={labelClass}>Orden de visualización</label>
          <input
            type="number"
            min={0}
            value={formValues.display_order}
            onChange={(e) => set("display_order", e.target.value)}
            className={inputClass}
            placeholder="0"
          />
          <p className="mt-1 font-sans text-xs text-[#a79f99]">Menor = primero.</p>
        </div>
      </div>

      {/* Acciones */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        <select
          value={formValues.is_published ? "PUBLISHED" : "DRAFT"}
          onChange={(e) => set("is_published", e.target.value === "PUBLISHED")}
          className="bg-white border border-[#ebcda8] rounded-xl px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all"
        >
          <option value="DRAFT">Guardar como borrador</option>
          <option value="PUBLISHED">Publicar</option>
        </select>

        <div className="flex items-center gap-3">
          <a href="/admin/inspiraciones" className="font-sans text-sm text-[#a79f99] hover:text-[#665e57] transition-colors">
            Cancelar
          </a>
          <button
            type="submit"
            disabled={pending || uploading}
            className="bg-[#ee9c60] hover:bg-[#e08a4a] disabled:opacity-60 text-white font-sans text-sm px-6 py-3 rounded-xl transition-colors shadow-sm"
          >
            {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear inspiración"}
          </button>
        </div>
      </div>
    </form>
  );
}
