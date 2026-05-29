import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/lib/supabase/server";
import { signOut } from "@/lib/actions/auth";

export const metadata = { title: "Mi cuenta — La Tiendita" };

export default async function CuentaPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, phone, role")
    .eq("id", user.id)
    .single();

  return (
    <main className="min-h-screen bg-[#fdf8f4] pt-28 pb-20">
      <div className="max-w-[700px] mx-auto px-6 md:px-10">
        <h1 className="font-serif text-4xl text-[#0c1014] mb-2">Mi cuenta</h1>
        <p className="font-sans text-sm text-[#a79f99] mb-12">
          Hola, {profile?.full_name ?? user.email}
        </p>

        <div className="grid gap-4">
          <div className="bg-white border border-[#ebcda8]/40 rounded-sm p-6">
            <h2 className="font-serif text-xl text-[#0c1014] mb-4">Información personal</h2>
            <dl className="space-y-2">
              <div className="flex gap-4">
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] w-24">Nombre</dt>
                <dd className="font-sans text-sm text-[#0c1014]">{profile?.full_name ?? "—"}</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] w-24">Email</dt>
                <dd className="font-sans text-sm text-[#0c1014]">{user.email}</dd>
              </div>
              <div className="flex gap-4">
                <dt className="font-sans text-xs uppercase tracking-widest text-[#a79f99] w-24">Teléfono</dt>
                <dd className="font-sans text-sm text-[#0c1014]">{profile?.phone ?? "—"}</dd>
              </div>
            </dl>
          </div>

          <Link
            href="/cuenta/pedidos"
            className="bg-white border border-[#ebcda8]/40 rounded-sm p-6 flex items-center justify-between group hover:border-[#a79f99] transition-colors"
          >
            <div>
              <h2 className="font-serif text-xl text-[#0c1014] mb-1">Mis pedidos</h2>
              <p className="font-sans text-xs text-[#a79f99]">Revisá el estado de tus compras</p>
            </div>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#a79f99] group-hover:translate-x-1 transition-transform">
              <path d="M5 12h14M12 5l7 7-7 7" />
            </svg>
          </Link>

          {profile?.role === "admin" && (
            <Link
              href="/admin"
              className="bg-[#0c1014] rounded-sm p-6 flex items-center justify-between group"
            >
              <div>
                <h2 className="font-serif text-xl text-white mb-1">Panel de administración</h2>
                <p className="font-sans text-xs text-[#a79f99]">Gestionar productos y pedidos</p>
              </div>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-[#a79f99] group-hover:translate-x-1 transition-transform">
                <path d="M5 12h14M12 5l7 7-7 7" />
              </svg>
            </Link>
          )}

          <form action={signOut}>
            <button
              type="submit"
              className="w-full btn-secondary text-center justify-center"
            >
              <span>Cerrar sesión</span>
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
