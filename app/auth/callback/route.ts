import { NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { sendWelcomeEmail } from '@/lib/email'

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  const next = searchParams.get('next') ?? '/'

  if (code) {
    const supabase = await createClient()
    const { data } = await supabase.auth.exchangeCodeForSession(code)

    // Si hay una sesión nueva, es la primera confirmación → enviar welcome email
    if (data?.session?.user) {
      const user = data.session.user
      const name = (user.user_metadata?.full_name as string | undefined) ?? undefined
      // Fire-and-forget: no bloqueamos la redirección
      void sendWelcomeEmail(user.email!, name)
    }
  }

  return NextResponse.redirect(`${origin}${next}`)
}
