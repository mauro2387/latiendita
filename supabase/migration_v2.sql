-- =============================================================
-- La Tiendita — Migration v2
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- Cupones de descuento
CREATE TABLE IF NOT EXISTS coupons (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  code TEXT UNIQUE NOT NULL,
  type TEXT NOT NULL CHECK (type IN ('percentage', 'fixed')),
  value DECIMAL(10,2) NOT NULL,
  min_order_amount DECIMAL(10,2) DEFAULT 0,
  max_uses INTEGER,
  uses_count INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Configuración de costos de envío (admin la gestiona)
CREATE TABLE IF NOT EXISTS shipping_settings (
  type TEXT PRIMARY KEY CHECK (type IN ('local', 'departamental', 'retiro')),
  cost DECIMAL(10,2) NOT NULL DEFAULT 0,
  label TEXT NOT NULL,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO shipping_settings (type, cost, label) VALUES
  ('local', 150, 'Envío local (Maldonado)'),
  ('departamental', 300, 'Envío a otro departamento'),
  ('retiro', 0, 'Retiro en punto de entrega')
ON CONFLICT (type) DO NOTHING;

-- Extender tabla orders con nuevos campos
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS customer_email TEXT,
  ADD COLUMN IF NOT EXISTS secondary_email TEXT,
  ADD COLUMN IF NOT EXISTS delivery_type TEXT CHECK (delivery_type IN ('local', 'departamental', 'retiro')) DEFAULT 'departamental',
  ADD COLUMN IF NOT EXISTS shipping_cost DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS coupon_id UUID REFERENCES coupons(id),
  ADD COLUMN IF NOT EXISTS discount_amount DECIMAL(10,2) DEFAULT 0;

-- =============================================================
-- Row Level Security
-- =============================================================

ALTER TABLE coupons ENABLE ROW LEVEL SECURITY;
ALTER TABLE shipping_settings ENABLE ROW LEVEL SECURITY;

-- Cupones: lectura pública de activos; escritura solo admins
DROP POLICY IF EXISTS "Cupones activos públicos" ON coupons;
CREATE POLICY "Cupones activos públicos" ON coupons FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin: cupones" ON coupons;
CREATE POLICY "Admin: cupones" ON coupons FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Envíos: lectura pública; escritura solo admins
DROP POLICY IF EXISTS "Envíos públicos" ON shipping_settings;
CREATE POLICY "Envíos públicos" ON shipping_settings FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin: envíos" ON shipping_settings;
CREATE POLICY "Admin: envíos" ON shipping_settings FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Admin puede ver y gestionar TODOS los pedidos
DROP POLICY IF EXISTS "Admin: pedidos" ON orders;
CREATE POLICY "Admin: pedidos" ON orders FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Admin: items pedidos" ON order_items;
CREATE POLICY "Admin: items pedidos" ON order_items FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Función para incrementar usos de cupón de forma atómica
CREATE OR REPLACE FUNCTION increment_coupon_uses(coupon_id UUID)
RETURNS VOID AS $$
BEGIN
  UPDATE coupons SET uses_count = uses_count + 1 WHERE id = coupon_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
