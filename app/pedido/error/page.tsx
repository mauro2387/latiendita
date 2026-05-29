import Link from "next/link";
import { XCircle } from "lucide-react";

export const metadata = { title: "Error en el pago — La Tiendita" };

export default async function ErrorPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  await searchParams;

  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <XCircle size={56} className="text-red-400 mx-auto mb-6" />
        <h1 className="font-serif text-4xl text-[#0c1014] mb-3">Hubo un problema</h1>
        <p className="font-sans text-sm text-[#665e57] leading-relaxed mb-10">
          El pago no pudo procesarse. No se realizó ningún cargo. Podés intentarlo nuevamente
          o contactarnos por WhatsApp si el problema persiste.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/checkout" className="btn-primary">
            <span>Intentar nuevamente</span>
          </Link>
          <a
            href="https://wa.me/598000000000"
            target="_blank"
            rel="noopener noreferrer"
            className="btn-secondary"
          >
            <span>Contactar por WhatsApp</span>
          </a>
        </div>
      </div>
    </main>
  );
}
