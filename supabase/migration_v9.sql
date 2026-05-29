-- =============================================================
-- La Tiendita — Migration v9: Box como línea del carrito
-- (un box armado es una sola línea con su contenido snapshot)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- 1) Columnas para boxes en cart_items
ALTER TABLE cart_items
  ADD COLUMN IF NOT EXISTS box_template_id UUID REFERENCES box_templates(id) ON DELETE CASCADE,
  ADD COLUMN IF NOT EXISTS box_contents JSONB,
  ADD COLUMN IF NOT EXISTS box_unit_price DECIMAL(10, 2);

-- 2) Columnas para boxes en order_items (snapshot al comprar)
ALTER TABLE order_items
  ADD COLUMN IF NOT EXISTS box_template_id UUID REFERENCES box_templates(id) ON DELETE SET NULL,
  ADD COLUMN IF NOT EXISTS box_contents JSONB,
  ADD COLUMN IF NOT EXISTS box_name TEXT,
  ADD COLUMN IF NOT EXISTS box_image TEXT;

-- 3) Los partial uniques actuales asumen que product_id está seteado.
--    Limitamos los uniques a líneas de PRODUCTO (no de box) — un box
--    siempre se inserta como línea nueva.
DROP INDEX IF EXISTS cart_items_no_variant;
DROP INDEX IF EXISTS cart_items_with_variant;

CREATE UNIQUE INDEX cart_items_no_variant
  ON cart_items (user_id, product_id, selected_options)
  WHERE variant_id IS NULL AND box_template_id IS NULL;

CREATE UNIQUE INDEX cart_items_with_variant
  ON cart_items (user_id, product_id, variant_id, selected_options)
  WHERE variant_id IS NOT NULL AND box_template_id IS NULL;

-- 4) Sanidad: una línea es producto O box, no ambos
ALTER TABLE cart_items
  DROP CONSTRAINT IF EXISTS cart_items_one_kind;

ALTER TABLE cart_items
  ADD CONSTRAINT cart_items_one_kind
  CHECK (
    (product_id IS NOT NULL AND box_template_id IS NULL)
    OR
    (product_id IS NULL AND box_template_id IS NOT NULL)
  );
