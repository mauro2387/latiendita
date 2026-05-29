import Link from "next/link";
import { CheckCircle } from "lucide-react";

export const metadata = { title: "¡Pedido confirmado! — La Tiendita" };

export default async function ExitoPage({
  searchParams,
}: {
  searchParams: Promise<{ order_id?: string }>;
}) {
  const { order_id } = await searchParams;

  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <CheckCircle size={56} className="text-green-500 mx-auto mb-6" />
        <h1 className="font-serif text-4xl text-[#0c1014] mb-3">¡Gracias por tu compra!</h1>
        <p className="font-sans text-sm text-[#665e57] leading-relaxed mb-2">
          Tu pedido fue confirmado exitosamente.
          {order_id && (
            <span className="block mt-1 text-[#a79f99] text-xs">
              Número de pedido: {order_id.slice(0, 8).toUpperCase()}
            </span>
          )}
        </p>
        <p className="font-sans text-sm text-[#a79f99] mb-10">
          Recibirás un mensaje de WhatsApp con la confirmación y los detalles del envío.
        </p>
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link href="/cuenta/pedidos" className="btn-primary">
            <span>Ver mis pedidos</span>
          </Link>
          <Link href="/colecciones" className="btn-secondary">
            <span>Seguir comprando</span>
          </Link>
        </div>
      </div>
    </main>
  );
}
