import type { Metadata } from "next";
import "./globals.css";
import SiteShell from "@/components/SiteShell";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL || "https://www.latiendita.uy"
  ),
  title: {
    default: "La Tiendita — Ritual, Aroma y Cuidado Artesanal",
    template: "%s | La Tiendita",
  },
  description:
    "Velas artesanales de cera de soja, sahúmos, cosmética natural y boxes de regalo. Hechos a mano en Uruguay con intención y delicadeza.",
  keywords: ["velas artesanales", "sahúmos", "cosmética natural", "uruguay", "boxes regalo", "regalo artesanal"],
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#fffdfb]" suppressHydrationWarning>
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
