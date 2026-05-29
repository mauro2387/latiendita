-- ============================================================
-- La Tiendita — Migration v13
-- Boxes predeterminadas: productos fijos + productos exclusivos
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- ============================================================

-- 1. Marcar si un box es predeterminado (contenido fijo, no a elección del cliente)
ALTER TABLE box_templates ADD COLUMN IF NOT EXISTS is_preset boolean NOT NULL DEFAULT false;

-- 2. Tabla de ítems de boxes predeterminados
CREATE TABLE IF NOT EXISTS box_preset_items (
  id               uuid        PRIMARY KEY DEFAULT gen_random_uuid(),
  box_template_id  uuid        NOT NULL REFERENCES box_templates(id) ON DELETE CASCADE,
  product_id       uuid        NOT NULL REFERENCES products(id)      ON DELETE CASCADE,
  quantity         integer     NOT NULL DEFAULT 1,
  display_order    integer     NOT NULL DEFAULT 0,
  created_at       timestamptz NOT NULL DEFAULT now(),
  UNIQUE(box_template_id, product_id)
);

ALTER TABLE box_preset_items ENABLE ROW LEVEL SECURITY;

-- El admin client usa service_role y bypasea RLS; la policy es para otros roles
CREATE POLICY "Admin manage box_preset_items"
  ON box_preset_items FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles WHERE id = auth.uid() AND role = 'admin'
    )
  );

CREATE INDEX IF NOT EXISTS idx_box_preset_items_box
  ON box_preset_items (box_template_id);

-- 3. Productos exclusivos de un box (no aparecen en la tienda general)
ALTER TABLE products ADD COLUMN IF NOT EXISTS box_exclusive_id uuid
  REFERENCES box_templates(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS idx_products_box_exclusive
  ON products (box_exclusive_id)
  WHERE box_exclusive_id IS NOT NULL;
