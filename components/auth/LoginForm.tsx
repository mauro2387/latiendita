'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signIn } from '@/lib/actions/auth'

const initialState = { error: '' }

export default function LoginForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      const result = await signIn(formData)
      return result ?? initialState
    },
    initialState
  )

  return (
    <form action={formAction} className="space-y-5">
      {state?.error && (
        <p className="text-sm text-red-600 bg-red-50 border border-red-200 rounded px-4 py-3 font-sans">
          {state.error}
        </p>
      )}

      <div>
        <label className="block font-sans text-xs uppercase tracking-widest text-[#665e57] mb-2">
          Email
        </label>
        <input
          type="email"
          name="email"
          required
          className="w-full border border-[#ebcda8] rounded-sm px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#665e57] transition-colors"
          placeholder="hola@ejemplo.com"
        />
      </div>

      <div>
        <label className="block font-sans text-xs uppercase tracking-widest text-[#665e57] mb-2">
          Contraseña
        </label>
        <input
          type="password"
          name="password"
          required
          className="w-full border border-[#ebcda8] rounded-sm px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#665e57] transition-colors"
          placeholder="••••••••"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full justify-center disabled:opacity-60"
      >
        <span>{pending ? 'Ingresando...' : 'Iniciar sesión'}</span>
      </button>

      <p className="text-center font-sans text-sm text-[#a79f99]">
        ¿No tenés cuenta?{' '}
        <Link href="/register" className="text-[#665e57] hover:text-[#0c1014] transition-colors underline">
          Crear una cuenta
        </Link>
      </p>
    </form>
  )
}
