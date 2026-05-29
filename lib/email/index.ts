'use server'

import { Resend } from 'resend'
import {
  orderConfirmationHtml,
  adminOrderNotificationHtml,
  welcomeEmailHtml,
  type OrderEmailData,
} from './templates'

const FROM = process.env.RESEND_FROM_EMAIL ?? 'La Tiendita <onboarding@resend.dev>'
const ADMIN_EMAIL = process.env.ADMIN_NOTIFICATION_EMAIL ?? ''

// Inicialización perezosa para no romper el build cuando RESEND_API_KEY no está seteada.
// Si no hay clave, los envíos se vuelven no-op y queda log en server.
let _resend: Resend | null = null
function getResend(): Resend | null {
  if (_resend) return _resend
  const key = process.env.RESEND_API_KEY
  if (!key) return null
  _resend = new Resend(key)
  return _resend
}

// ─── Order emails ────────────────────────────────────────────────────────────

export async function sendOrderConfirmation(
  data: OrderEmailData,
  extraEmails: string[] = [],
) {
  const to = [data.customerEmail, ...extraEmails].filter(Boolean)
  if (!to.length) return

  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY no seteada — sendOrderConfirmation omitido')
    return
  }

  try {
    await resend.emails.send({
      from: FROM,
      to,
      subject: `Pedido #${data.orderId.slice(0, 8).toUpperCase()} recibido — La Tiendita`,
      html: orderConfirmationHtml(data),
    })
  } catch (err) {
    console.error('[email] sendOrderConfirmation failed:', err)
  }
}

export async function sendAdminOrderNotification(data: OrderEmailData) {
  if (!ADMIN_EMAIL) return

  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY no seteada — sendAdminOrderNotification omitido')
    return
  }

  try {
    await resend.emails.send({
      from: FROM,
      to: ADMIN_EMAIL,
      subject: `Nuevo pedido #${data.orderId.slice(0, 8).toUpperCase()} — ${data.paymentMethod}`,
      html: adminOrderNotificationHtml(data),
    })
  } catch (err) {
    console.error('[email] sendAdminOrderNotification failed:', err)
  }
}

// ─── Auth emails ─────────────────────────────────────────────────────────────

export async function sendWelcomeEmail(email: string, name?: string) {
  const resend = getResend()
  if (!resend) {
    console.warn('[email] RESEND_API_KEY no seteada — sendWelcomeEmail omitido')
    return
  }

  try {
    await resend.emails.send({
      from: FROM,
      to: email,
      subject: '¡Bienvenida a La Tiendita!',
      html: welcomeEmailHtml(name),
    })
  } catch (err) {
    console.error('[email] sendWelcomeEmail failed:', err)
  }
}
