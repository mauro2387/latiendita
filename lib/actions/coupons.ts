'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error('No autenticado')
  const { data: profile } = await supabase.from('profiles').select('role').eq('id', user.id).single()
  if (profile?.role !== 'admin') throw new Error('Sin permisos')
  return supabase
}

export async function createCoupon(formData: FormData) {
  const supabase = await assertAdmin()

  const code = (formData.get('code') as string).trim().toUpperCase()
  const type = formData.get('type') as 'percentage' | 'fixed'
  const value = parseFloat(formData.get('value') as string)
  const minOrderAmount = parseFloat(formData.get('min_order_amount') as string) || 0
  const maxUsesRaw = formData.get('max_uses') as string
  const maxUses = maxUsesRaw ? parseInt(maxUsesRaw) : null
  const expiresAtRaw = formData.get('expires_at') as string
  const expiresAt = expiresAtRaw || null

  if (!code || !type || isNaN(value)) return { error: 'Datos inválidos' }
  if (type === 'percentage' && (value <= 0 || value > 100)) return { error: 'El porcentaje debe estar entre 1 y 100' }
  if (type === 'fixed' && value <= 0) return { error: 'El valor fijo debe ser mayor a 0' }

  const { error } = await supabase.from('coupons').insert({
    code,
    type,
    value,
    min_order_amount: minOrderAmount,
    max_uses: maxUses,
    expires_at: expiresAt,
  })

  if (error) {
    if (error.code === '23505') return { error: 'Ya existe un cupón con ese código' }
    return { error: error.message }
  }

  revalidatePath('/admin/cupones')
  return { success: true }
}

export async function toggleCoupon(id: string, isActive: boolean) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from('coupons').update({ is_active: isActive }).eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/admin/cupones')
  return { success: true }
}

export async function deleteCoupon(id: string) {
  const supabase = await assertAdmin()
  const { error } = await supabase.from('coupons').delete().eq('id', id)
  if (error) return { error: error.message }
  revalidatePath('/admin/cupones')
  return { success: true }
}

export async function validateCoupon(code: string, orderAmount: number): Promise<{
  valid: boolean
  coupon?: { id: string; type: 'percentage' | 'fixed'; value: number; code: string }
  discountAmount?: number
  error?: string
}> {
  const supabase = createAdminClient()

  const { data: coupon, error } = await supabase
    .from('coupons')
    .select('id, code, type, value, min_order_amount, max_uses, uses_count, expires_at, is_active')
    .eq('code', code.trim().toUpperCase())
    .single()

  if (error || !coupon) return { valid: false, error: 'Cupón no encontrado' }
  if (!coupon.is_active) return { valid: false, error: 'Este cupón no está activo' }
  if (coupon.expires_at && new Date(coupon.expires_at) < new Date()) {
    return { valid: false, error: 'Este cupón ya venció' }
  }
  if (coupon.max_uses !== null && coupon.uses_count >= coupon.max_uses) {
    return { valid: false, error: 'Este cupón ya alcanzó el límite de usos' }
  }
  if (coupon.min_order_amount > 0 && orderAmount < coupon.min_order_amount) {
    return {
      valid: false,
      error: `Monto mínimo para este cupón: $${coupon.min_order_amount.toLocaleString('es-UY')}`,
    }
  }

  const discountAmount =
    coupon.type === 'percentage'
      ? Math.round((orderAmount * coupon.value) / 100)
      : Math.min(coupon.value, orderAmount)

  return {
    valid: true,
    coupon: { id: coupon.id, type: coupon.type, value: coupon.value, code: coupon.code },
    discountAmount,
  }
}
