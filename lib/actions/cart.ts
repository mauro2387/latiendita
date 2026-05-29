'use server'

import { createClient } from '@/lib/supabase/server'

export interface SelectedOption {
  option_id: string
  option_name: string
  value_id: string
  value_name: string
  extra_price: number
}

export interface BoxContentItem {
  product_id: string
  product_name: string
  product_image: string | null
  variant_id: string | null
  variant_name: string | null
  selected_options: SelectedOption[]
  quantity: number
  unit_price: number
}

function canonicalizeOptions(options: SelectedOption[] | null | undefined): SelectedOption[] {
  if (!options || options.length === 0) return []
  return options
    .slice()
    .sort((a, b) => a.option_id.localeCompare(b.option_id))
    .map((o) => ({
      option_id: o.option_id,
      option_name: o.option_name,
      value_id: o.value_id,
      value_name: o.value_name,
      extra_price: Number(o.extra_price) || 0,
    }))
}

export async function addToCart(
  productId: string,
  quantity = 1,
  variantId?: string | null,
  selectedOptions?: SelectedOption[] | null,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Debés iniciar sesión para agregar al carrito' }

  const options = canonicalizeOptions(selectedOptions)

  let query = supabase
    .from('cart_items')
    .select('id, quantity')
    .eq('user_id', user.id)
    .eq('product_id', productId)
    .eq('selected_options', JSON.stringify(options))

  if (variantId) {
    query = query.eq('variant_id', variantId)
  } else {
    query = query.is('variant_id', null)
  }

  const { data: existing } = await query.maybeSingle()

  if (existing) {
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity: existing.quantity + quantity })
      .eq('id', existing.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase
      .from('cart_items')
      .insert({
        user_id: user.id,
        product_id: productId,
        quantity,
        selected_options: options,
        ...(variantId ? { variant_id: variantId } : {}),
      })
    if (error) return { error: error.message }
  }

  return { success: true }
}

export async function addBoxToCart(
  boxTemplateId: string,
  contents: BoxContentItem[],
  unitPrice: number,
  quantity = 1,
) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'Debés iniciar sesión para agregar al carrito' }
  if (!contents || contents.length === 0) {
    return { error: 'El box está vacío' }
  }

  const { error } = await supabase.from('cart_items').insert({
    user_id: user.id,
    product_id: null,
    box_template_id: boxTemplateId,
    box_contents: contents,
    box_unit_price: unitPrice,
    quantity,
    selected_options: [],
  })

  if (error) return { error: error.message }
  return { success: true }
}

export async function removeFromCart(cartItemId: string) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'No autenticado' }

  const { error } = await supabase
    .from('cart_items')
    .delete()
    .eq('id', cartItemId)
    .eq('user_id', user.id)

  if (error) return { error: error.message }
  return { success: true }
}

export async function updateCartQuantity(cartItemId: string, quantity: number) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return { error: 'No autenticado' }

  if (quantity <= 0) {
    const { error } = await supabase
      .from('cart_items')
      .delete()
      .eq('id', cartItemId)
      .eq('user_id', user.id)
    if (error) return { error: error.message }
  } else {
    const { error } = await supabase
      .from('cart_items')
      .update({ quantity })
      .eq('id', cartItemId)
      .eq('user_id', user.id)
    if (error) return { error: error.message }
  }

  return { success: true }
}

export async function clearCart(userId: string) {
  const supabase = await createClient()
  await supabase.from('cart_items').delete().eq('user_id', userId)
}

export async function getCart() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) return []

  const { data } = await supabase
    .from('cart_items')
    .select(`
      id,
      quantity,
      variant_id,
      selected_options,
      box_template_id,
      box_contents,
      box_unit_price,
      products (
        id,
        name,
        price,
        image_url,
        slug,
        stock
      ),
      product_variants (
        id,
        name,
        price,
        stock
      ),
      box_templates (
        id,
        slug,
        name,
        image_url
      )
    `)
    .eq('user_id', user.id)
    .order('created_at', { ascending: true })

  return data ?? []
}
