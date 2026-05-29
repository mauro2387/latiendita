import InspiracionForm from "@/components/admin/InspiracionForm";

export const metadata = { title: "Nueva Inspiración — Admin" };

export default function NuevaInspiracionPage() {
  return (
    <div className="max-w-[800px] mx-auto px-6 md:px-10 py-10">
      <div className="mb-8">
        <a href="/admin/inspiraciones" className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors">
          ← Volver
        </a>
        <h1 className="font-serif text-2xl text-[#0c1014] mt-3">Nueva inspiración</h1>
      </div>
      <InspiracionForm />
    </div>
  );
}
