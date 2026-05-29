'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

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
  return { supabase, user }
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '')
}

function parseBoxForm(formData: FormData) {
  const name = (formData.get('name') as string)?.trim() ?? ''
  const rawSlug = ((formData.get('slug') as string) || '').trim()
  const slug = rawSlug ? slugify(rawSlug) : slugify(name)
  const description = (formData.get('description') as string)?.trim() || null
  const itemCount = parseInt(formData.get('item_count') as string, 10)
  const discountType = (formData.get('discount_type') as string) || 'none'
  const discountValueRaw = formData.get('discount_value') as string
  const discountValue = discountValueRaw ? parseFloat(discountValueRaw) : 0
  const displayOrder = parseInt((formData.get('display_order') as string) || '0', 10)
  const isActive = formData.get('is_active') === 'on'
  const purchaseModeRaw = (formData.get('purchase_mode') as string) || 'cart'
  const purchaseMode = purchaseModeRaw === 'whatsapp' ? 'whatsapp' : 'cart'
  const isPreset = formData.get('is_preset') === 'on'
  const presetPriceRaw = formData.get('preset_price') as string
  const presetPrice = presetPriceRaw && parseFloat(presetPriceRaw) > 0
    ? parseFloat(presetPriceRaw)
    : null

  return {
    name,
    slug,
    description,
    item_count: itemCount,
    discount_type: isPreset ? 'none' : discountType,
    discount_value: isPreset ? 0 : (discountType === 'none' ? 0 : discountValue),
    preset_price: isPreset ? presetPrice : null,
    display_order: displayOrder,
    is_active: isActive,
    purchase_mode: purchaseMode,
    is_preset: isPreset,
  }
}

async function syncBoxExclusions(boxId: string, excludedProductIds: string[]) {
  const admin = createAdminClient()
  await admin.from('box_template_excluded_products').delete().eq('box_template_id', boxId)
  if (excludedProductIds.length === 0) return
  const rows = excludedProductIds.map((product_id) => ({
    box_template_id: boxId,
    product_id,
  }))
  await admin.from('box_template_excluded_products').insert(rows)
}

function parseExcludedProductIds(formData: FormData): string[] {
  const raw = formData.get('excluded_product_ids') as string | null
  if (!raw) return []
  return raw
    .split(',')
    .map((id) => id.trim())
    .filter((id) => id.length > 0)
}

export async function createBox(formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const payload = parseBoxForm(formData)
  if (!payload.name) return { error: 'El nombre es obligatorio' }
  if (!payload.slug) return { error: 'El slug es obligatorio' }
  if (!payload.item_count || payload.item_count <= 0) {
    return { error: 'Cantidad de productos inválida' }
  }
  if (payload.discount_type === 'percentage' && (payload.discount_value <= 0 || payload.discount_value > 100)) {
    return { error: 'El porcentaje debe estar entre 1 y 100' }
  }
  if (payload.discount_type === 'fixed' && payload.discount_value <= 0) {
    return { error: 'El descuento fijo debe ser mayor a 0' }
  }

  const imageFile = formData.get('image') as File | null
  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const fileName = `box-${Date.now()}.${ext}`
    const { data: uploaded } = await admin.storage
      .from('products')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: true })
    if (uploaded) {
      const { data: { publicUrl } } = admin.storage.from('products').getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  const { data: inserted, error } = await admin
    .from('box_templates')
    .insert({
      ...payload,
      image_url,
    })
    .select('id')
    .single()

  if (error) {
    if (error.code === '23505') return { error: 'Ya existe un box con ese slug' }
    return { error: error.message }
  }

  if (inserted) {
    await syncBoxExclusions(inserted.id, parseExcludedProductIds(formData))
  }

  revalidatePath('/admin/boxes')
  revalidatePath('/colecciones')
  revalidatePath('/colecciones/[slug]', 'page')
  redirect(`/admin/boxes/${inserted?.id ?? ''}`)
}

export async function updateBox(id: string, formData: FormData) {
  await assertAdmin()
  const admin = createAdminClient()

  const payload = parseBoxForm(formData)

  const imageFile = formData.get('image') as File | null
  let image_url: string | undefined

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const fileName = `box-${Date.now()}.${ext}`
    const { data: uploaded } = await admin.storage
      .from('products')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: true })
    if (uploaded) {
      const { data: { publicUrl } } = admin.storage.from('products').getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  const { error } = await admin
    .from('box_templates')
    .update({ ...payload, ...(image_url ? { image_url } : {}) })
    .eq('id', id)

  if (error) return { error: error.message }

  await syncBoxExclusions(id, parseExcludedProductIds(formData))

  revalidatePath('/admin/boxes')
  revalidatePath('/colecciones')
  revalidatePath('/colecciones/[slug]', 'page')
  redirect(`/admin/boxes/${id}`)
}

export async function toggleBox(id: string, isActive: boolean) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('box_templates').update({ is_active: isActive }).eq('id', id)
  revalidatePath('/admin/boxes')
  revalidatePath('/colecciones')
  revalidatePath('/colecciones/[slug]', 'page')
}

export async function deleteBox(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('box_templates').delete().eq('id', id)
  revalidatePath('/admin/boxes')
  revalidatePath('/colecciones')
  revalidatePath('/colecciones/[slug]', 'page')
}

// ─── Preset items ────────────────────────────────────────────────────────────

export async function addPresetItem(boxId: string, productId: string, quantity = 1) {
  await assertAdmin()
  const admin = createAdminClient()

  const [{ data: box }, { count: currentCount }] = await Promise.all([
    admin.from('box_templates').select('item_count').eq('id', boxId).single(),
    admin.from('box_preset_items').select('*', { count: 'exact', head: true }).eq('box_template_id', boxId),
  ])

  if (box && currentCount !== null && currentCount >= box.item_count) {
    return { error: `El box ya tiene el máximo de ${box.item_count} producto${box.item_count !== 1 ? 's' : ''}` }
  }

  const { data: last } = await admin
    .from('box_preset_items')
    .select('display_order')
    .eq('box_template_id', boxId)
    .order('display_order', { ascending: false })
    .limit(1)
    .single()

  const displayOrder = (last?.display_order ?? -1) + 1

  await admin.from('box_preset_items').upsert(
    { box_template_id: boxId, product_id: productId, quantity, display_order: displayOrder },
    { onConflict: 'box_template_id,product_id' },
  )

  revalidatePath(`/admin/boxes/${boxId}`)
}

export async function removePresetItem(boxId: string, productId: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin
    .from('box_preset_items')
    .delete()
    .eq('box_template_id', boxId)
    .eq('product_id', productId)
  revalidatePath(`/admin/boxes/${boxId}`)
}

export async function updatePresetItemQuantity(
  boxId: string,
  productId: string,
  quantity: number,
) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin
    .from('box_preset_items')
    .update({ quantity })
    .eq('box_template_id', boxId)
    .eq('product_id', productId)
  revalidatePath(`/admin/boxes/${boxId}`)
}

// ─── Exclusive products ───────────────────────────────────────────────────────

export async function deleteBoxExclusiveProduct(productId: string, boxId: string) {
  await assertAdmin()
  const admin = createAdminClient()
  // Remove from any preset list first
  await admin.from('box_preset_items').delete().eq('product_id', productId)
  await admin.from('products').delete().eq('id', productId)
  revalidatePath(`/admin/boxes/${boxId}`)
}

// ─── Original exclusion helper (unchanged) ───────────────────────────────────

export async function setProductBoxExclusion(productId: string, excluded: boolean) {
  await assertAdmin()
  const admin = createAdminClient()
  const { error } = await admin
    .from('products')
    .update({ excluded_from_box: excluded })
    .eq('id', productId)
  if (error) return { error: error.message }
  revalidatePath('/admin/boxes')
  revalidatePath('/colecciones')
  revalidatePath('/colecciones/[slug]', 'page')
  return { success: true }
}
