import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "Sobre mí",
  description:
    "Conocé a Luciana, quien está detrás de La Tiendita: la historia, el taller y la filosofía artesanal detrás de cada sahumo, vela y jabón.",
};

const values = [
  { title: "Intención", desc: "Cada pieza nace de un propósito: acompañar momentos de cuidado y pausa." },
  { title: "Aroma", desc: "Los aromas son puentes — entre el exterior y el interior, entre lo cotidiano y el ritual." },
  { title: "Cuidado", desc: "Lo hecho a mano lleva tiempo, y cada detalle es elegido con dedicación." },
  { title: "Lentitud", desc: "Producciones pequeñas para preservar la calidad y la esencia de cada creación." },
];

const steps = [
  { n: "01", title: "Selección", desc: "Elijo materias primas naturales y plantas con propósito. Cada ingrediente tiene una razón de ser.", image: "/images/Nosotros/nosotros-creacion.jpg" },
  { n: "02", title: "Preparación", desc: "Mido, fundo y combino con presencia. La temperatura, el tiempo y el cuidado son parte de la fórmula.", image: "/images/Nosotros/nosotros-taller-moldes.jpeg" },
  { n: "03", title: "Creación", desc: "Vuelco, prenso, corto. Cada pieza sale de mis manos con intención y con calma.", image: "/images/Nosotros/nosotros-taller-stand.jpeg" },
  { n: "04", title: "Detalle", desc: "El packaging, la etiqueta, el último gesto. Lo que convierte un producto en un regalo.", image: "/images/Nosotros/nosotros-productos.jpeg" },
];

export default function NosotrosPage() {
  return (
    <>
      {/* Hero — Luciana */}
      <section className="relative pt-36 pb-0 md:pt-44 overflow-hidden">
        <div className="absolute left-0 top-0 w-[600px] h-[600px] rounded-full bg-[#fceee5] blur-[150px] opacity-40 pointer-events-none -translate-x-1/2" />
        <div className="max-w-[1400px] mx-auto px-6 md:px-10 pb-20 md:pb-32">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Sobre mí
            </span>
          </div>
          <h1 className="font-serif text-[2.8rem] md:text-[4.5rem] lg:text-[6rem] leading-[1.05] text-[#0c1014] mb-10 max-w-5xl">
            Soy Luciana,
            <br />
            <span className="italic font-light text-[#665e57]">y esta es mi tiendita</span>
          </h1>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-24 items-start mt-16 md:mt-24">
            <div className="relative">
              <div className="aspect-[4/5] rounded-sm overflow-hidden bg-[#fceee5]">
                <Image
                  src="/images/nosotros.jpg"
                  alt="Luciana — creadora de La Tiendita"
                  fill
                  priority
                  className="object-cover"
                />
              </div>
              {/* Imagen secundaria flotante */}
              <div className="absolute -bottom-6 -right-6 w-36 h-44 rounded-sm overflow-hidden shadow-[0_12px_40px_rgba(12,16,20,0.12)] border-4 border-[#fffdfb]">
                <Image
                  src="/images/Nosotros/nosotros-estudio.jpg"
                  alt="Luciana diseñando en su estudio"
                  fill
                  className="object-cover"
                />
              </div>
            </div>

            <div className="lg:pt-10 space-y-5">
              <h2 className="font-serif text-[1.8rem] md:text-[2.4rem] text-[#0c1014] leading-[1.1] mb-6">
                Empecé en la cocina de casa
                <span className="italic font-light text-[#665e57]">, donde se cocina con amor</span>
              </h2>

              <p className="font-sans text-base text-[#665e57] leading-relaxed">
                Mi nombre es Luciana, soy quien está detrás de La Tiendita, quien crea cada pieza
                única e irrepetible. Desde mi lugar, este proceso creativo ha pulsado: volver a lo
                natural, encontrarme espejada en la naturaleza, en sus ciclos, en su belleza.
              </p>

              <p className="font-sans text-base text-[#665e57] leading-relaxed">
                Habitar el tiempo con más presencia y transformar los pequeños momentos cotidianos
                en espacios de cuidado.
              </p>

              <p className="font-sans text-base text-[#665e57] leading-relaxed">
                Las primeras creaciones fueron elaboradas desde la cocina de mi hogar, lugar que
                para mí es muy especial y tiene un gran significado en mi historia, en mi familia y
                en mí. Un lugar en el cual se dan grandes charlas, se elabora con amor, y se
                comparte con cariño.
              </p>

              <p className="font-sans text-base text-[#665e57] leading-relaxed">
                Este proyecto nace del deseo de crear productos artesanales que acompañen nuestro
                día a día, buscando el bienestar diario desde una mirada consciente, sensible y
                cercana a la naturaleza. Cada sahumo herbal, vela, jabón, box o ambientador, son
                elaborados de manera artesanal — seleccionando ingredientes y procesos con
                dedicación y amor por lo hecho a mano.
              </p>

              <p className="font-sans text-base text-[#665e57] leading-relaxed">
                Más que productos, creo en los rituales simples. Busco ofrecer experiencias:
                momentos de pausa, limpieza, conexión, descanso y renovación.
              </p>

              <p className="font-serif text-lg text-[#0c1014] italic leading-relaxed pt-2">
                Bienvenid@s a mi espacio, el cual a partir de hoy, decido compartir con ustedes.
              </p>

              <p className="font-sans text-sm uppercase tracking-[0.25em] text-[#ee9c60] pt-2">
                — Luciana
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-24 md:py-36 bg-[#fceee5]/40">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-14">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              Lo que me mueve
            </span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 md:gap-12">
            {values.map((v, i) => (
              <div key={v.title}>
                <div className="font-serif text-[3.5rem] text-[#ebcda8]/60 leading-none mb-4">
                  0{i + 1}
                </div>
                <h3 className="font-serif text-2xl text-[#0c1014] mb-3">{v.title}</h3>
                <p className="font-sans text-sm text-[#a79f99] leading-relaxed">{v.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* El taller */}
      <section className="py-24 md:py-36">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-8 h-px bg-[#ee9c60]" />
            <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
              El taller
            </span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-[1fr_1.2fr] gap-12 lg:gap-20 items-center">
            <div>
              <h2 className="font-serif text-[2rem] md:text-[3rem] text-[#0c1014] leading-[1.1] mb-8">
                Un pequeño refugio
                <span className="italic font-light text-[#665e57]"> donde lo artesanal y lo ritual se encuentran</span>
              </h2>

              <div className="space-y-5">
                <p className="font-sans text-base text-[#665e57] leading-relaxed">
                  En los orígenes del emprendimiento, el lugar de elaboración era mi hogar —
                  precisamente la cocina de casa. Con el transcurso del tiempo, por entusiasmo de
                  crear y desplegar ideas, se fue dando forma a un espacio único: el taller.
                </p>

                <p className="font-sans text-base text-[#665e57] leading-relaxed">
                  Este espacio nace como un pequeño refugio donde la creatividad es el principal
                  elemento presente. Un lugar pensado para crear desde la calma, la conexión con
                  la naturaleza y el cuidado de cada detalle.
                </p>

                <p className="font-sans text-base text-[#665e57] leading-relaxed">
                  Las producciones se realizan en pequeñas cantidades para preservar la calidad y
                  la esencia de cada creación, buscando transformar objetos cotidianos en
                  herramientas de conexión y bienestar.
                </p>

                <p className="font-sans text-base text-[#665e57] leading-relaxed">
                  En el taller de La Tiendita, los aromas, las plantas y los procesos manuales
                  artesanales se encuentran para dar vida a productos pensados para acompañar los
                  rituales cotidianos.
                </p>
              </div>
            </div>

            {/* Imágenes del taller — mosaico */}
            <div className="grid grid-cols-2 gap-4">
              <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-[#fceee5]">
                <Image
                  src="/images/Nosotros/nosotros-taller-stand.jpeg"
                  alt="El taller — stand de La Tiendita con productos y plantas"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-[#fceee5] mt-12">
                <Image
                  src="/images/Nosotros/nosotros-taller-moldes.jpeg"
                  alt="El taller — moldes e ingredientes de trabajo"
                  fill
                  className="object-cover object-top"
                />
              </div>
              <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-[#fceee5] -mt-12">
                <Image
                  src="/images/Nosotros/nosotros-creacion.jpg"
                  alt="El taller — elaboración de velas artesanales"
                  fill
                  className="object-cover"
                />
              </div>
              <div className="relative aspect-[3/4] rounded-sm overflow-hidden bg-[#fceee5]">
                <Image
                  src="/images/Nosotros/nosotros-productos.jpeg"
                  alt="El taller — productos terminados de La Tiendita"
                  fill
                  className="object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Philosophy quote */}
      <section className="py-24 md:py-36 bg-[#0c1014] text-center">
        <div className="max-w-3xl mx-auto px-6">
          <div className="font-serif text-5xl md:text-6xl text-[#ee9c60]/20 mb-4 leading-none">&ldquo;</div>
          <blockquote className="font-serif text-[1.6rem] md:text-[2.2rem] text-[#fdf8f4] leading-[1.3] italic">
            Los rituales no tienen que ser complejos ni perfectos. A veces comienzan simplemente
            encendiendo una vela, preparando una infusión o sahumando un espacio después de un día
            intenso.
          </blockquote>
          <div className="w-16 h-px bg-[#ee9c60]/30 mx-auto mt-10" />
        </div>
      </section>

      {/* Process */}
      <section className="py-24 md:py-36">
        <div className="max-w-[1400px] mx-auto px-6 md:px-10">
          <div className="text-center mb-16 md:mb-20">
            <div className="flex items-center justify-center gap-3 mb-6">
              <div className="w-8 h-px bg-[#ee9c60]" />
              <span className="font-sans text-[0.7rem] uppercase tracking-[0.2em] text-[#ee9c60] font-medium">
                El proceso
              </span>
              <div className="w-8 h-px bg-[#ee9c60]" />
            </div>
            <h2 className="font-serif text-[2rem] md:text-[3rem] text-[#0c1014] leading-[1.1]">
              De la materia prima
              <span className="italic font-light"> al ritual</span>
            </h2>
          </div>

          <div className="space-y-24 md:space-y-36">
            {steps.map((step, i) => (
              <div
                key={step.n}
                className={`grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center ${
                  i % 2 === 1 ? "lg:grid-flow-col-dense" : ""
                }`}
              >
                <div className={`relative ${i % 2 === 1 ? "lg:col-start-2" : ""}`}>
                  <div className="aspect-[4/3] rounded-sm overflow-hidden bg-gradient-to-br from-[#fceee5] to-[#ebcda8]/30">
                    <Image src={step.image} alt={step.title} fill className="object-cover" />
                  </div>
                </div>
                <div className={i % 2 === 1 ? "lg:col-start-1" : ""}>
                  <div className="font-serif text-[4rem] md:text-[5rem] text-[#ebcda8]/50 leading-none mb-4">
                    {step.n}
                  </div>
                  <h3 className="font-serif text-[1.8rem] md:text-[2.4rem] text-[#0c1014] mb-4">
                    {step.title}
                  </h3>
                  <p className="font-sans text-base text-[#665e57] leading-relaxed">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 md:py-28 bg-[#fceee5]/40 text-center">
        <div className="max-w-xl mx-auto px-6">
          <p className="font-serif text-2xl md:text-3xl text-[#0c1014] italic mb-8">
            ¿Querés conocer las creaciones?
          </p>
          <div className="flex flex-wrap justify-center gap-4">
            <Link href="/colecciones" className="btn-primary">
              Ver colecciones
            </Link>
            <Link href="/contacto" className="btn-secondary">
              Contactanos
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
