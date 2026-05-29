import Link from "next/link";
import { getAllInspiracionesAdmin, toggleInspiracionPublished, deleteInspiracion } from "@/lib/actions/inspiraciones";
import ConfirmDeleteForm from "@/components/admin/ConfirmDeleteForm";

export const metadata = { title: "Inspiraciones — Admin" };

async function toggleAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  const current = formData.get("current") === "true";
  await toggleInspiracionPublished(id, current);
}

async function deleteAction(formData: FormData) {
  "use server";
  const id = formData.get("id") as string;
  await deleteInspiracion(id);
}

export default async function AdminInspiracionesPage() {
  const items = await getAllInspiracionesAdmin();

  return (
    <div className="max-w-[1200px] mx-auto px-6 md:px-10 py-10">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="font-serif text-2xl text-[#0c1014]">Inspiraciones</h1>
          <p className="font-sans text-sm text-[#a79f99] mt-1">
            {items.length} {items.length === 1 ? "imagen" : "imágenes"}
          </p>
        </div>
        <Link
          href="/admin/inspiraciones/nuevo"
          className="bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors shadow-sm"
        >
          + Nueva inspiración
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="bg-white rounded-2xl border border-[#ebcda8]/40 p-16 text-center">
          <p className="font-serif text-lg text-[#0c1014] mb-2">Todavía no hay inspiraciones</p>
          <p className="font-sans text-sm text-[#a79f99] mb-6">
            Subí imágenes de tus productos para mostrar como fuente de inspiración.
          </p>
          <Link
            href="/admin/inspiraciones/nuevo"
            className="inline-block bg-[#ee9c60] hover:bg-[#e08a4a] text-white font-sans text-sm px-5 py-2.5 rounded-xl transition-colors"
          >
            Subir primera imagen
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div key={item.id} className="group bg-white rounded-2xl border border-[#ebcda8]/40 overflow-hidden shadow-sm hover:shadow-md transition-all">
              {/* Image */}
              <div className="relative aspect-square overflow-hidden bg-[#faf8f5]">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={item.image_url}
                  alt={item.image_alt ?? item.title}
                  className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                />
                {/* Status badge */}
                <span className={`absolute top-2 left-2 font-sans text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full ${
                  item.is_published
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-200"
                    : "bg-[#faf8f5] text-[#a79f99] border border-[#ebcda8]/50"
                }`}>
                  {item.is_published ? "Publicado" : "Borrador"}
                </span>
                {/* Category */}
                {item.category && (
                  <span className="absolute top-2 right-2 font-sans text-[10px] uppercase tracking-widest px-2 py-0.5 rounded-full bg-white/80 backdrop-blur-sm text-[#665e57] border border-[#ebcda8]/50">
                    {item.category}
                  </span>
                )}
              </div>

              {/* Info */}
              <div className="p-3">
                <p className="font-sans text-sm text-[#0c1014] font-medium truncate">{item.title}</p>
                <p className="font-sans text-xs text-[#a79f99] mt-0.5">Orden: {item.display_order}</p>

                {/* Actions */}
                <div className="flex items-center gap-2 mt-3">
                  <Link
                    href={`/admin/inspiraciones/${item.id}`}
                    className="flex-1 text-center py-1.5 rounded-lg border border-[#ebcda8] font-sans text-xs text-[#665e57] hover:bg-[#faf8f5] transition-colors"
                  >
                    Editar
                  </Link>

                  <form action={toggleAction}>
                    <input type="hidden" name="id" value={item.id} />
                    <input type="hidden" name="current" value={String(item.is_published)} />
                    <button
                      type="submit"
                      className="py-1.5 px-3 rounded-lg border border-[#ebcda8] font-sans text-xs text-[#665e57] hover:bg-[#faf8f5] transition-colors whitespace-nowrap"
                    >
                      {item.is_published ? "Ocultar" : "Publicar"}
                    </button>
                  </form>

                  <ConfirmDeleteForm
                    action={deleteAction}
                    confirmMessage={`¿Eliminar "${item.title}"?`}
                    hiddenFields={{ id: item.id }}
                    buttonClassName="py-1.5 px-2 rounded-lg font-sans text-xs text-red-400 hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
                  >
                    ✕
                  </ConfirmDeleteForm>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
