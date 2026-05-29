'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export type LeadType = 'mayorista' | 'evento' | 'otro'
export type LeadStatus = 'nuevo' | 'contactado' | 'en_proceso' | 'cerrado' | 'archivado'

export interface CreateLeadInput {
  lead_type: LeadType
  full_name: string
  email: string
  phone?: string | null
  company?: string | null
  event_date?: string | null
  estimated_quantity?: number | null
  estimated_budget?: number | null
  message: string
}

function sanitizeEmail(value: string) {
  return value.trim().toLowerCase()
}

export async function createLead(input: CreateLeadInput) {
  const name = input.full_name?.trim()
  const email = input.email ? sanitizeEmail(input.email) : ''
  const message = input.message?.trim()

  if (!name) return { error: 'El nombre es obligatorio' }
  if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
    return { error: 'Email inválido' }
  }
  if (!message) return { error: 'Contanos un poco lo que necesitás' }

  const allowedTypes: LeadType[] = ['mayorista', 'evento', 'otro']
  const lead_type = allowedTypes.includes(input.lead_type) ? input.lead_type : 'mayorista'

  const admin = createAdminClient()
  const { error } = await admin.from('leads').insert({
    lead_type,
    full_name: name,
    email,
    phone: input.phone?.trim() || null,
    company: input.company?.trim() || null,
    event_date: input.event_date || null,
    estimated_quantity:
      input.estimated_quantity && input.estimated_quantity > 0
        ? input.estimated_quantity
        : null,
    estimated_budget:
      input.estimated_budget && input.estimated_budget > 0
        ? input.estimated_budget
        : null,
    message,
  })

  if (error) {
    console.error('[createLead] error:', error)
    return { error: 'No pudimos enviar tu consulta. Probá de nuevo en unos minutos.' }
  }

  revalidatePath('/admin/leads')
  return { success: true }
}

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()

  if (profile?.role !== 'admin') redirect('/')
}

export async function updateLeadStatus(id: string, status: LeadStatus) {
  await assertAdmin()
  const admin = createAdminClient()
  const { error } = await admin
    .from('leads')
    .update({ status })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/admin/leads')
  return { success: true }
}

export async function updateLeadNotes(id: string, notes: string) {
  await assertAdmin()
  const admin = createAdminClient()
  const { error } = await admin
    .from('leads')
    .update({ admin_notes: notes || null })
    .eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/admin/leads')
  return { success: true }
}

export async function deleteLead(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('leads').delete().eq('id', id)
  revalidatePath('/admin/leads')
}
