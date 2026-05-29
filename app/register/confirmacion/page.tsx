import Link from 'next/link'
import { Mail } from 'lucide-react'

export const metadata = { title: 'Confirmá tu email — La Tiendita' }

export default function ConfirmacionPage() {
  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="text-center max-w-md">
        <div className="w-16 h-16 rounded-full bg-[#fdf0e0] border border-[#ebcda8] flex items-center justify-center mx-auto mb-6">
          <Mail size={28} className="text-[#665e57]" />
        </div>

        <h1 className="font-serif text-3xl text-[#0c1014] mb-3">
          Revisá tu email
        </h1>

        <p className="font-sans text-sm text-[#665e57] leading-relaxed mb-2">
          Te enviamos un link de confirmación a tu dirección de email.
        </p>
        <p className="font-sans text-sm text-[#a79f99] leading-relaxed mb-8">
          Hacé clic en el link para activar tu cuenta y empezar a comprar. Si no ves el email, revisá la carpeta de spam.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/login" className="btn-secondary">
            <span>Ir al inicio de sesión</span>
          </Link>
          <Link href="/" className="btn-secondary">
            <span>Volver al inicio</span>
          </Link>
        </div>
      </div>
    </main>
  )
}
