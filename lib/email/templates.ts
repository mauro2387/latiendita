// Inline-styled HTML email templates for La Tiendita
// All styles must be inline for maximum email client compatibility

function layout(title: string, body: string): string {
  return `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
</head>
<body style="margin:0;padding:0;background:#f5f0ea;font-family:Georgia,serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f5f0ea;padding:40px 0;">
    <tr>
      <td align="center">
        <table width="600" cellpadding="0" cellspacing="0" style="max-width:600px;width:100%;background:#fdf8f4;border:1px solid #ebcda8;border-radius:4px;overflow:hidden;">
          <!-- Header -->
          <tr>
            <td style="background:#0c1014;padding:28px 40px;text-align:center;">
              <p style="margin:0;font-family:Georgia,serif;font-size:22px;letter-spacing:0.12em;color:#ebcda8;text-transform:uppercase;">La Tiendita</p>
            </td>
          </tr>
          <!-- Body -->
          <tr>
            <td style="padding:40px;">
              ${body}
            </td>
          </tr>
          <!-- Footer -->
          <tr>
            <td style="background:#f5f0ea;padding:24px 40px;text-align:center;border-top:1px solid #ebcda8;">
              <p style="margin:0;font-family:Arial,sans-serif;font-size:12px;color:#a79f99;">
                © ${new Date().getFullYear()} La Tiendita — Uruguay<br/>
                <a href="${process.env.NEXT_PUBLIC_APP_URL ?? ''}" style="color:#665e57;text-decoration:none;">latiendita.uy</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`
}

// ─── Helpers ────────────────────────────────────────────────────────────────

function formatPrice(n: number): string {
  return `$${n.toLocaleString('es-UY', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}`
}

function badge(label: string, bg: string, color: string): string {
  return `<span style="display:inline-block;background:${bg};color:${color};font-family:Arial,sans-serif;font-size:11px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;padding:4px 10px;border-radius:2px;">${label}</span>`
}

function divider(): string {
  return `<tr><td style="padding:4px 0;"><hr style="border:none;border-top:1px solid #ebcda8;margin:0;" /></td></tr>`
}

function rowKV(label: string, value: string, bold = false): string {
  return `
  <tr>
    <td style="font-family:Arial,sans-serif;font-size:13px;color:#665e57;padding:6px 0;">${label}</td>
    <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;text-align:right;padding:6px 0;${bold ? 'font-weight:700;' : ''}">${value}</td>
  </tr>`
}

// ─── Order Confirmation (for customer) ─────────────────────────────────────

export interface OrderEmailData {
  orderId: string
  customerName?: string
  customerEmail: string
  items: Array<{
    product_name: string
    variant_name?: string | null
    quantity: number
    unit_price: number
    total: number
  }>
  subtotal: number
  shippingCost: number
  discountAmount: number
  total: number
  deliveryType: 'local' | 'departamental' | 'retiro'
  shippingAddress?: {
    street?: string
    city?: string
    department?: string
  } | null
  paymentMethod: 'mercadopago' | 'cash' | 'transfer'
  notes?: string | null
  // Bank details (only for transfer)
  bankName?: string | null
  bankAccountHolder?: string | null
  bankAccountNumber?: string | null
  bankBSB?: string | null
  bankInstructions?: string | null
}

const DELIVERY_LABEL: Record<string, string> = {
  local: 'Envío local (Montevideo)',
  departamental: 'Envío a otro departamento',
  retiro: 'Retiro en local',
}

const PAYMENT_LABEL: Record<string, string> = {
  mercadopago: 'MercadoPago',
  cash: 'Efectivo',
  transfer: 'Transferencia bancaria',
}

export function orderConfirmationHtml(data: OrderEmailData): string {
  const orderNum = data.orderId.slice(0, 8).toUpperCase()

  const itemRows = data.items.map((item) => `
    <tr>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;padding:8px 0;border-bottom:1px solid #f0ebe4;">
        <span style="font-weight:600;">${item.product_name}</span>
        ${item.variant_name ? `<br/><span style="font-size:12px;color:#a79f99;">${item.variant_name}</span>` : ''}
      </td>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#665e57;text-align:center;padding:8px 0;border-bottom:1px solid #f0ebe4;">×${item.quantity}</td>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;text-align:right;padding:8px 0;border-bottom:1px solid #f0ebe4;">${formatPrice(item.total)}</td>
    </tr>`).join('')

  const deliveryBlock = (() => {
    if (data.deliveryType === 'local' || data.deliveryType === 'departamental') {
      const addr = data.shippingAddress
      return addr
        ? `${addr.street ?? ''}, ${addr.city ?? ''}, ${addr.department ?? ''}`.replace(/^,\s*|,\s*$/g, '')
        : '—'
    }
    return 'Retiro en local'
  })()

  const transferBlock = data.paymentMethod === 'transfer' ? `
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:24px;background:#fffbf5;border:1px solid #ebcda8;border-radius:4px;">
      <tr><td style="padding:20px;">
        <p style="margin:0 0 12px;font-family:Georgia,serif;font-size:15px;color:#0c1014;font-weight:bold;">Datos para la transferencia</p>
        ${data.bankName ? `<p style="margin:4px 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">Banco: <strong style="color:#0c1014;">${data.bankName}</strong></p>` : ''}
        ${data.bankAccountHolder ? `<p style="margin:4px 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">Titular: <strong style="color:#0c1014;">${data.bankAccountHolder}</strong></p>` : ''}
        ${data.bankAccountNumber ? `<p style="margin:4px 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">Cuenta: <strong style="color:#0c1014;">${data.bankAccountNumber}</strong></p>` : ''}
        ${data.bankBSB ? `<p style="margin:4px 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">Referencia: <strong style="color:#0c1014;">${data.bankBSB}</strong></p>` : ''}
        ${data.bankInstructions ? `<p style="margin:12px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#a79f99;">${data.bankInstructions}</p>` : ''}
        <p style="margin:12px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#a79f99;">Una vez realizada la transferencia, tu pedido quedará pendiente de verificación.</p>
      </td></tr>
    </table>` : ''

  const body = `
    <p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:13px;color:#a79f99;letter-spacing:0.05em;">PEDIDO #${orderNum}</p>
    <h1 style="margin:0 0 8px;font-family:Georgia,serif;font-size:28px;color:#0c1014;">¡Gracias por tu compra!</h1>
    ${data.customerName ? `<p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;">Hola <strong>${data.customerName}</strong>, recibimos tu pedido y lo estamos procesando.</p>` : '<p style="margin:0 0 24px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;">Recibimos tu pedido y lo estamos procesando.</p>'}

    <!-- Items -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <thead>
        <tr>
          <th style="font-family:Arial,sans-serif;font-size:11px;color:#a79f99;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-align:left;padding-bottom:8px;border-bottom:2px solid #ebcda8;">Producto</th>
          <th style="font-family:Arial,sans-serif;font-size:11px;color:#a79f99;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-align:center;padding-bottom:8px;border-bottom:2px solid #ebcda8;">Cant.</th>
          <th style="font-family:Arial,sans-serif;font-size:11px;color:#a79f99;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-align:right;padding-bottom:8px;border-bottom:2px solid #ebcda8;">Total</th>
        </tr>
      </thead>
      <tbody>${itemRows}</tbody>
    </table>

    <!-- Totals -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${rowKV('Subtotal', formatPrice(data.subtotal))}
      ${data.shippingCost > 0 ? rowKV('Envío', formatPrice(data.shippingCost)) : rowKV('Envío', 'Gratis')}
      ${data.discountAmount > 0 ? rowKV('Descuento cupón', `−${formatPrice(data.discountAmount)}`) : ''}
      ${divider()}
      ${rowKV('Total', formatPrice(data.total), true)}
    </table>

    <!-- Delivery & Payment -->
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9f5f0;border-radius:4px;margin-bottom:0;">
      <tr><td style="padding:20px;">
        <table width="100%" cellpadding="0" cellspacing="0">
          <tr>
            <td style="font-family:Arial,sans-serif;font-size:12px;color:#a79f99;letter-spacing:0.05em;text-transform:uppercase;padding-bottom:4px;">Entrega</td>
            <td style="font-family:Arial,sans-serif;font-size:12px;color:#a79f99;letter-spacing:0.05em;text-transform:uppercase;padding-bottom:4px;text-align:right;">Pago</td>
          </tr>
          <tr>
            <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;">${DELIVERY_LABEL[data.deliveryType] ?? data.deliveryType}</td>
            <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;text-align:right;">${PAYMENT_LABEL[data.paymentMethod] ?? data.paymentMethod}</td>
          </tr>
          ${(data.deliveryType !== 'retiro' && deliveryBlock !== 'Retiro en local') ? `
          <tr>
            <td colspan="2" style="font-family:Arial,sans-serif;font-size:12px;color:#665e57;padding-top:6px;">${deliveryBlock}</td>
          </tr>` : ''}
          ${data.notes ? `
          <tr>
            <td colspan="2" style="font-family:Arial,sans-serif;font-size:12px;color:#665e57;padding-top:8px;border-top:1px solid #ebcda8;margin-top:8px;">
              <em>Nota: ${data.notes}</em>
            </td>
          </tr>` : ''}
        </table>
      </td></tr>
    </table>

    ${transferBlock}

    <p style="margin:28px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#a79f99;text-align:center;">
      ¿Tenés preguntas? Escribinos por WhatsApp o visitá tu cuenta.
    </p>
  `

  return layout(`Pedido #${orderNum} — La Tiendita`, body)
}

// ─── Admin Order Notification ───────────────────────────────────────────────

export function adminOrderNotificationHtml(data: OrderEmailData): string {
  const orderNum = data.orderId.slice(0, 8).toUpperCase()
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  const paymentBadge = {
    mercadopago: badge('MercadoPago', '#eff6ff', '#1d4ed8'),
    cash: badge('Efectivo', '#fffbeb', '#b45309'),
    transfer: badge('Transferencia', '#f0fdf4', '#15803d'),
  }[data.paymentMethod] ?? data.paymentMethod

  const itemRows = data.items.map((item) => `
    <tr>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;padding:6px 0;border-bottom:1px solid #f0ebe4;">
        ${item.product_name}${item.variant_name ? ` <span style="color:#a79f99;">(${item.variant_name})</span>` : ''}
      </td>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#665e57;text-align:center;padding:6px 0;border-bottom:1px solid #f0ebe4;">×${item.quantity}</td>
      <td style="font-family:Arial,sans-serif;font-size:13px;color:#0c1014;text-align:right;padding:6px 0;border-bottom:1px solid #f0ebe4;">${formatPrice(item.total)}</td>
    </tr>`).join('')

  const body = `
    <p style="margin:0 0 4px;font-family:Arial,sans-serif;font-size:13px;color:#a79f99;">NUEVO PEDIDO</p>
    <h1 style="margin:0 0 4px;font-family:Georgia,serif;font-size:24px;color:#0c1014;">Pedido #${orderNum}</h1>
    <p style="margin:0 0 20px;">${paymentBadge}</p>

    <!-- Customer -->
    <table width="100%" cellpadding="0" cellspacing="0" style="background:#f9f5f0;border-radius:4px;margin-bottom:20px;">
      <tr><td style="padding:16px;">
        <p style="margin:0 0 6px;font-family:Arial,sans-serif;font-size:11px;color:#a79f99;letter-spacing:0.05em;text-transform:uppercase;">Cliente</p>
        <p style="margin:0;font-family:Arial,sans-serif;font-size:14px;color:#0c1014;">${data.customerName ?? '—'}</p>
        <p style="margin:2px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">${data.customerEmail}</p>
        <p style="margin:2px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#665e57;">${DELIVERY_LABEL[data.deliveryType] ?? data.deliveryType}</p>
      </td></tr>
    </table>

    <!-- Items -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:16px;">
      <tbody>${itemRows}</tbody>
    </table>

    <!-- Totals -->
    <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:24px;">
      ${data.discountAmount > 0 ? rowKV('Descuento', `−${formatPrice(data.discountAmount)}`) : ''}
      ${data.shippingCost > 0 ? rowKV('Envío', formatPrice(data.shippingCost)) : ''}
      ${divider()}
      ${rowKV('Total', formatPrice(data.total), true)}
    </table>

    <a href="${appUrl}/admin/pedidos/${data.orderId}" style="display:inline-block;background:#0c1014;color:#fdf8f4;font-family:Arial,sans-serif;font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:12px 24px;border-radius:2px;">
      Ver pedido en admin →
    </a>
  `

  return layout(`Nuevo pedido #${orderNum}`, body)
}

// ─── Welcome Email ──────────────────────────────────────────────────────────

export function welcomeEmailHtml(name?: string): string {
  const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? ''

  const body = `
    <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:28px;color:#0c1014;">
      ¡Bienvenid${name ? 'a' : 'a'} a La Tiendita!
    </h1>
    ${name ? `<p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;">Hola <strong>${name}</strong>, nos alegra que estés acá.</p>` : ''}
    <p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;line-height:1.6;">
      Tu cuenta fue confirmada y ya podés explorar todos nuestros productos, guardar tus favoritos y hacer tus pedidos con facilidad.
    </p>
    <p style="margin:0 0 28px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;line-height:1.6;">
      Si querés armar un regalo especial, también tenemos boxes personalizados que podés diseñar vos misma.
    </p>
    <a href="${appUrl}/colecciones" style="display:inline-block;background:#0c1014;color:#fdf8f4;font-family:Arial,sans-serif;font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:12px 28px;border-radius:2px;">
      Ver productos →
    </a>
    <p style="margin:28px 0 0;font-family:Arial,sans-serif;font-size:13px;color:#a79f99;text-align:center;">
      Gracias por elegirnos 🌸
    </p>
  `

  return layout('¡Bienvenida a La Tiendita!', body)
}

// ─── Email Confirmation ─────────────────────────────────────────────────────
// Supabase sends this automatically if email confirm is enabled.
// This is our custom confirmation template (used as Supabase custom email template).

export function emailConfirmationHtml(confirmationUrl: string, name?: string): string {
  const body = `
    <h1 style="margin:0 0 12px;font-family:Georgia,serif;font-size:26px;color:#0c1014;">Confirmá tu email</h1>
    ${name ? `<p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;">Hola <strong>${name}</strong>,</p>` : ''}
    <p style="margin:0 0 16px;font-family:Arial,sans-serif;font-size:14px;color:#665e57;line-height:1.6;">
      Hacé clic en el botón para confirmar tu cuenta y empezar a comprar.
    </p>
    <a href="${confirmationUrl}" style="display:inline-block;background:#0c1014;color:#fdf8f4;font-family:Arial,sans-serif;font-size:13px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;padding:12px 28px;border-radius:2px;">
      Confirmar mi cuenta →
    </a>
    <p style="margin:24px 0 0;font-family:Arial,sans-serif;font-size:12px;color:#a79f99;">
      Si no creaste una cuenta en La Tiendita, ignorá este email.
    </p>
  `
  return layout('Confirmá tu email — La Tiendita', body)
}
