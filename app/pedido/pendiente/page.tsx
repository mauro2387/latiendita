import Link from "next/link";
import { Clock } from "lucide-react";

export const metadata = { title: "Pago pendiente — La Tiendita" };

export default async function PendientePage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  await searchParams;

  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <Clock size={56} className="text-yellow-500 mx-auto mb-6" />
        <h1 className="font-serif text-4xl text-[#0c1014] mb-3">Pago pendiente</h1>
        <p className="font-sans text-sm text-[#665e57] leading-relaxed mb-10">
          Tu pago está siendo procesado. Cuando se confirme, recibirás una notificación y
          podrás ver el estado de tu pedido en tu cuenta.
        </p>
        <Link href="/cuenta/pedidos" className="btn-primary">
          <span>Ver mis pedidos</span>
        </Link>
      </div>
    </main>
  );
}
