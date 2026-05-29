import LoginForm from '@/components/auth/LoginForm'

export const metadata = { title: 'Iniciar sesión — La Tiendita' }

export default function LoginPage() {
  return (
    <main className="min-h-screen bg-[#fdf8f4] flex items-center justify-center px-4 py-24">
      <div className="w-full max-w-md">
        <h1 className="font-serif text-4xl text-[#0c1014] mb-2 text-center">Bienvenida</h1>
        <p className="font-sans text-sm text-[#a79f99] text-center mb-10">
          Iniciá sesión para ver tus pedidos y gestionar tu cuenta
        </p>
        <LoginForm />
      </div>
    </main>
  )
}
