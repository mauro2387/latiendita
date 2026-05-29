import { createAdminClient } from "@/lib/supabase/admin";
import AdminDashboard from "@/components/admin/AdminDashboard";

export const metadata = { title: "Dashboard — Admin" };

export default async function AdminPage() {
  const supabase = createAdminClient();
  const now = new Date();
  const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();

  const [
    { count: totalProducts },
    { count: totalOrders },
    { count: pendingOrders },
    { data: allOrders },
    { data: monthOrders },
    { data: recentOrders },
  ] = await Promise.all([
    supabase.from("products").select("*", { count: "exact", head: true }).eq("is_active", true),
    supabase.from("orders").select("*", { count: "exact", head: true }),
    supabase.from("orders").select("*", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("orders").select("total, status"),
    supabase.from("orders").select("total").eq("status", "paid").gte("created_at", startOfMonth),
    supabase
      .from("orders")
      .select("id, status, total, created_at, customer_email, delivery_type")
      .order("created_at", { ascending: false })
      .limit(8),
  ]);

  const totalRevenue =
    allOrders?.filter((o) => o.status === "paid").reduce((s, o) => s + Number(o.total), 0) ?? 0;
  const monthRevenue = monthOrders?.reduce((s, o) => s + Number(o.total), 0) ?? 0;

  const ordersByStatus: Record<string, number> = {};
  allOrders?.forEach((o) => {
    ordersByStatus[o.status] = (ordersByStatus[o.status] ?? 0) + 1;
  });

  return (
    <AdminDashboard
      initialData={{
        totalProducts: totalProducts ?? 0,
        totalOrders: totalOrders ?? 0,
        pendingOrders: pendingOrders ?? 0,
        totalRevenue,
        monthRevenue,
        recentOrders: (recentOrders ?? []) as any,
        ordersByStatus,
      }}
    />
  );
}
