'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

interface VariantRow {
  id?: string
  name: string
  price: string
  stock: string
  image_url?: string | null
  _delete?: boolean
}

interface OptionValueRow {
  id?: string
  name: string
  extra_price: string
  image_url?: string | null
  _delete?: boolean
}

interface OptionRow {
  id?: string
  name: string
  max_selections?: string | number
  is_required?: boolean
  values: OptionValueRow[]
  _delete?: boolean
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
  return { supabase, user }
}

async function upsertVariants(admin: ReturnType<typeof createAdminClient>, productId: string, variants: VariantRow[]) {
  for (let i = 0; i < variants.length; i++) {
    const v = variants[i]
    if (v._delete && v.id) {
      await admin.from('product_variants').delete().eq('id', v.id)
    } else if (v.id && !v._delete) {
      await admin.from('product_variants').update({
        name: v.name.trim(),
        price: parseFloat(v.price) || 0,
        stock: parseInt(v.stock, 10) || 0,
        display_order: i,
        image_url: v.image_url ?? null,
      }).eq('id', v.id)
    } else if (!v.id && !v._delete && v.name.trim()) {
      await admin.from('product_variants').insert({
        product_id: productId,
        name: v.name.trim(),
        price: parseFloat(v.price) || 0,
        stock: parseInt(v.stock, 10) || 0,
        display_order: i,
        is_active: true,
        image_url: v.image_url ?? null,
      })
    }
  }
}

async function upsertOptions(
  admin: ReturnType<typeof createAdminClient>,
  productId: string,
  options: OptionRow[],
) {
  for (let i = 0; i < options.length; i++) {
    const opt = options[i]
    if (opt._delete && opt.id) {
      await admin.from('product_options').delete().eq('id', opt.id)
      continue
    }

    if (!opt.name?.trim()) continue

    const maxSel = Math.max(1, parseInt(String(opt.max_selections ?? 1), 10) || 1)
    const isReq = opt.is_required !== false

    let optionId = opt.id

    if (optionId) {
      await admin
        .from('product_options')
        .update({
          name: opt.name.trim(),
          display_order: i,
          max_selections: maxSel,
          is_required: isReq,
        })
        .eq('id', optionId)
    } else {
      const { data: inserted } = await admin
        .from('product_options')
        .insert({
          product_id: productId,
          name: opt.name.trim(),
          display_order: i,
          max_selections: maxSel,
          is_required: isReq,
        })
        .select('id')
        .single()
      optionId = inserted?.id
    }

    if (!optionId) continue

    for (let j = 0; j < opt.values.length; j++) {
      const val = opt.values[j]
      if (val._delete && val.id) {
        await admin.from('product_option_values').delete().eq('id', val.id)
        continue
      }
      if (!val.name?.trim()) continue

      const payload = {
        name: val.name.trim(),
        extra_price: parseFloat(val.extra_price) || 0,
        display_order: j,
        image_url: val.image_url ?? null,
      }

      if (val.id) {
        await admin.from('product_option_values').update(payload).eq('id', val.id)
      } else {
        await admin
          .from('product_option_values')
          .insert({ option_id: optionId, is_active: true, ...payload })
      }
    }
  }
}

export async function uploadVariantImage(
  formData: FormData,
): Promise<{ url: string } | { error: string }> {
  await assertAdmin()
  const admin = createAdminClient()
  const file = formData.get('file') as File | null
  if (!file || file.size === 0) return { error: 'Sin archivo' }
  const ext = file.name.split('.').pop() ?? 'jpg'
  const fileName = `variant-${Date.now()}.${ext}`
  const { data, error } = await admin.storage
    .from('products')
    .upload(fileName, file, { contentType: file.type, upsert: true })
  if (error || !data) return { error: error?.message ?? 'Error al subir' }
  const { data: { publicUrl } } = admin.storage.from('products').getPublicUrl(data.path)
  return { url: publicUrl }
}

export async function createProduct(formData: FormData) {
  const { supabase } = await assertAdmin()
  const admin = createAdminClient()

  const imageFile = formData.get('image') as File | null
  let image_url: string | null = null

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const fileName = `${Date.now()}.${ext}`
    const { data: uploaded } = await supabase.storage
      .from('products')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: true })

    if (uploaded) {
      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  const boxExclusiveId = (formData.get('box_exclusive_id') as string) || null

  const { data: newProduct } = await supabase.from('products').insert({
    category_id: formData.get('category_id') as string || null,
    slug: formData.get('slug') as string,
    name: formData.get('name') as string,
    description: formData.get('description') as string,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string, 10),
    badge: (formData.get('badge') as string) || null,
    image_url,
    is_featured: formData.get('is_featured') === 'on',
    is_active: true,
    ...(boxExclusiveId ? { box_exclusive_id: boxExclusiveId } : {}),
  }).select('id').single()

  if (newProduct) {
    const variantsRaw = formData.get('variants') as string
    const variants: VariantRow[] = variantsRaw ? JSON.parse(variantsRaw) : []
    await upsertVariants(admin, newProduct.id, variants)

    const optionsRaw = formData.get('options') as string
    const options: OptionRow[] = optionsRaw ? JSON.parse(optionsRaw) : []
    await upsertOptions(admin, newProduct.id, options)
  }

  if (boxExclusiveId) {
    revalidatePath(`/admin/boxes/${boxExclusiveId}`)
    redirect(`/admin/boxes/${boxExclusiveId}`)
  }

  revalidatePath('/admin/productos')
  redirect('/admin/productos')
}

export async function updateProduct(id: string, formData: FormData) {
  const { supabase } = await assertAdmin()
  const admin = createAdminClient()

  const imageFile = formData.get('image') as File | null
  let image_url: string | undefined

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()
    const fileName = `${Date.now()}.${ext}`
    const { data: uploaded } = await supabase.storage
      .from('products')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: true })

    if (uploaded) {
      const { data: { publicUrl } } = supabase.storage
        .from('products')
        .getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  await supabase.from('products').update({
    category_id: formData.get('category_id') as string || null,
    slug: formData.get('slug') as string,
    name: formData.get('name') as string,
    description: formData.get('description') as string,
    price: parseFloat(formData.get('price') as string),
    stock: parseInt(formData.get('stock') as string, 10),
    badge: (formData.get('badge') as string) || null,
    is_featured: formData.get('is_featured') === 'on',
    ...(image_url ? { image_url } : {}),
  }).eq('id', id)

  const variantsRaw = formData.get('variants') as string
  const variants: VariantRow[] = variantsRaw ? JSON.parse(variantsRaw) : []
  await upsertVariants(admin, id, variants)

  const optionsRaw = formData.get('options') as string
  const options: OptionRow[] = optionsRaw ? JSON.parse(optionsRaw) : []
  await upsertOptions(admin, id, options)

  revalidatePath('/admin/productos')
  revalidatePath('/colecciones')
  revalidatePath('/', 'layout')
  redirect('/admin/productos')
}

export async function deleteProduct(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('products').update({ is_active: false }).eq('id', id)
  revalidatePath('/admin/productos')
}

export async function updateOrderStatus(orderId: string, status: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('orders').update({ status }).eq('id', orderId)
  revalidatePath('/admin/pedidos')
}

export async function permanentDeleteProduct(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('products').delete().eq('id', id)
  revalidatePath('/admin/productos')
}

export async function bulkUpdateProducts(ids: string[], action: 'activate' | 'deactivate') {
  if (!ids.length) return
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('products').update({ is_active: action === 'activate' }).in('id', ids)
  revalidatePath('/admin/productos')
}

export async function bulkDeleteProducts(ids: string[]) {
  if (!ids.length) return
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('products').delete().in('id', ids)
  revalidatePath('/admin/productos')
}
