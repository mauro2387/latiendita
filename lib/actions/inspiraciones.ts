'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// ─── Types ────────────────────────────────────────────────────────────────────

export interface Inspiracion {
  id: string
  slug: string
  title: string
  description: string | null
  image_url: string
  image_alt: string | null
  category: string | null
  tags: string[]
  is_published: boolean
  display_order: number
  created_at: string
  updated_at: string
}

// ─── Auth guard ───────────────────────────────────────────────────────────────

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
  return supabase
}

// ─── Public reads ─────────────────────────────────────────────────────────────

export async function getPublishedInspiraciones(
  limit = 40,
  category?: string
): Promise<Inspiracion[]> {
  const admin = createAdminClient()
  let q = admin
    .from('inspiraciones')
    .select('*')
    .eq('is_published', true)
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
    .limit(limit)

  if (category) q = q.eq('category', category)

  const { data } = await q
  return (data ?? []) as Inspiracion[]
}

export async function getInspiracionBySlug(slug: string): Promise<Inspiracion | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('inspiraciones')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()
  return (data ?? null) as Inspiracion | null
}

export async function getPublishedCategories(): Promise<string[]> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('inspiraciones')
    .select('category')
    .eq('is_published', true)
    .not('category', 'is', null)
  const unique = [...new Set((data ?? []).map((r: { category: string | null }) => r.category).filter(Boolean) as string[])]
  return unique.sort()
}

// ─── Admin reads ──────────────────────────────────────────────────────────────

export async function getAllInspiracionesAdmin(): Promise<Inspiracion[]> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('inspiraciones')
    .select('*')
    .order('display_order', { ascending: true })
    .order('created_at', { ascending: false })
  return (data ?? []) as Inspiracion[]
}

export async function getInspiracionByIdAdmin(id: string): Promise<Inspiracion | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('inspiraciones')
    .select('*')
    .eq('id', id)
    .single()
  return (data ?? null) as Inspiracion | null
}

// ─── Upload helper ────────────────────────────────────────────────────────────

async function uploadImageFromUrl(
  supabase: Awaited<ReturnType<typeof assertAdmin>>,
  imageUrl: string
): Promise<string> {
  // If it's already a Supabase URL or external URL, return as-is
  return imageUrl
}

// ─── Mutations ────────────────────────────────────────────────────────────────

export async function createInspiracion(formData: FormData) {
  const supabase = await assertAdmin()
  const admin = createAdminClient()

  // Handle image upload
  const imageFile = formData.get('image_file') as File | null
  let image_url = (formData.get('image_url') as string) || ''

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { data: uploaded } = await supabase.storage
      .from('inspiraciones')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: false })
    if (uploaded) {
      const { data: { publicUrl } } = supabase.storage.from('inspiraciones').getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  if (!image_url) {
    throw new Error('Se requiere una imagen')
  }

  const tags = ((formData.get('tags') as string) ?? '')
    .split(',').map((t) => t.trim()).filter(Boolean)

  const isPublished = formData.get('is_published') === 'on'

  await admin.from('inspiraciones').insert({
    slug:          formData.get('slug') as string,
    title:         formData.get('title') as string,
    description:   (formData.get('description') as string) || null,
    image_url,
    image_alt:     (formData.get('image_alt') as string) || null,
    category:      (formData.get('category') as string) || null,
    tags,
    display_order: parseInt(formData.get('display_order') as string, 10) || 0,
    is_published:  isPublished,
  })

  revalidatePath('/inspiraciones')
  revalidatePath('/admin/inspiraciones')
  redirect('/admin/inspiraciones')
}

export async function updateInspiracion(id: string, formData: FormData) {
  const supabase = await assertAdmin()
  const admin = createAdminClient()

  const imageFile = formData.get('image_file') as File | null
  let image_url: string | undefined = (formData.get('image_url') as string) || undefined

  if (imageFile && imageFile.size > 0) {
    const ext = imageFile.name.split('.').pop()?.toLowerCase() ?? 'jpg'
    const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${ext}`
    const { data: uploaded } = await supabase.storage
      .from('inspiraciones')
      .upload(fileName, imageFile, { contentType: imageFile.type, upsert: false })
    if (uploaded) {
      const { data: { publicUrl } } = supabase.storage.from('inspiraciones').getPublicUrl(uploaded.path)
      image_url = publicUrl
    }
  }

  const tags = ((formData.get('tags') as string) ?? '')
    .split(',').map((t) => t.trim()).filter(Boolean)

  const isPublished = formData.get('is_published') === 'on'

  const payload: Record<string, unknown> = {
    slug:          formData.get('slug') as string,
    title:         formData.get('title') as string,
    description:   (formData.get('description') as string) || null,
    image_alt:     (formData.get('image_alt') as string) || null,
    category:      (formData.get('category') as string) || null,
    tags,
    display_order: parseInt(formData.get('display_order') as string, 10) || 0,
    is_published:  isPublished,
  }

  if (image_url !== undefined) payload.image_url = image_url

  await admin.from('inspiraciones').update(payload).eq('id', id)

  revalidatePath('/inspiraciones')
  revalidatePath('/admin/inspiraciones')
  redirect('/admin/inspiraciones')
}

export async function toggleInspiracionPublished(id: string, currentValue: boolean) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('inspiraciones').update({ is_published: !currentValue }).eq('id', id)
  revalidatePath('/inspiraciones')
  revalidatePath('/admin/inspiraciones')
}

export async function deleteInspiracion(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('inspiraciones').delete().eq('id', id)
  revalidatePath('/inspiraciones')
  revalidatePath('/admin/inspiraciones')
}
