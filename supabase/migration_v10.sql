-- =============================================================
-- La Tiendita — Migration v10
--   1) box_templates.purchase_mode ('cart' | 'whatsapp')
--   2) box_template_excluded_products (exclusión por box individual)
--   3) leads (formulario de pedidos mayoristas / eventos)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- 1) Modo de compra del box: agregar al carrito o solo consultar por WhatsApp
ALTER TABLE box_templates
  ADD COLUMN IF NOT EXISTS purchase_mode TEXT NOT NULL DEFAULT 'cart'
  CHECK (purchase_mode IN ('cart', 'whatsapp'));

-- 2) Productos excluidos por box (el opuesto / individual de products.excluded_from_box)
--    Si un producto está acá para un box, NO aparece en ese box puntual.
CREATE TABLE IF NOT EXISTS box_template_excluded_products (
  box_template_id UUID REFERENCES box_templates(id) ON DELETE CASCADE,
  product_id UUID REFERENCES products(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  PRIMARY KEY (box_template_id, product_id)
);

CREATE INDEX IF NOT EXISTS box_template_excluded_products_box_idx
  ON box_template_excluded_products (box_template_id);

ALTER TABLE box_template_excluded_products ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Exclusiones por box: lectura pública" ON box_template_excluded_products;
CREATE POLICY "Exclusiones por box: lectura pública" ON box_template_excluded_products FOR SELECT
  USING (TRUE);

DROP POLICY IF EXISTS "Admin: exclusiones por box" ON box_template_excluded_products;
CREATE POLICY "Admin: exclusiones por box" ON box_template_excluded_products FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');

-- 3) Leads: formulario para pedidos mayoristas / eventos / consultas grandes
CREATE TABLE IF NOT EXISTS leads (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  lead_type TEXT NOT NULL DEFAULT 'mayorista'
    CHECK (lead_type IN ('mayorista', 'evento', 'otro')),
  full_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  company TEXT,
  event_date DATE,
  estimated_quantity INTEGER,
  estimated_budget DECIMAL(10, 2),
  message TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'nuevo'
    CHECK (status IN ('nuevo', 'contactado', 'en_proceso', 'cerrado', 'archivado')),
  admin_notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

DROP TRIGGER IF EXISTS leads_updated_at ON leads;
CREATE TRIGGER leads_updated_at
  BEFORE UPDATE ON leads
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

CREATE INDEX IF NOT EXISTS leads_status_idx ON leads (status);
CREATE INDEX IF NOT EXISTS leads_created_at_idx ON leads (created_at DESC);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede crear un lead (formulario público)
DROP POLICY IF EXISTS "Crear lead público" ON leads;
CREATE POLICY "Crear lead público" ON leads FOR INSERT
  WITH CHECK (TRUE);

-- Solo admin puede leer / actualizar / borrar
DROP POLICY IF EXISTS "Admin: leads" ON leads;
CREATE POLICY "Admin: leads" ON leads FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
