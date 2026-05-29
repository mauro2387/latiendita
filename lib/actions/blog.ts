'use server'

import { revalidatePath } from 'next/cache'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

// ─── Types ───────────────────────────────────────────────────────────────────

export interface BlogBlock {
  id?: string
  type: string
  data: Record<string, unknown>
}

export interface BlogPost {
  id: string
  slug: string
  title: string
  excerpt: string | null
  blocks: BlogBlock[]
  cover_url: string | null
  cover_alt: string | null
  author: string
  tags: string[]
  read_time: number
  seo_title: string | null
  seo_description: string | null
  is_published: boolean
  published_at: string | null
  created_at: string
  updated_at: string
}

// ─── Guard ───────────────────────────────────────────────────────────────────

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

// ─── Public reads (use admin client to bypass RLS for drafts in admin) ───────

export async function getPublishedPosts(limit = 20, offset = 0, tag?: string): Promise<BlogPost[]> {
  const admin = createAdminClient()
  let query = admin
    .from('blog_posts')
    .select('*')
    .eq('is_published', true)
    .order('published_at', { ascending: false })
    .range(offset, offset + limit - 1)

  if (tag) query = query.contains('tags', [tag])

  const { data } = await query
  return (data ?? []) as BlogPost[]
}

export async function getPostBySlug(slug: string): Promise<BlogPost | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('blog_posts')
    .select('*')
    .eq('slug', slug)
    .eq('is_published', true)
    .single()
  return (data ?? null) as BlogPost | null
}

// ─── Admin reads ─────────────────────────────────────────────────────────────

export async function getAllPostsAdmin(): Promise<BlogPost[]> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('blog_posts')
    .select('*')
    .order('created_at', { ascending: false })
  return (data ?? []) as BlogPost[]
}

export async function getPostByIdAdmin(id: string): Promise<BlogPost | null> {
  const admin = createAdminClient()
  const { data } = await admin
    .from('blog_posts')
    .select('*')
    .eq('id', id)
    .single()
  return (data ?? null) as BlogPost | null
}

// ─── Server Actions ───────────────────────────────────────────────────────────

async function uploadCoverFromForm(
  supabase: Awaited<ReturnType<typeof assertAdmin>>,
  coverFile: File
): Promise<string | null> {
  const ext = coverFile.name.split('.').pop()?.toLowerCase() ?? 'jpg'
  const fileName = `${Date.now()}.${ext}`
  const { data: uploaded } = await supabase.storage
    .from('blog')
    .upload(fileName, coverFile, { contentType: coverFile.type, upsert: true })
  if (!uploaded) return null
  const { data: { publicUrl } } = supabase.storage.from('blog').getPublicUrl(uploaded.path)
  return publicUrl
}

export async function createBlogPost(formData: FormData) {
  const supabase = await assertAdmin()

  // cover_url can come as either a URL string (uploaded via API) or a raw file
  let cover_url: string | null = (formData.get('cover_url') as string) || null
  const coverFile = formData.get('cover') as File | null
  if (coverFile && coverFile.size > 0) {
    cover_url = await uploadCoverFromForm(supabase, coverFile)
  }

  const tags = ((formData.get('tags') as string) ?? '')
    .split(',').map((t) => t.trim()).filter(Boolean)

  const blocksRaw = (formData.get('blocks') as string) ?? '[]'
  const blocks: BlogBlock[] = JSON.parse(blocksRaw)

  const isPublished = formData.get('is_published') === 'on'

  await supabase.from('blog_posts').insert({
    slug:            formData.get('slug') as string,
    title:           formData.get('title') as string,
    excerpt:         (formData.get('excerpt') as string) || null,
    blocks,
    cover_url,
    cover_alt:       (formData.get('cover_alt') as string) || null,
    author:          (formData.get('author') as string) || 'La Tiendita',
    tags,
    read_time:       parseInt(formData.get('read_time') as string, 10) || 5,
    seo_title:       (formData.get('seo_title') as string) || null,
    seo_description: (formData.get('seo_description') as string) || null,
    is_published:    isPublished,
    published_at:    isPublished ? new Date().toISOString() : null,
  })

  revalidatePath('/blog')
  revalidatePath('/admin/blog')
  redirect('/admin/blog')
}

export async function updateBlogPost(id: string, formData: FormData) {
  const supabase = await assertAdmin()

  // cover_url can come as either a URL string (uploaded via API) or a raw file
  let cover_url: string | undefined = (formData.get('cover_url') as string) || undefined
  const coverFile = formData.get('cover') as File | null
  if (coverFile && coverFile.size > 0) {
    cover_url = (await uploadCoverFromForm(supabase, coverFile)) ?? undefined
  }

  const tags = ((formData.get('tags') as string) ?? '')
    .split(',').map((t) => t.trim()).filter(Boolean)

  const blocksRaw = (formData.get('blocks') as string) ?? '[]'
  const blocks: BlogBlock[] = JSON.parse(blocksRaw)

  const isPublished = formData.get('is_published') === 'on'

  const payload: Record<string, unknown> = {
    slug:            formData.get('slug') as string,
    title:           formData.get('title') as string,
    excerpt:         (formData.get('excerpt') as string) || null,
    blocks,
    cover_alt:       (formData.get('cover_alt') as string) || null,
    author:          (formData.get('author') as string) || 'La Tiendita',
    tags,
    read_time:       parseInt(formData.get('read_time') as string, 10) || 5,
    seo_title:       (formData.get('seo_title') as string) || null,
    seo_description: (formData.get('seo_description') as string) || null,
    is_published:    isPublished,
  }

  payload.cover_url = cover_url ?? null

  if (isPublished) {
    const admin = createAdminClient()
    const { data: existing } = await admin
      .from('blog_posts').select('published_at, is_published').eq('id', id).single()
    if (existing && !existing.is_published && !existing.published_at) {
      payload.published_at = new Date().toISOString()
    }
  }

  await supabase.from('blog_posts').update(payload).eq('id', id)

  revalidatePath('/blog')
  revalidatePath('/admin/blog')
  redirect('/admin/blog')
}

export async function toggleBlogPostPublished(id: string, currentValue: boolean) {
  await assertAdmin()
  const admin = createAdminClient()

  const updatePayload: Record<string, unknown> = { is_published: !currentValue }
  if (!currentValue) {
    // Publishing: check if published_at is already set
    const { data } = await admin.from('blog_posts').select('published_at').eq('id', id).single()
    if (!data?.published_at) updatePayload.published_at = new Date().toISOString()
  }

  await admin.from('blog_posts').update(updatePayload).eq('id', id)
  revalidatePath('/blog')
  revalidatePath('/admin/blog')
}

export async function deleteBlogPost(id: string) {
  await assertAdmin()
  const admin = createAdminClient()
  await admin.from('blog_posts').delete().eq('id', id)
  revalidatePath('/blog')
  revalidatePath('/admin/blog')
}
