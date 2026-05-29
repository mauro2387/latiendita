'use server'

import { revalidatePath } from 'next/cache'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

async function assertAdmin() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return { error: 'No autenticado' as const }
  const { data: profile } = await supabase
    .from('profiles')
    .select('role')
    .eq('id', user.id)
    .single()
  if (profile?.role !== 'admin') return { error: 'Sin permisos' as const }
  return { ok: true as const }
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
}

export async function createCategory(formData: FormData) {
  const guard = await assertAdmin()
  if ('error' in guard) return guard

  const name = ((formData.get('name') as string) ?? '').trim()
  const slugRaw = ((formData.get('slug') as string) ?? '').trim()
  const description = ((formData.get('description') as string) ?? '').trim() || null

  if (!name) return { error: 'El nombre es obligatorio' }

  const slug = slugify(slugRaw || name)
  if (!slug) return { error: 'Slug inválido' }

  const admin = createAdminClient()
  const { error } = await admin.from('categories').insert({
    name,
    slug,
    description,
    display_order: 999,
  })

  if (error) {
    if (error.code === '23505') return { error: 'Ya existe una categoría con ese slug' }
    return { error: error.message }
  }

  revalidatePath('/admin/categorias')
  revalidatePath('/admin/productos')
  revalidatePath('/colecciones')
  return { ok: true }
}

export async function updateCategory(id: string, formData: FormData) {
  const guard = await assertAdmin()
  if ('error' in guard) return guard

  const name = ((formData.get('name') as string) ?? '').trim()
  const slugRaw = ((formData.get('slug') as string) ?? '').trim()
  const description = ((formData.get('description') as string) ?? '').trim() || null

  if (!name) return { error: 'El nombre es obligatorio' }
  const slug = slugify(slugRaw || name)
  if (!slug) return { error: 'Slug inválido' }

  const admin = createAdminClient()
  const { error } = await admin
    .from('categories')
    .update({ name, slug, description })
    .eq('id', id)

  if (error) {
    if (error.code === '23505') return { error: 'Ya existe una categoría con ese slug' }
    return { error: error.message }
  }

  revalidatePath('/admin/categorias')
  revalidatePath('/admin/productos')
  revalidatePath('/colecciones')
  return { ok: true }
}

export async function deleteCategory(id: string) {
  const guard = await assertAdmin()
  if ('error' in guard) return guard

  const admin = createAdminClient()
  const { error } = await admin.from('categories').delete().eq('id', id)

  if (error) return { error: error.message }

  revalidatePath('/admin/categorias')
  revalidatePath('/admin/productos')
  revalidatePath('/colecciones')
  return { ok: true }
}
