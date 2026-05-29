'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function signUp(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string
  const fullName = formData.get('fullName') as string
  const phoneRaw = (formData.get('phone') as string | null)?.trim() ?? ''
  const phoneCountry = ((formData.get('phoneCountry') as string | null)?.trim() || '+598')

  if (!phoneRaw) return { error: 'El teléfono es obligatorio', info: '' }

  const phone = `${phoneCountry} ${phoneRaw}`.trim()

  const { data: signUpData, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: fullName, phone },
      // Supabase enviará el email de confirmación automáticamente si está habilitado en el dashboard
      emailRedirectTo: `${process.env.NEXT_PUBLIC_APP_URL}/auth/callback?next=/cuenta`,
    },
  })

  if (error) return { error: error.message, info: '' }

  // Actualizar perfil con teléfono. Usamos el admin client (service role) porque
  // si el usuario quedó sin sesión por email-confirmation, la RLS bloquea el update.
  if (signUpData.user?.id) {
    const admin = createAdminClient()
    await admin
      .from('profiles')
      .upsert(
        { id: signUpData.user.id, full_name: fullName, phone },
        { onConflict: 'id' },
      )
  }

  // Si el usuario quedó sin sesión (email no confirmado), redirigir a la página de confirmación
  if (!signUpData.session) {
    redirect('/register/confirmacion')
  }

  redirect('/cuenta')
}

export async function signIn(formData: FormData) {
  const supabase = await createClient()

  const email = formData.get('email') as string
  const password = formData.get('password') as string

  const { error } = await supabase.auth.signInWithPassword({ email, password })

  if (error) {
    if (
      error.message.toLowerCase().includes('email not confirmed') ||
      error.message.toLowerCase().includes('email_not_confirmed')
    ) {
      return {
        error:
          'Todavía no confirmaste tu email. Revisá tu bandeja de entrada y hacé clic en el link que te enviamos.',
      }
    }
    return { error: 'Email o contraseña incorrectos' }
  }

  redirect('/cuenta')
}

export async function signOut() {
  const supabase = await createClient()
  await supabase.auth.signOut()
  redirect('/')
}
