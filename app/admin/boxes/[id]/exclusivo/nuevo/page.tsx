import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import ProductForm from "@/components/admin/ProductForm";

export const metadata = { title: "Nuevo producto exclusivo — Admin" };

export default async function NuevoExclusivoPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();

  const [{ data: box }, { data: categories }] = await Promise.all([
    supabase.from("box_templates").select("id, name").eq("id", id).single(),
    supabase.from("categories").select("id, slug, name").order("display_order"),
  ]);

  if (!box) notFound();

  return (
    <div>
      <Link
        href={`/admin/boxes/${id}`}
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver al box &ldquo;{box.name}&rdquo;
      </Link>

      <div className="mb-8">
        <h1 className="font-serif text-3xl text-[#0c1014]">
          Nuevo producto exclusivo
        </h1>
        <p className="font-sans text-sm text-[#a79f99] mt-1">
          Este producto solo aparecerá en el box{" "}
          <span className="text-[#ee9c60] font-medium">{box.name}</span> y no
          estará visible en la tienda general.
        </p>
      </div>

      <ProductForm
        categories={categories ?? []}
        boxExclusiveId={id}
        cancelHref={`/admin/boxes/${id}`}
      />
    </div>
  );
}
