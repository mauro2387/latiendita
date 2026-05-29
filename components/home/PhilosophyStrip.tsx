export default function PhilosophyStrip() {
  return (
    <section className="relative py-14 md:py-28 overflow-hidden">
      <div className="absolute inset-0 bg-[#0c1014]" />
      <div className="relative z-10 max-w-[1400px] mx-auto px-6 md:px-10 text-center">
        <blockquote className="font-serif text-xl sm:text-2xl md:text-4xl lg:text-5xl italic font-light text-[#fceee5] leading-snug max-w-4xl mx-auto">
          "Hacemos las cosas despacio, porque lo que se hace con calma se siente diferente"
        </blockquote>
        <div className="mt-6 flex items-center justify-center gap-2">
          <div className="w-6 h-px bg-[#ee9c60]" />
          <span className="font-sans text-[0.65rem] uppercase tracking-[0.2em] text-[#a79f99]">La Tiendita</span>
          <div className="w-6 h-px bg-[#ee9c60]" />
        </div>
      </div>
    </section>
  );
}
