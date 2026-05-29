import type { Metadata } from "next";
import LeadForm from "@/components/mayoristas/LeadForm";

export const metadata: Metadata = {
  title: "Mayoristas y eventos",
  description:
    "Pedidos mayoristas, regalos corporativos y armados para eventos. Contanos qué necesitás y armamos algo único.",
};

const highlights = [
  {
    title: "Pedidos mayoristas",
    desc: "Para tiendas, marcas y regalos corporativos. Descuentos por volumen y packaging adaptado.",
    icon: "◈",
  },
  {
    title: "Eventos",
    desc: "Casamientos, baby showers, lanzamientos y fiestas. Armamos kits acordes a tu paleta y temática.",
    icon: "◇",
  },
  {
    title: "Personalización",
    desc: "Etiquetas, tarjetas y aromas customizados. Hacemos el armado para que llegue listo para regalar.",
    icon: "◎",
  },
];

const process = [
  { n: "01", title: "Nos escribís", desc: "Completá el formulario contándonos qué buscás." },
  { n: "02", title: "Te respondemos", desc: "En 24-48 hs hábiles armamos una propuesta con tiempos y costos." },
  { n: "03", title: "Confirmamos juntos", desc: "Ajustamos cantidades, packaging y método de pago." },
  { n: "04", title: "Lo entregamos", desc: "Coordinamos retiro o envío para que llegue impecable." },
];

export default function MayoristasPage() {
  return (
    <>
      {/* Hero */}
      <section className="relative pt-36 pb-20 md:pt-44 md:pb-28 bg-[#fdf8f4] overflow-hidden">
        <div className="absolute right-0 top-0 w-[500px] h-[500px] rounded-full bg-[#fceee5] blur-[120px] opacity-50 pointer-events-none" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Mayoristas / Eventos
            </span>
          </div>
          <h1 className="font-serif text-[2.8rem] md:text-[4rem] lg:text-[5.5rem] leading-[1.05] text-[#0c1014] mb-6 max-w-4xl">
            Pedidos grandes,
            <br />
            <span className="italic font-light text-[#665e57]">armados a medida</span>
          </h1>
          <p className="font-sans text-base md:text-lg text-[#665e57] leading-relaxed max-w-xl">
            Trabajamos con marcas, tiendas y organizadoras de eventos. Si necesitás
            cantidades, personalización o un armado especial, escribinos y lo
            conversamos.
          </p>
        </div>
      </section>

      {/* Highlights */}
      <section className="py-20 md:py-28">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {highlights.map((h) => (
              <div
                key={h.title}
                className="p-7 bg-white rounded-2xl border border-[#ebcda8]/40"
              >
                <div className="w-10 h-10 rounded-full bg-[#fceee5] text-[#ee9c60] flex items-center justify-center mb-5 text-lg">
                  {h.icon}
                </div>
                <h3 className="font-serif text-lg text-[#0c1014] mb-2">{h.title}</h3>
                <p className="font-sans text-sm text-[#665e57] leading-relaxed">
                  {h.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Form + process */}
      <section className="py-20 md:py-28 bg-[#fceee5]/30">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-16">
            <div>
              <div className="flex items-center gap-3 mb-5">
                <div className="w-8 h-px bg-[#ee9c60]" />
                <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                  Cómo trabajamos
                </span>
              </div>
              <h2 className="font-serif text-[2rem] md:text-[2.8rem] text-[#0c1014] leading-[1.1] mb-10">
                Un proceso
                <span className="italic font-light text-[#665e57]"> simple y cercano</span>
              </h2>
              <div className="space-y-8">
                {process.map((step) => (
                  <div key={step.n} className="flex items-start gap-5">
                    <div className="font-serif text-3xl text-[#ee9c60]/40 leading-none w-12 shrink-0">
                      {step.n}
                    </div>
                    <div>
                      <h3 className="font-serif text-lg text-[#0c1014] mb-1.5">
                        {step.title}
                      </h3>
                      <p className="font-sans text-sm text-[#665e57] leading-relaxed">
                        {step.desc}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <LeadForm />
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
