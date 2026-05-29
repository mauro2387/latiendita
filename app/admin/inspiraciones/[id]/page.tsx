import { notFound } from "next/navigation";
import { getInspiracionByIdAdmin } from "@/lib/actions/inspiraciones";
import InspiracionForm from "@/components/admin/InspiracionForm";

export const metadata = { title: "Editar Inspiración — Admin" };

export default async function EditarInspiracionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const inspiracion = await getInspiracionByIdAdmin(id);
  if (!inspiracion) notFound();

  return (
    <div className="max-w-[800px] mx-auto px-6 md:px-10 py-10">
      <div className="mb-8">
        <a href="/admin/inspiraciones" className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors">
          ← Volver
        </a>
        <h1 className="font-serif text-2xl text-[#0c1014] mt-3">Editar inspiración</h1>
      </div>
      <InspiracionForm inspiracion={inspiracion} />
    </div>
  );
}
