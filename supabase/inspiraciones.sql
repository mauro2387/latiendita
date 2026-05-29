-- =============================================================
-- La Tiendita — Inspiraciones Schema
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- Idempotente: se puede re-ejecutar sin efectos secundarios
-- =============================================================

-- Tabla principal de inspiraciones
CREATE TABLE IF NOT EXISTS inspiraciones (
  id             UUID         DEFAULT gen_random_uuid() PRIMARY KEY,
  slug           TEXT         UNIQUE NOT NULL,
  title          TEXT         NOT NULL,
  description    TEXT,
  image_url      TEXT         NOT NULL,
  image_alt      TEXT,
  category       TEXT,
  tags           TEXT[]       DEFAULT '{}',
  is_published   BOOLEAN      DEFAULT FALSE,
  display_order  INT          DEFAULT 0,
  created_at     TIMESTAMPTZ  DEFAULT NOW(),
  updated_at     TIMESTAMPTZ  DEFAULT NOW()
);

-- Trigger: actualiza updated_at automáticamente
DROP TRIGGER IF EXISTS inspiraciones_updated_at ON inspiraciones;
CREATE TRIGGER inspiraciones_updated_at
  BEFORE UPDATE ON inspiraciones
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- =============================================================
-- Row Level Security
-- =============================================================

ALTER TABLE inspiraciones ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede leer las inspiraciones publicadas
DROP POLICY IF EXISTS "inspiraciones_public_read" ON inspiraciones;
CREATE POLICY "inspiraciones_public_read" ON inspiraciones
  FOR SELECT
  USING (is_published = TRUE);

-- Los admins pueden hacer todo
DROP POLICY IF EXISTS "inspiraciones_admin_all" ON inspiraciones;
CREATE POLICY "inspiraciones_admin_all" ON inspiraciones
  FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- =============================================================
-- Storage bucket para imágenes de inspiraciones
-- =============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('inspiraciones', 'inspiraciones', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "inspiraciones_images_public_read" ON storage.objects;
CREATE POLICY "inspiraciones_images_public_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'inspiraciones');

DROP POLICY IF EXISTS "inspiraciones_images_admin_insert" ON storage.objects;
CREATE POLICY "inspiraciones_images_admin_insert" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'inspiraciones' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "inspiraciones_images_admin_update" ON storage.objects;
CREATE POLICY "inspiraciones_images_admin_update" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'inspiraciones' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "inspiraciones_images_admin_delete" ON storage.objects;
CREATE POLICY "inspiraciones_images_admin_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'inspiraciones' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- =============================================================
-- Índices
-- =============================================================

CREATE INDEX IF NOT EXISTS inspiraciones_slug_idx        ON inspiraciones (slug);
CREATE INDEX IF NOT EXISTS inspiraciones_published_idx   ON inspiraciones (is_published, display_order);
CREATE INDEX IF NOT EXISTS inspiraciones_category_idx    ON inspiraciones (category);
CREATE INDEX IF NOT EXISTS inspiraciones_tags_idx        ON inspiraciones USING gin(tags);

-- =============================================================
-- Seed: inspiraciones de ejemplo
-- =============================================================

INSERT INTO inspiraciones (slug, title, description, image_url, image_alt, category, tags, display_order, is_published)
VALUES
  (
    'vela-soja-flores-secas',
    'Vela de soja con flores secas',
    'Vela artesanal elaborada con cera de soja 100% natural, decorada con flores secas prensadas. Disponible en fragancia lavanda, vainilla o sin aroma. Ideal como regalo o para crear un ambiente cálido y sereno en casa.',
    'https://images.unsplash.com/photo-1602178762579-6fc6bd3f3dc7?w=900&q=85&auto=format&fit=crop',
    'Vela de soja blanca con flores secas sobre superficie de madera',
    'velas',
    ARRAY['soja', 'flores secas', 'natural', 'regalo'],
    0,
    TRUE
  ),
  (
    'jabon-artesanal-avena-miel',
    'Jabón de avena y miel',
    'Jabón frío artesanal con avena molida, miel de campo y manteca de karité. Suaviza e hidrata profundamente. Podés elegir fragancia, forma y packaging personalizado para regalo.',
    'https://images.unsplash.com/photo-1607006344380-b6775a0824a7?w=900&q=85&auto=format&fit=crop',
    'Jabones artesanales de avena con detalle de miel y flores',
    'jabones',
    ARRAY['avena', 'miel', 'hidratante', 'vegano'],
    1,
    TRUE
  )
ON CONFLICT (slug) DO NOTHING;
