import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Admin — La Tiendita" };

const NAV_LINKS = [
  { href: "/admin", label: "Dashboard", icon: "◈" },
  { href: "/admin/productos", label: "Productos", icon: "◇" },
  { href: "/admin/categorias", label: "Categorías", icon: "◈" },
  { href: "/admin/pedidos", label: "Pedidos", icon: "◻" },
  { href: "/admin/leads", label: "Pedidos mayoristas", icon: "◆" },
  { href: "/admin/cupones", label: "Cupones", icon: "◈" },
  { href: "/admin/boxes", label: "Boxes", icon: "▣" },
  { href: "/admin/blog", label: "Blog", icon: "✦" },
  { href: "/admin/inspiraciones", label: "Inspiraciones", icon: "◈" },
  { href: "/admin/configuracion", label: "Configuración", icon: "◎" },
];

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .single();

  if (profile?.role !== "admin") redirect("/");

  return (
    <div className="min-h-screen bg-[#faf8f5] flex">
      {/* Sidebar */}
      <aside className="w-64 bg-white flex flex-col fixed inset-y-0 left-0 border-r border-[#ebcda8]/50 shadow-sm">
        {/* Logo */}
        <div className="p-6 border-b border-[#ebcda8]/40">
          <Link href="/" className="font-serif text-xl text-[#0c1014] hover:text-[#ee9c60] transition-colors block">
            La Tiendita
          </Link>
          <p className="font-sans text-xs text-[#a79f99] mt-1 truncate">
            {profile?.full_name ?? user.email}
          </p>
          <span className="inline-block mt-2 font-sans text-[10px] uppercase tracking-widest bg-[#fceee5] text-[#ee9c60] px-2 py-0.5 rounded-full">
            Admin
          </span>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-4 space-y-0.5">
          {NAV_LINKS.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="flex items-center gap-3 px-4 py-2.5 rounded-lg font-sans text-sm text-[#665e57] hover:text-[#0c1014] hover:bg-[#faf8f5] transition-colors"
            >
              <span className="text-[#ee9c60] text-base">{l.icon}</span>
              {l.label}
            </Link>
          ))}
        </nav>

        {/* Footer */}
        <div className="p-4 border-t border-[#ebcda8]/40">
          <Link
            href="/"
            className="flex items-center gap-2 font-sans text-xs text-[#a79f99] hover:text-[#665e57] transition-colors"
          >
            <span>←</span> Volver a la tienda
          </Link>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 ml-64 p-8 min-h-screen">
        {children}
      </main>
    </div>
  );
}
