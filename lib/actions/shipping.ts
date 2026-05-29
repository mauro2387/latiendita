'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export async function getShippingSettings() {
  const supabase = createAdminClient()
  const { data } = await supabase
    .from('shipping_settings')
    .select('type, cost, label')
    .order('type')
  return data ?? []
}

export async function updateShippingCost(type: string, cost: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') return { error: 'Sin permisos' }

  const admin = createAdminClient()
  const { error } = await admin
    .from('shipping_settings')
    .update({ cost, updated_at: new Date().toISOString() })
    .eq('type', type)

  if (error) return { error: error.message }
  revalidatePath('/admin/configuracion')
  return { success: true }
}
