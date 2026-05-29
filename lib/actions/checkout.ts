'use server'

import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { getMPClient, Preference } from '@/lib/mercadopago/client'
import { clearCart } from './cart'
import { validateCoupon } from './coupons'
import { getBankSettings } from './bank'
import { sendOrderConfirmation, sendAdminOrderNotification } from '@/lib/email'
import type { OrderEmailData } from '@/lib/email/templates'

interface ShippingAddress {
  street: string
  city: string
  department: string
  zip: string
}

interface CreateOrderParams {
  shippingAddress: ShippingAddress | null
  notes: string
  deliveryType: 'local' | 'departamental' | 'retiro'
  customerEmail: string
  secondaryEmail?: string
  customerPhone?: string
  customerPhoneCountry?: string
  couponCode?: string
  shippingCost: number
  paymentMethod: 'mercadopago' | 'cash' | 'transfer'
}

export async function createOrder(params: CreateOrderParams) {
  try {
    return await _createOrder(params)
  } catch (err) {
    console.error('[createOrder] CAUGHT:', err)
    console.error('[createOrder] err keys:', err && typeof err === 'object' ? Object.keys(err) : 'n/a')
    console.error('[createOrder] err stack:', err instanceof Error ? err.stack : 'no stack')
    console.error('[createOrder] err message:', err instanceof Error ? err.message : String(err))
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

async function _createOrder({
  shippingAddress,
  notes,
  deliveryType,
  customerEmail,
  secondaryEmail,
  customerPhone,
  customerPhoneCountry,
  couponCode,
  shippingCost,
  paymentMethod,
}: CreateOrderParams) {
  if (deliveryType === 'departamental' && paymentMethod === 'cash') {
    return { error: 'El pago en efectivo no está disponible para envíos a otro departamento' }
  }

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/login')

  const { data: cartItems } = await supabase
    .from('cart_items')
    .select(`
      id, quantity, variant_id, selected_options,
      box_template_id, box_contents, box_unit_price,
      products (id, name, price, image_url),
      product_variants (id, name, price),
      box_templates (id, name, image_url)
    `)
    .eq('user_id', user.id)

  if (!cartItems || cartItems.length === 0) {
    return { error: 'El carrito está vacío' }
  }

  const subtotal = cartItems.reduce((sum, item) => {
    if (item.box_template_id) {
      return sum + (Number(item.box_unit_price) || 0) * item.quantity
    }
    const variant = item.product_variants as unknown as { price: number } | null
    const base = variant?.price ?? (item.products as unknown as { price: number }).price
    const opts = (item.selected_options as unknown as { extra_price: number }[] | null) ?? []
    const extra = opts.reduce((s, o) => s + (Number(o.extra_price) || 0), 0)
    return sum + (base + extra) * item.quantity
  }, 0)

  // Validar y aplicar cupón
  let discountAmount = 0
  let couponId: string | null = null

  if (couponCode?.trim()) {
    const couponResult = await validateCoupon(couponCode, subtotal)
    if (couponResult.valid && couponResult.coupon) {
      discountAmount = couponResult.discountAmount ?? 0
      couponId = couponResult.coupon.id

      // Incrementar contador de usos
      const admin = createAdminClient()
      await admin.rpc('increment_coupon_uses', { coupon_id: couponId })
    }
  }

  const total = subtotal + shippingCost - discountAmount

  const { data: order, error: orderError } = await supabase
    .from('orders')
    .insert({
      user_id: user.id,
      total,
      shipping_address: shippingAddress,
      notes: notes || null,
      status: 'pending',
      customer_email: customerEmail,
      secondary_email: secondaryEmail || null,
      customer_phone: customerPhone || null,
      customer_phone_country: customerPhone ? (customerPhoneCountry || null) : null,
      delivery_type: deliveryType,
      shipping_cost: shippingCost,
      coupon_id: couponId,
      discount_amount: discountAmount,
      payment_method: paymentMethod,
    })
    .select()
    .single()

  if (orderError || !order) return { error: 'Error al crear el pedido' }

  const orderItems = cartItems.map((item) => {
    if (item.box_template_id) {
      const template = item.box_templates as unknown as { id: string; name: string; image_url: string | null }
      const unitPrice = Number(item.box_unit_price) || 0
      return {
        order_id: order.id,
        product_id: null,
        product_name: template?.name ?? 'Box personalizado',
        product_image: template?.image_url ?? null,
        variant_name: null,
        selected_options: [],
        box_template_id: item.box_template_id,
        box_contents: item.box_contents ?? [],
        box_name: template?.name ?? 'Box personalizado',
        box_image: template?.image_url ?? null,
        quantity: item.quantity,
        unit_price: unitPrice,
        total: unitPrice * item.quantity,
      }
    }

    const product = item.products as unknown as { id: string; name: string; price: number; image_url: string }
    const variant = item.product_variants as unknown as { name: string; price: number } | null
    const opts = (item.selected_options as unknown as {
      option_id: string
      option_name: string
      value_id: string
      value_name: string
      extra_price: number
    }[] | null) ?? []
    const extra = opts.reduce((s, o) => s + (Number(o.extra_price) || 0), 0)
    const base = variant?.price ?? product.price
    const unitPrice = base + extra
    return {
      order_id: order.id,
      product_id: product.id,
      product_name: product.name,
      product_image: product.image_url,
      variant_name: variant?.name ?? null,
      selected_options: opts,
      quantity: item.quantity,
      unit_price: unitPrice,
      total: unitPrice * item.quantity,
    }
  })

  await supabase.from('order_items').insert(orderItems)

  if (paymentMethod === 'cash' || paymentMethod === 'transfer') {
    await clearCart(user.id)
  }

  // ── Enviar emails de confirmación (fire-and-forget) ──────────────────────
  try {
    const { data: profile } = await supabase
      .from('profiles')
      .select('full_name, phone')
      .eq('id', user.id)
      .maybeSingle()

    let bankSettings: Awaited<ReturnType<typeof getBankSettings>> | undefined
    if (paymentMethod === 'transfer') {
      bankSettings = await getBankSettings()
    }

    const emailItems: OrderEmailData['items'] = orderItems.map((i) => ({
      product_name: i.product_name,
      variant_name: i.variant_name ?? null,
      quantity: i.quantity,
      unit_price: i.unit_price,
      total: i.total,
    }))

    const emailData: OrderEmailData = {
      orderId: order.id,
      customerName: profile?.full_name ?? undefined,
      customerEmail,
      items: emailItems,
      subtotal,
      shippingCost,
      discountAmount,
      total,
      deliveryType,
      shippingAddress: shippingAddress ?? null,
      paymentMethod,
      notes: notes || null,
      bankName: bankSettings?.bank_name ?? null,
      bankAccountHolder: bankSettings?.account_holder ?? null,
      bankAccountNumber: bankSettings?.account_number ?? null,
      bankBSB: bankSettings?.branch ?? null,
      bankInstructions: bankSettings?.instructions ?? null,
    }

    void sendOrderConfirmation(emailData, secondaryEmail ? [secondaryEmail] : [])
    void sendAdminOrderNotification(emailData)
  } catch (emailErr) {
    console.error('[checkout] email send error (non-fatal):', emailErr)
  }

  return { orderId: order.id, total, paymentMethod }
}

export async function createMercadoPagoPreference(orderId: string) {
  try {
    return await _createMP(orderId)
  } catch (err) {
    console.error('[createMP] CAUGHT:', err)
    console.error('[createMP] err keys:', err && typeof err === 'object' ? Object.keys(err) : 'n/a')
    console.error('[createMP] err stack:', err instanceof Error ? err.stack : 'no stack')
    console.error('[createMP] err message:', err instanceof Error ? err.message : String(err))
    return { error: err instanceof Error ? err.message : 'Unknown error' }
  }
}

async function _createMP(orderId: string) {
  const supabase = await createClient()

  const { data: order } = await supabase
    .from('orders')
    .select(`*, order_items (*)`)
    .eq('id', orderId)
    .single()

  if (!order) return { error: 'Pedido no encontrado' }

  const mpClient = getMPClient()
  const preference = new Preference(mpClient)

  const items: { title: string; unit_price: number; quantity: number; currency_id: string }[] =
    order.order_items.map((item: { product_name: string; unit_price: number; quantity: number }) => ({
      title: item.product_name,
      unit_price: item.unit_price,
      quantity: item.quantity,
      currency_id: 'UYU',
    }))

  // Agregar costo de envío como ítem si aplica
  if (order.shipping_cost > 0) {
    items.push({
      title: 'Costo de envío',
      unit_price: order.shipping_cost,
      quantity: 1,
      currency_id: 'UYU',
    })
  }

  // Aplicar descuento si hay cupón
  if (order.discount_amount > 0) {
    items.push({
      title: 'Descuento cupón',
      unit_price: -order.discount_amount,
      quantity: 1,
      currency_id: 'UYU',
    })
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL

  const { id: preferenceId, init_point } = await preference.create({
    body: {
      items,
      external_reference: orderId,
      back_urls: {
        success: `${appUrl}/pedido/exito?order_id=${orderId}`,
        pending: `${appUrl}/pedido/pendiente?order_id=${orderId}`,
        failure: `${appUrl}/pedido/error?order_id=${orderId}`,
      },
      auto_return: 'approved',
      notification_url: `${appUrl}/api/webhooks/mercadopago`,
    },
  })

  await supabase
    .from('orders')
    .update({ mp_preference_id: preferenceId })
    .eq('id', orderId)

  const { data: { user } } = await supabase.auth.getUser()
  if (user) await clearCart(user.id)

  return { init_point }
}
