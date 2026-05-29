import Link from "next/link";

const navLinks = [
  { href: "/", label: "Inicio" },
  { href: "/colecciones", label: "Colecciones" },
  { href: "/mayoristas", label: "Mayoristas / Eventos" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/contacto", label: "Contacto" },
];

const productLinks = [
  { href: "/colecciones?cat=velas-soja", label: "Velas de soja" },
  { href: "/colecciones?cat=velas-miel", label: "Velas de miel" },
  { href: "/colecciones?cat=sahumos", label: "Sahúmos" },
  { href: "/colecciones?cat=cosmetica", label: "Jabones" },
  { href: "/colecciones?cat=cosmetica", label: "Agua de rosas" },
  { href: "/colecciones?cat=cosmetica", label: "Bálsamos" },
];

export default function Footer() {
  return (
    <footer id="contacto" className="relative bg-[#0c1014] text-[#fceee5] pt-14 pb-8 overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-[#a79f99]/20 to-transparent" />

      <div className="max-w-[1400px] mx-auto px-6 md:px-10">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-12 md:gap-8 mb-16">
          {/* Brand */}
          <div className="md:col-span-4">
            <h3 className="font-serif text-3xl md:text-4xl text-[#fceee5] mb-4">La Tiendita</h3>
            <p className="font-sans text-sm text-[#a79f99] leading-relaxed max-w-xs mb-6">
              Velas artesanales, sahúmos y cosmética natural. Hechos a mano en Uruguay con intención y dedicación.
            </p>
            <div className="flex items-center gap-4">
              <a
                href="https://instagram.com/latiendita.uy"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-[#665e57]/30 flex items-center justify-center hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300"
                aria-label="Instagram"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="2" width="20" height="20" rx="5" />
                  <circle cx="12" cy="12" r="5" />
                  <circle cx="17.5" cy="6.5" r="1.5" />
                </svg>
              </a>
              <a
                href="https://wa.me/598000000000"
                target="_blank"
                rel="noopener noreferrer"
                className="w-9 h-9 rounded-full border border-[#665e57]/30 flex items-center justify-center hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300"
                aria-label="WhatsApp"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                </svg>
              </a>
              <a
                href="mailto:hola@latiendita.uy"
                className="w-9 h-9 rounded-full border border-[#665e57]/30 flex items-center justify-center hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300"
                aria-label="Email"
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <rect x="2" y="4" width="20" height="16" rx="2" />
                  <path d="M22 4l-10 8L2 4" />
                </svg>
              </a>
            </div>
          </div>

          {/* Nav */}
          <div className="md:col-span-2 md:col-start-6">
            <h4 className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#a79f99] mb-5">Explorar</h4>
            <ul className="space-y-3">
              {navLinks.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} className="font-sans text-sm text-[#fceee5]/70 hover:text-[#ee9c60] transition-colors duration-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Products */}
          <div className="md:col-span-2">
            <h4 className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#a79f99] mb-5">Productos</h4>
            <ul className="space-y-3">
              {productLinks.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="font-sans text-sm text-[#fceee5]/70 hover:text-[#ee9c60] transition-colors duration-300">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div className="md:col-span-3">
            <h4 className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#a79f99] mb-5">Contacto</h4>
            <ul className="space-y-3">
              <li>
                <a href="https://wa.me/598000000000" target="_blank" rel="noopener noreferrer" className="font-sans text-sm text-[#fceee5]/70 hover:text-[#ee9c60] transition-colors duration-300 flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" className="opacity-50 shrink-0">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                  </svg>
                  +598 00 000 0000
                </a>
              </li>
              <li>
                <a href="mailto:hola@latiendita.uy" className="font-sans text-sm text-[#fceee5]/70 hover:text-[#ee9c60] transition-colors duration-300 flex items-center gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-50 shrink-0">
                    <rect x="2" y="4" width="20" height="16" rx="2" />
                    <path d="M22 4l-10 8L2 4" />
                  </svg>
                  hola@latiendita.uy
                </a>
              </li>
              <li className="pt-2">
                <p className="font-sans text-sm text-[#fceee5]/70 flex items-start gap-2">
                  <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="opacity-50 shrink-0 mt-1">
                    <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
                    <circle cx="12" cy="10" r="3" />
                  </svg>
                  Montevideo, Uruguay
                </p>
              </li>
            </ul>
            <a
              href="https://wa.me/598000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 border border-[#665e57]/30 rounded-full text-[0.7rem] font-sans uppercase tracking-[0.1em] text-[#fceee5]/80 hover:border-[#ee9c60] hover:text-[#ee9c60] transition-all duration-300"
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
              </svg>
              Escribinos
            </a>
          </div>
        </div>

        <div className="pt-8 border-t border-[#665e57]/15 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="font-sans text-[0.65rem] text-[#a79f99]/60 tracking-wide">
            © 2026 La Tiendita. Todos los derechos reservados.
          </p>
          <p className="font-sans text-[0.65rem] text-[#a79f99]/40 tracking-wide">
            Hecho a mano · Con intención · Desde Uruguay
          </p>
        </div>
      </div>
    </footer>
  );
}
