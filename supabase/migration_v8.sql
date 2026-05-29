-- =============================================================
-- La Tiendita — Migration v8: Opciones extra por producto
-- (ej. "Olores: Lavanda / Rosa / Vainilla" con precio extra opcional)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- 1) Grupos de opciones por producto (titulo del campo)
CREATE TABLE IF NOT EXISTS product_options (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2) Valores de cada grupo (cada nombre dentro del campo + precio extra opcional)
CREATE TABLE IF NOT EXISTS product_option_values (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  option_id UUID NOT NULL REFERENCES product_options(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  extra_price DECIMAL(10, 2) DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS product_options_product_id_idx ON product_options(product_id);
CREATE INDEX IF NOT EXISTS product_option_values_option_id_idx ON product_option_values(option_id);

-- 3) Snapshot de las opciones elegidas en cart_items / order_items
ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS selected_options JSONB DEFAULT '[]'::jsonb NOT NULL;

ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS selected_options JSONB DEFAULT '[]'::jsonb NOT NULL;

-- 4) Actualizar los índices UNIQUE parciales para que un mismo producto+variante
--    con distintas opciones sea considerado una línea distinta del carrito.
DROP INDEX IF EXISTS cart_items_no_variant;
DROP INDEX IF EXISTS cart_items_with_variant;

CREATE UNIQUE INDEX cart_items_no_variant
  ON cart_items (user_id, product_id, selected_options)
  WHERE variant_id IS NULL;

CREATE UNIQUE INDEX cart_items_with_variant
  ON cart_items (user_id, product_id, variant_id, selected_options)
  WHERE variant_id IS NOT NULL;

-- 5) RLS
ALTER TABLE product_options ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_option_values ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Opciones públicas" ON product_options;
CREATE POLICY "Opciones públicas" ON product_options FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin: opciones" ON product_options;
CREATE POLICY "Admin: opciones" ON product_options FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

DROP POLICY IF EXISTS "Valores de opciones públicos" ON product_option_values;
CREATE POLICY "Valores de opciones públicos" ON product_option_values FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin: valores de opciones" ON product_option_values;
CREATE POLICY "Admin: valores de opciones" ON product_option_values FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
