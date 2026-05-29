import Image from "next/image";

export default function BrandStamp() {
  return (
    <div className="relative w-full bg-[#0d1115]" style={{ height: "100px" }}>
      {/* SVG overflows upward out of the dark band */}
      <div
        className="absolute -top-[50px]"
        style={{ left: "calc(50% - 720px)" }}
      >
        <Image
          src="/images/brand-stamp.svg"
          alt="La Tiendita"
          width={360}
          height={81}
          className="w-[240px] md:w-[300px] lg:w-[360px] h-auto"
          priority
        />
      </div>
      {/* Separator line at the bottom */}
      <div className="absolute bottom-0 left-0 right-0 h-px bg-white/10" />
    </div>
  );
}
