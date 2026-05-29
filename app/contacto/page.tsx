import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Contacto",
  description: "Escribinos por WhatsApp, por email o seguinos en Instagram. Estamos en Montevideo, Uruguay.",
};

const contactItems = [
  {
    label: "WhatsApp",
    value: "+598 00 000 000",
    href: "https://wa.me/598000000000?text=Hola!%20Quisiera%20consultar",
    sub: "Respondemos en el día",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
        <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
      </svg>
    ),
  },
  {
    label: "Email",
    value: "hola@latiendita.uy",
    href: "mailto:hola@latiendita.uy",
    sub: "Para consultas detalladas",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
        <polyline points="22,6 12,13 2,6" />
      </svg>
    ),
  },
  {
    label: "Instagram",
    value: "@latiendita.uy",
    href: "https://instagram.com/latiendita.uy",
    sub: "Seguinos para novedades",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
        <circle cx="12" cy="12" r="4" />
        <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
  },
  {
    label: "Ubicación",
    value: "Montevideo, Uruguay",
    href: null,
    sub: "Hacemos envíos a todo el país",
    icon: (
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" />
        <circle cx="12" cy="10" r="3" />
      </svg>
    ),
  },
];

const faqs = [
  { q: "¿Hacen envíos a todo el país?", a: "Sí, enviamos a todo Uruguay. El costo de envío varía según la zona y lo coordinamos por WhatsApp." },
  { q: "¿Cuánto tarda un pedido personalizado?", a: "Generalmente entre 3 y 5 días hábiles, dependiendo del volumen del armado." },
  { q: "¿Puedo encargar productos sin los que están en la tienda?", a: "¡Claro! Escribinos y lo conversamos. Trabajamos con muchos aromas e ingredientes." },
  { q: "¿Los productos son aptos para personas con alergias?", a: "Todos nuestros ingredientes son naturales, pero si tenés alergias específicas consultanos antes de comprar." },
];

export default function ContactoPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 bg-[#fdf8f4] overflow-hidden">
        <div className="absolute right-0 top-0 w-[500px] h-[500px] rounded-full bg-[#fceee5] blur-[120px] opacity-50 pointer-events-none" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">Contacto</span>
          </div>
          <h1 className="font-serif text-[2.8rem] md:text-[4rem] lg:text-[5.5rem] leading-[1.05] text-[#0c1014] mb-6 max-w-4xl">
            Hablemos
            <span className="italic font-light text-[#665e57]">, con calma</span>
          </h1>
          <p className="font-sans text-base md:text-lg text-[#665e57] leading-relaxed max-w-lg">
            Estamos para responder tus consultas, armar pedidos a medida o simplemente escuchar qué estás buscando.
          </p>
        </div>
      </section>

      {/* Contact grid */}
      <section className="py-20 md:py-32">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24">
            {/* Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {contactItems.map((item) => {
                const inner = (
                  <>
                    <div className="w-10 h-10 rounded-full bg-[#fceee5] flex items-center justify-center text-[#ee9c60] mb-5">
                      {item.icon}
                    </div>
                    <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#a79f99] block mb-2">
                      {item.label}
                    </span>
                    <span className="font-serif text-lg text-[#0c1014] block mb-1">{item.value}</span>
                    <span className="font-sans text-xs text-[#a79f99]">{item.sub}</span>
                  </>
                );
                return item.href ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target={item.href.startsWith("http") ? "_blank" : undefined}
                    rel={item.href.startsWith("http") ? "noopener noreferrer" : undefined}
                    className="block p-8 border border-[#ebcda8]/30 rounded-sm hover:border-[#ebcda8]/60 hover:bg-[#fdf8f4] transition-all duration-400 group"
                  >
                    {inner}
                  </a>
                ) : (
                  <div key={item.label} className="p-8 border border-[#ebcda8]/30 rounded-sm">
                    {inner}
                  </div>
                );
              })}
            </div>

            {/* Main CTA */}
            <div className="flex flex-col justify-center">
              <h2 className="font-serif text-[2rem] md:text-[2.8rem] text-[#0c1014] leading-[1.1] mb-6">
                La forma más rápida
                <span className="italic font-light text-[#665e57]"> es WhatsApp</span>
              </h2>
              <p className="font-sans text-base text-[#665e57] leading-relaxed mb-10">
                Respondemos todos los días. Podés consultarnos por precios, disponibilidad, personalizados, envíos o simplemente contarnos qué buscás y te ayudamos.
              </p>
              <a
                href="https://wa.me/598000000000?text=Hola!%20Quisiera%20consultar"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-primary w-fit"
              >
                <span className="flex items-center gap-2">
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413z" />
                  </svg>
                  Escribirnos por WhatsApp
                </span>
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="py-20 md:py-32 bg-[#fceee5]/40">
        <div className="max-w-[900px] mx-auto px-6 md:px-10">
          <div className="text-center mb-14">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-8 h-px bg-[#ee9c60]" />
              <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">Preguntas frecuentes</span>
              <div className="w-8 h-px bg-[#ee9c60]" />
            </div>
            <h2 className="font-serif text-[2rem] md:text-[2.8rem] text-[#0c1014] leading-[1.1]">
              Las más consultadas
            </h2>
          </div>
          <div className="space-y-0 divide-y divide-[#ebcda8]/30">
            {faqs.map((faq) => (
              <div key={faq.q} className="py-8">
                <h3 className="font-serif text-xl text-[#0c1014] mb-3">{faq.q}</h3>
                <p className="font-sans text-sm text-[#665e57] leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 text-center">
            <p className="font-sans text-sm text-[#a79f99] mb-4">¿Tenés otra pregunta?</p>
            <a
              href="https://wa.me/598000000000"
              target="_blank"
              rel="noopener noreferrer"
              className="font-sans text-sm text-[#ee9c60] underline underline-offset-4 hover:text-[#665e57] transition-colors duration-300"
            >
              Escribinos por WhatsApp
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
