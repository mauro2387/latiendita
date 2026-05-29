import Link from "next/link";
import BoxForm from "@/components/admin/BoxForm";
import { createAdminClient } from "@/lib/supabase/admin";

export const metadata = { title: "Nuevo box — Admin" };

export default async function NuevoBoxPage() {
  const supabase = createAdminClient();
  const { data: products } = await supabase
    .from("products")
    .select("id, name, image_url, price, is_active, excluded_from_box, categories (name)")
    .order("name", { ascending: true });

  const mappedProducts = (products ?? []).map((p) => ({
    ...p,
    categories: p.categories as unknown as { name: string } | null,
  }));

  return (
    <div>
      <Link
        href="/admin/boxes"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver a boxes
      </Link>
      <h1 className="font-serif text-3xl text-[#0c1014] mb-8">Nuevo box</h1>
      <BoxForm products={mappedProducts} />
    </div>
  );
}
