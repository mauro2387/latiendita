"use client";

import { useTransition, useState, useRef } from "react";
import { createBlogPost, updateBlogPost } from "@/lib/actions/blog";
import type { BlogPost } from "@/lib/actions/blog";
import BlockEditor, { type EditorBlock } from "./BlockEditor";

interface BlogPostFormProps {
  post?: BlogPost;
}

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass =
  "block font-sans text-xs uppercase tracking-widest text-[#a79f99] mb-2";
const textareaClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-3 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8] resize-y";

export default function BlogPostForm({ post }: BlogPostFormProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [uploadingCover, setUploadingCover] = useState(false);
  const [coverPreview, setCoverPreview] = useState<string>(post?.cover_url ?? "");
  const [blocks, setBlocks] = useState<EditorBlock[]>(
    (post?.blocks ?? []).map((b, i) => ({
      id: b.id ?? String(i),
      type: b.type,
      data: b.data,
    }))
  );
  const [formValues, setFormValues] = useState({
    title: post?.title ?? "",
    slug: post?.slug ?? "",
    excerpt: post?.excerpt ?? "",
    author: post?.author ?? "La Tiendita",
    tags: (post?.tags ?? []).join(", "),
    cover_alt: post?.cover_alt ?? "",
    cover_url: post?.cover_url ?? "",
    read_time: String(post?.read_time ?? 5),
    seo_title: post?.seo_title ?? "",
    seo_description: post?.seo_description ?? "",
    is_published: post?.is_published ?? false,
    status: post?.is_published ? "PUBLISHED" : "DRAFT",
  });
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = !!post;

  function slugify(value: string) {
    return value
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");
  }

  function set(key: keyof typeof formValues, value: string | boolean) {
    setFormValues((prev) => ({ ...prev, [key]: value }));
  }

  async function handleCoverUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingCover(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/admin/upload-blog-image", { method: "POST", body: fd });
      const json = await res.json();
      if (json.success && json.url) {
        setCoverPreview(json.url);
        set("cover_url", json.url);
      }
    } catch { /* silent */ }
    finally { setUploadingCover(false); }
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);

    const data = new FormData();
    // All scalar fields
    data.set("title", formValues.title);
    data.set("slug", formValues.slug);
    data.set("excerpt", formValues.excerpt);
    data.set("author", formValues.author);
    data.set("tags", formValues.tags);
    data.set("cover_url", formValues.cover_url);
    data.set("cover_alt", formValues.cover_alt);
    data.set("read_time", formValues.read_time);
    data.set("seo_title", formValues.seo_title);
    data.set("seo_description", formValues.seo_description);
    if (formValues.is_published) data.set("is_published", "on");
    // Blocks as JSON
    data.set("blocks", JSON.stringify(blocks));

    startTransition(async () => {
      try {
        if (isEdit) {
          await updateBlogPost(post.id, data);
        } else {
          await createBlogPost(data);
        }
      } catch (err: unknown) {
        if (err instanceof Error && err.message !== "NEXT_REDIRECT") {
          setError(err.message);
        }
      }
    });
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl px-4 py-3 font-sans text-sm">
          {error}
        </div>
      )}

      {/* ── Sección: Meta ── */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-6 space-y-5">
        <h2 className="font-serif text-base text-[#0c1014] mb-1">Información del artículo</h2>

        {/* Title & Slug */}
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
              placeholder="Rituales con velas de soja"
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
              placeholder="rituales-velas-soja"
            />
            <p className="mt-1 font-sans text-xs text-[#a79f99]">URL del post — solo letras, números y guiones.</p>
          </div>
        </div>

        {/* Author & Read time */}
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className={labelClass}>Autor</label>
            <input
              type="text"
              value={formValues.author}
              onChange={(e) => set("author", e.target.value)}
              className={inputClass}
              placeholder="La Tiendita"
            />
          </div>
          <div>
            <label className={labelClass}>Tiempo de lectura (min)</label>
            <input
              type="number"
              min={1}
              value={formValues.read_time}
              onChange={(e) => set("read_time", e.target.value)}
              className={inputClass}
              placeholder="5"
            />
          </div>
        </div>

        {/* Tags */}
        <div>
          <label className={labelClass}>Tags</label>
          <input
            type="text"
            value={formValues.tags}
            onChange={(e) => set("tags", e.target.value)}
            className={inputClass}
            placeholder="aromaterapia, velas, rituales"
          />
          <p className="mt-1 font-sans text-xs text-[#a79f99]">Separados por coma.</p>
        </div>

        {/* Excerpt */}
        <div>
          <label className={labelClass}>Resumen / Bajada</label>
          <textarea
            rows={3}
            value={formValues.excerpt}
            onChange={(e) => set("excerpt", e.target.value)}
            className={textareaClass}
            placeholder="Bajada breve del artículo — aparece en la lista del blog y en redes sociales."
          />
        </div>
      </div>

      {/* ── Sección: Portada ── */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-6 space-y-4">
        <h2 className="font-serif text-base text-[#0c1014] mb-1">Imagen de portada</h2>

        <div className="flex gap-3 items-center">
          <input
            type="url"
            value={formValues.cover_url}
            onChange={(e) => { set("cover_url", e.target.value); setCoverPreview(e.target.value); }}
            className={`${inputClass} flex-1`}
            placeholder="https://… (URL de la imagen)"
          />
          <label className="cursor-pointer shrink-0">
            <input type="file" accept="image/*" onChange={handleCoverUpload} className="hidden" disabled={uploadingCover} />
            <span className="inline-flex items-center px-4 py-3 bg-[#fceee5] border border-[#ebcda8] rounded-lg font-sans text-sm text-[#ee9c60] hover:bg-[#ebcda8]/40 transition-colors whitespace-nowrap">
              {uploadingCover ? "Subiendo…" : "↑ Subir"}
            </span>
          </label>
        </div>

        {coverPreview && (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverPreview} alt="Preview" className="max-h-44 rounded-xl border border-[#ebcda8]/50 object-cover" />
        )}

        <div>
          <label className={labelClass}>Alt de la portada</label>
          <input
            type="text"
            value={formValues.cover_alt}
            onChange={(e) => set("cover_alt", e.target.value)}
            className={inputClass}
            placeholder="Descripción de la imagen para accesibilidad y SEO"
          />
        </div>
      </div>

      {/* ── Sección: Contenido (Bloques) ── */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm p-6">
        <h2 className="font-serif text-base text-[#0c1014] mb-5">Contenido</h2>
        <BlockEditor blocks={blocks} onChange={setBlocks} />
      </div>

      {/* ── Sección: SEO avanzado ── */}
      <details className="bg-white rounded-2xl border border-[#ebcda8]/40 shadow-sm">
        <summary className="px-6 py-4 cursor-pointer font-sans text-sm text-[#665e57] hover:text-[#0c1014] transition-colors select-none">
          SEO avanzado ▸
        </summary>
        <div className="px-6 pb-6 space-y-4 border-t border-[#ebcda8]/30 pt-4">
          <div>
            <label className={labelClass}>SEO Title</label>
            <input
              type="text"
              value={formValues.seo_title}
              onChange={(e) => set("seo_title", e.target.value)}
              className={inputClass}
              placeholder="Título personalizado para buscadores (opcional)"
            />
          </div>
          <div>
            <label className={labelClass}>SEO Description</label>
            <textarea
              rows={2}
              value={formValues.seo_description}
              onChange={(e) => set("seo_description", e.target.value)}
              className={textareaClass}
              placeholder="Descripción para buscadores (opcional)"
            />
          </div>
        </div>
      </details>

      {/* ── Publicación & acciones ── */}
      <div className="flex items-center justify-between gap-4 flex-wrap">
        {/* Status selector */}
        <select
          value={formValues.is_published ? "PUBLISHED" : "DRAFT"}
          onChange={(e) => set("is_published", e.target.value === "PUBLISHED")}
          className="bg-white border border-[#ebcda8] rounded-xl px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all"
        >
          <option value="DRAFT">Guardar como borrador</option>
          <option value="PUBLISHED">Publicar</option>
        </select>

        <div className="flex items-center gap-3">
          <a href="/admin/blog" className="font-sans text-sm text-[#a79f99] hover:text-[#665e57] transition-colors">
            Cancelar
          </a>
          <button
            type="submit"
            disabled={pending}
            className="bg-[#ee9c60] hover:bg-[#e08a4a] disabled:opacity-60 text-white font-sans text-sm px-6 py-3 rounded-xl transition-colors shadow-sm"
          >
            {pending ? "Guardando…" : isEdit ? "Guardar cambios" : "Crear post"}
          </button>
        </div>
      </div>
    </form>
  );
}
