"use client";

import { useState, useTransition } from "react";
import { Plus, Trash2, Pencil, X, Check } from "lucide-react";
import {
  createCategory,
  updateCategory,
  deleteCategory,
} from "@/lib/actions/categories";

interface Category {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  productCount: number;
}

interface CategoriesManagerProps {
  categories: Category[];
}

const inputClass =
  "w-full bg-white border border-[#ebcda8] rounded-lg px-4 py-2.5 font-sans text-sm text-[#0c1014] focus:outline-none focus:border-[#ee9c60] focus:ring-2 focus:ring-[#ee9c60]/10 transition-all placeholder:text-[#c4bdb8]";
const labelClass =
  "block font-sans text-[0.65rem] uppercase tracking-widest text-[#a79f99] mb-1.5";

export default function CategoriesManager({ categories }: CategoriesManagerProps) {
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);

  const handleCreate = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const form = e.currentTarget;
    const fd = new FormData(form);
    startTransition(async () => {
      const result = await createCategory(fd);
      if (result && "error" in result && result.error) {
        setError(result.error);
        return;
      }
      form.reset();
    });
  };

  const handleUpdate = (id: string) => (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const fd = new FormData(e.currentTarget);
    startTransition(async () => {
      const result = await updateCategory(id, fd);
      if (result && "error" in result && result.error) {
        setError(result.error);
        return;
      }
      setEditingId(null);
    });
  };

  const handleDelete = (id: string, productCount: number) => {
    if (productCount > 0) {
      const ok = confirm(
        `Esta categoría tiene ${productCount} producto(s) asignado(s). Si la eliminás, esos productos quedarán sin categoría. ¿Continuar?`,
      );
      if (!ok) return;
    } else {
      if (!confirm("¿Eliminar esta categoría? Esta acción no se puede deshacer.")) return;
    }
    setError(null);
    startTransition(async () => {
      const result = await deleteCategory(id);
      if (result && "error" in result && result.error) {
        setError(result.error);
      }
    });
  };

  return (
    <div className="space-y-6">
      {error && (
        <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3 font-sans">
          {error}
        </div>
      )}

      {/* Crear */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
        <h2 className="font-serif text-lg text-[#0c1014] mb-1">Nueva categoría</h2>
        <p className="font-sans text-xs text-[#a79f99] mb-5">
          El slug se genera automáticamente desde el nombre si lo dejás vacío.
        </p>
        <form onSubmit={handleCreate} className="grid sm:grid-cols-[1fr_1fr_auto] gap-3 items-end">
          <div>
            <label className={labelClass}>Nombre *</label>
            <input
              type="text"
              name="name"
              required
              placeholder="Velas, Sahúmos, Cosmética..."
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>Slug (opcional)</label>
            <input
              type="text"
              name="slug"
              placeholder="velas"
              className={inputClass}
            />
          </div>
          <button
            type="submit"
            disabled={pending}
            className="bg-[#ee9c60] hover:bg-[#e08a4a] disabled:opacity-60 text-white font-sans text-xs px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
          >
            <Plus size={14} />
            {pending ? "Guardando..." : "Agregar"}
          </button>
        </form>
      </div>

      {/* Listado */}
      <div className="bg-white rounded-2xl border border-[#ebcda8]/50 shadow-sm p-6">
        <h2 className="font-serif text-lg text-[#0c1014] mb-5">
          Categorías existentes
          <span className="font-sans text-sm text-[#a79f99] ml-2">({categories.length})</span>
        </h2>

        {categories.length === 0 ? (
          <p className="font-sans text-sm text-[#a79f99] italic text-center py-8 border border-dashed border-[#ebcda8]/50 rounded-lg">
            Todavía no hay categorías. Creá la primera arriba.
          </p>
        ) : (
          <div className="space-y-2">
            {categories.map((c) => {
              const isEditing = editingId === c.id;
              return (
                <div
                  key={c.id}
                  className="border border-[#ebcda8]/40 rounded-xl p-3 hover:border-[#ebcda8] transition-colors"
                >
                  {isEditing ? (
                    <form onSubmit={handleUpdate(c.id)} className="grid sm:grid-cols-[1fr_1fr_auto_auto] gap-2 items-center">
                      <input
                        name="name"
                        defaultValue={c.name}
                        required
                        className={inputClass}
                        placeholder="Nombre"
                      />
                      <input
                        name="slug"
                        defaultValue={c.slug}
                        className={inputClass}
                        placeholder="slug"
                      />
                      <button
                        type="submit"
                        disabled={pending}
                        className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white p-2.5 rounded-lg transition-colors disabled:opacity-60"
                        aria-label="Guardar"
                      >
                        <Check size={14} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setEditingId(null)}
                        className="bg-[#faf8f5] hover:bg-[#ebcda8]/40 text-[#665e57] p-2.5 rounded-lg transition-colors"
                        aria-label="Cancelar"
                      >
                        <X size={14} />
                      </button>
                    </form>
                  ) : (
                    <div className="flex items-center gap-3">
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-sm text-[#0c1014] font-medium truncate">
                          {c.name}
                        </p>
                        <p className="font-sans text-xs text-[#a79f99] truncate">
                          /{c.slug} · {c.productCount} producto{c.productCount === 1 ? "" : "s"}
                        </p>
                      </div>
                      <button
                        onClick={() => setEditingId(c.id)}
                        className="p-2 text-[#a79f99] hover:text-[#ee9c60] transition-colors"
                        aria-label="Editar"
                      >
                        <Pencil size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(c.id, c.productCount)}
                        disabled={pending}
                        className="p-2 text-[#a79f99] hover:text-red-400 transition-colors disabled:opacity-40"
                        aria-label="Eliminar"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
