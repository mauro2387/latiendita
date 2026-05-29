'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

export interface BankSettings {
  bank_name: string | null
  account_holder: string | null
  account_holder_id: string | null
  account_type: string | null
  account_number: string | null
  branch: string | null
  currency: string | null
  extra_info: string | null
  instructions: string | null
  is_enabled: boolean
}

const DEFAULT_BANK: BankSettings = {
  bank_name: '',
  account_holder: '',
  account_holder_id: '',
  account_type: 'Caja de ahorro',
  account_number: '',
  branch: '',
  currency: 'UYU',
  extra_info: '',
  instructions:
    'Realizá la transferencia por el monto exacto y enviá el comprobante por WhatsApp. Tu pedido será confirmado una vez recibida la transferencia.',
  is_enabled: true,
}

export async function getBankSettings(): Promise<BankSettings> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('bank_settings')
    .select(
      'bank_name, account_holder, account_holder_id, account_type, account_number, branch, currency, extra_info, instructions, is_enabled'
    )
    .eq('id', 1)
    .maybeSingle()

  if (!data) return DEFAULT_BANK
  return { ...DEFAULT_BANK, ...data }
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
  return { user }
}

export async function updateBankSettings(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const payload = {
    id: 1,
    bank_name: ((formData.get('bank_name') as string) || '').trim(),
    account_holder: ((formData.get('account_holder') as string) || '').trim(),
    account_holder_id: ((formData.get('account_holder_id') as string) || '').trim(),
    account_type: ((formData.get('account_type') as string) || '').trim(),
    account_number: ((formData.get('account_number') as string) || '').trim(),
    branch: ((formData.get('branch') as string) || '').trim(),
    currency: ((formData.get('currency') as string) || 'UYU').trim(),
    extra_info: ((formData.get('extra_info') as string) || '').trim(),
    instructions: ((formData.get('instructions') as string) || '').trim(),
    is_enabled: formData.get('is_enabled') === 'on',
  }

  const { error } = await admin
    .from('bank_settings')
    .upsert(payload, { onConflict: 'id' })

  if (error) return { error: error.message }
  revalidatePath('/admin/configuracion')
  revalidatePath('/pedido/transferencia')
  return { success: true }
}

// El cliente marca su pedido como "transferencia realizada"
export async function markTransferAsPaid(orderId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' }

  const admin = createAdminClient()
  const { data: order } = await admin
    .from('orders')
    .select('id, user_id, payment_method, status')
    .eq('id', orderId)
    .single()

  if (!order || order.user_id !== user.id) return { error: 'Pedido no encontrado' }
  if (order.payment_method !== 'transfer') {
    return { error: 'Este pedido no es por transferencia' }
  }

  const { error } = await admin
    .from('orders')
    .update({
      transfer_marked_paid_at: new Date().toISOString(),
      // Si todavía está pending, lo dejamos en pending hasta que el admin apruebe.
      // Solo usamos la marca de timestamp para indicar que el cliente reportó el pago.
    })
    .eq('id', orderId)

  if (error) return { error: error.message }
  revalidatePath(`/pedido/transferencia`)
  revalidatePath('/cuenta/pedidos')
  return { success: true }
}

// El admin aprueba la transferencia
export async function approveTransfer(orderId: string, note?: string) {
  await assertAdmin()
  const admin = createAdminClient()

  const { error } = await admin
    .from('orders')
    .update({
      status: 'paid',
      transfer_approved_at: new Date().toISOString(),
      transfer_rejected_at: null,
      transfer_admin_note: note?.trim() || null,
    })
    .eq('id', orderId)

  if (error) return { error: error.message }
  revalidatePath('/admin/pedidos')
  revalidatePath(`/admin/pedidos/${orderId}`)
  revalidatePath('/cuenta/pedidos')
  return { success: true }
}

// El admin marca la transferencia como no recibida
export async function rejectTransfer(orderId: string, note?: string) {
  await assertAdmin()
  const admin = createAdminClient()

  const { error } = await admin
    .from('orders')
    .update({
      transfer_rejected_at: new Date().toISOString(),
      transfer_approved_at: null,
      transfer_admin_note: note?.trim() || null,
    })
    .eq('id', orderId)

  if (error) return { error: error.message }
  revalidatePath('/admin/pedidos')
  revalidatePath(`/admin/pedidos/${orderId}`)
  revalidatePath('/cuenta/pedidos')
  return { success: true }
}
