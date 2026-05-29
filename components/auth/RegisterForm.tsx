'use client'

import { useActionState } from 'react'
import Link from 'next/link'
import { signUp } from '@/lib/actions/auth'

const initialState = { error: '', info: '' }

export default function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    async (_prev: typeof initialState, formData: FormData) => {
      const result = await signUp(formData)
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
      {state?.info && (
        <p className="text-sm text-emerald-700 bg-emerald-50 border border-emerald-200 rounded px-4 py-3 font-sans">
          {state.info}
        </p>
      )}

      <div>
        <label className="block font-sans text-xs uppercase tracking-widest text-[#665e57] mb-2">
          Tu nombre
        </label>
        <input
          type="text"
          name="fullName"
          required
          className="w-full border border-[#ebcda8] rounded-sm px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#665e57] transition-colors"
          placeholder="Ana García"
        />
      </div>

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
          Teléfono <span className="text-red-400">*</span>
        </label>
        <div className="flex gap-2">
          {/* País fijo: Uruguay */}
          <input type="hidden" name="phoneCountry" value="+598" />
          <span className="flex items-center border border-[#ebcda8] rounded-sm px-3 bg-[#faf8f5] font-sans text-sm text-[#665e57] select-none whitespace-nowrap">
            🇺🇾 +598
          </span>
          <input
            type="tel"
            name="phone"
            required
            inputMode="tel"
            pattern="[0-9\s\-]{6,15}"
            className="flex-1 border border-[#ebcda8] rounded-sm px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#665e57] transition-colors"
            placeholder="99 123 456"
          />
        </div>
        <p className="mt-1 font-sans text-xs text-[#a79f99]">Número de celular uruguayo (obligatorio)</p>
      </div>

      <div>
        <label className="block font-sans text-xs uppercase tracking-widest text-[#665e57] mb-2">
          Contraseña
        </label>
        <input
          type="password"
          name="password"
          required
          minLength={6}
          className="w-full border border-[#ebcda8] rounded-sm px-4 py-3 font-sans text-sm text-[#0c1014] bg-white focus:outline-none focus:border-[#665e57] transition-colors"
          placeholder="Mínimo 6 caracteres"
        />
      </div>

      <button
        type="submit"
        disabled={pending}
        className="btn-primary w-full justify-center disabled:opacity-60"
      >
        <span>{pending ? 'Creando cuenta...' : 'Crear cuenta'}</span>
      </button>

      <p className="text-center font-sans text-sm text-[#a79f99]">
        ¿Ya tenés cuenta?{' '}
        <Link href="/login" className="text-[#665e57] hover:text-[#0c1014] transition-colors underline">
          Iniciar sesión
        </Link>
      </p>
    </form>
  )
}
