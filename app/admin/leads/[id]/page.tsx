import Link from "next/link";
import { notFound } from "next/navigation";
import { createAdminClient } from "@/lib/supabase/admin";
import LeadDetailClient from "@/components/admin/LeadDetailClient";

export const metadata = { title: "Pedido mayorista — Admin" };
export const dynamic = "force-dynamic";

export default async function LeadDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = createAdminClient();
  const { data: lead } = await supabase.from("leads").select("*").eq("id", id).single();

  if (!lead) notFound();

  return (
    <div>
      <Link
        href="/admin/leads"
        className="font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors mb-6 inline-flex items-center gap-1"
      >
        ← Volver a pedidos mayoristas
      </Link>
      <LeadDetailClient lead={lead} />
    </div>
  );
}
