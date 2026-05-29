import RegisterForm from '@/components/auth/RegisterForm'

export const metadata = { title: 'Crear cuenta — La Tiendita' }

export default function RegisterPage() {
  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md">
        <h1 className="font-serif text-4xl text-[#0c1014] mb-2 text-center">Crear cuenta</h1>
        <p className="font-sans text-sm text-[#a79f99] text-center mb-10">
          Registrate para seguir tus pedidos y acceder a beneficios exclusivos
        </p>
        <RegisterForm />
      </div>
    </main>
  )
}
