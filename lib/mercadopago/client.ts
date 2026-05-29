import { MercadoPagoConfig, Preference, Payment } from 'mercadopago'

export function getMPClient() {
  return new MercadoPagoConfig({
    accessToken: process.env.MERCADOPAGO_ACCESS_TOKEN!,
  })
}

export { Preference, Payment }
