-- =============================================================
-- La Tiendita — Migration v4: Método de pago (efectivo / MercadoPago)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS payment_method TEXT
  CHECK (payment_method IN ('mercadopago', 'cash'))
  DEFAULT 'mercadopago';
