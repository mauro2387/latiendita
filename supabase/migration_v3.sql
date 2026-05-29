-- =============================================================
-- La Tiendita — Migration v3: Variantes de productos
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- Tabla de variantes de producto (ej: Chico/Mediano/Grande)
CREATE TABLE IF NOT EXISTS product_variants (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  stock INTEGER DEFAULT 0,
  display_order INTEGER DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE product_variants ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Variantes públicas" ON product_variants;
CREATE POLICY "Variantes públicas" ON product_variants FOR SELECT USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin: variantes" ON product_variants;
CREATE POLICY "Admin: variantes" ON product_variants FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- Agregar variant_id a cart_items
ALTER TABLE cart_items ADD COLUMN IF NOT EXISTS variant_id UUID REFERENCES product_variants(id) ON DELETE SET NULL;

-- Reemplazar el UNIQUE(user_id, product_id) con índices parciales
-- que distingan "sin variante" de "con variante específica"
ALTER TABLE cart_items DROP CONSTRAINT IF EXISTS cart_items_user_id_product_id_key;

DROP INDEX IF EXISTS cart_items_no_variant;
CREATE UNIQUE INDEX cart_items_no_variant
  ON cart_items (user_id, product_id)
  WHERE variant_id IS NULL;

DROP INDEX IF EXISTS cart_items_with_variant;
CREATE UNIQUE INDEX cart_items_with_variant
  ON cart_items (user_id, product_id, variant_id)
  WHERE variant_id IS NOT NULL;

-- Guardar nombre de la variante como snapshot en order_items
ALTER TABLE order_items ADD COLUMN IF NOT EXISTS variant_name TEXT;
