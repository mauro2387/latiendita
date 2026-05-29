"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import CartButton from "./cart/CartButton";
import CartDrawer from "./cart/CartDrawer";

const links = [
  { href: "/", label: "Inicio" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/mayoristas", label: "Mayoristas" },
  { href: "/inspiraciones", label: "Inspiraciones" },
  { href: "/blog", label: "Blog" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const [cartOpen, setCartOpen] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 30);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth.getUser().then(({ data }) => setIsLoggedIn(!!data.user));
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setIsLoggedIn(!!session?.user);
    });
    return () => subscription.unsubscribe();
  }, []);

  return (
    <>
      <nav
        className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 ${
          scrolled ? "bg-[#fffdfb]/95 backdrop-blur-sm shadow-[0_1px_0_rgba(167,159,153,0.2)]" : "bg-transparent"
        }`}
      >
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 flex items-center justify-between h-16 md:h-20">
          {/* Logo */}
          <Link
            href="/"
            className="font-serif text-xl md:text-2xl tracking-wide text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
          >
            La Tiendita
          </Link>

          {/* Desktop nav */}
          <div className="hidden md:flex items-center gap-8">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className={`text-[0.75rem] font-sans font-medium uppercase tracking-[0.12em] transition-colors duration-300 relative group ${
                  pathname === l.href ? "text-[#0c1014]" : "text-[#665e57] hover:text-[#0c1014]"
                }`}
              >
                {l.label}
                <span
                  className={`absolute -bottom-0.5 left-0 h-px bg-[#ee9c60] transition-all duration-300 ${
                    pathname === l.href ? "w-full" : "w-0 group-hover:w-full"
                  }`}
                />
              </Link>
            ))}
          </div>

          {/* Desktop right actions */}
          <div className="hidden md:flex items-center gap-4">
            <a
              href="https://wa.me/598000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-[0.75rem] font-sans font-medium uppercase tracking-[0.1em] text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="opacity-70">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                <path d="M12.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413A11.815 11.815 0 0012.05 0z" />
              </svg>
              WhatsApp
            </a>

            <Link
              href={isLoggedIn ? "/cuenta" : "/login"}
              className="p-2 text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
              aria-label={isLoggedIn ? "Mi cuenta" : "Iniciar sesión"}
            >
              <User size={18} />
            </Link>

            <CartButton onClick={() => setCartOpen(true)} />
          </div>

          {/* Mobile right */}
          <div className="md:hidden flex items-center gap-2">
            <CartButton onClick={() => setCartOpen(true)} />
            <button
              className="p-2 text-[#0c1014]"
              aria-label="Menú"
              onClick={() => setOpen(!open)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>
      </nav>

      {/* Mobile menu */}
      <div
        className={`md:hidden fixed inset-0 top-16 bg-[#fffdfb]/98 backdrop-blur-lg z-40 transition-all duration-500 ${
          open ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"
        }`}
      >
        <div className="flex flex-col items-center justify-center gap-8 pt-20">
          {links.map((l, i) => (
            <Link
              key={l.href}
              href={l.href}
              className="font-serif text-3xl text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
              style={{ transitionDelay: open ? `${i * 60}ms` : "0ms" }}
            >
              {l.label}
            </Link>
          ))}
          <Link
            href={isLoggedIn ? "/cuenta" : "/login"}
            className="font-serif text-3xl text-[#0c1014] hover:text-[#ee9c60] transition-colors duration-300"
          >
            {isLoggedIn ? "Mi cuenta" : "Iniciar sesión"}
          </Link>
          <a
            href="https://wa.me/598000000000"
            target="_blank"
            rel="noopener noreferrer"
            className="mt-4 btn-secondary"
          >
            <span>Escribinos por WhatsApp</span>
          </a>
        </div>
      </div>

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
    </>
  );
}
