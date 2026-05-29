-- =============================================================
-- La Tiendita — Migration v7: Boxes personalizadas
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- 1) Tabla de plantillas de box: define cuántos productos lleva y si tiene descuento
CREATE TABLE IF NOT EXISTS box_templates (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT,
  image_url TEXT,
  item_count INTEGER NOT NULL CHECK (item_count > 0),
  discount_type TEXT NOT NULL DEFAULT 'none'
    CHECK (discount_type IN ('none', 'percentage', 'fixed')),
  discount_value DECIMAL(10, 2) DEFAULT 0,
  is_active BOOLEAN DEFAULT TRUE,
  display_order INTEGER DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS box_templates_updated_at ON box_templates;
CREATE TRIGGER box_templates_updated_at
  BEFORE UPDATE ON box_templates
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- 2) Marcar productos que no pueden entrar en boxes
ALTER TABLE products
  ADD COLUMN IF NOT EXISTS excluded_from_box BOOLEAN DEFAULT FALSE;

-- 3) RLS
ALTER TABLE box_templates ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Boxes activos públicos" ON box_templates;
CREATE POLICY "Boxes activos públicos" ON box_templates FOR SELECT
  USING (is_active = TRUE);

DROP POLICY IF EXISTS "Admin: boxes" ON box_templates;
CREATE POLICY "Admin: boxes" ON box_templates FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
