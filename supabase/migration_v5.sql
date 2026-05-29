-- =============================================================
-- La Tiendita — Migration v5: Teléfono opcional del cliente en pedidos
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_phone TEXT,
  ADD COLUMN IF NOT EXISTS customer_phone_country TEXT;
