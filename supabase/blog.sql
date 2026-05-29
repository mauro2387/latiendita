-- =============================================================
-- La Tiendita — Blog Schema
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- Idempotente: se puede re-ejecutar sin efectos secundarios
-- =============================================================

-- Tabla principal de posts del blog
CREATE TABLE IF NOT EXISTS blog_posts (
  id              UUID         DEFAULT gen_random_uuid() PRIMARY KEY,
  slug            TEXT         UNIQUE NOT NULL,
  title           TEXT         NOT NULL,
  excerpt         TEXT,
  blocks          JSONB        NOT NULL DEFAULT '[]',
  cover_url       TEXT,
  cover_alt       TEXT,
  author          TEXT         DEFAULT 'La Tiendita',
  tags            TEXT[]       DEFAULT '{}',
  read_time       INT          DEFAULT 5,
  seo_title       TEXT,
  seo_description TEXT,
  is_published    BOOLEAN      DEFAULT FALSE,
  published_at    TIMESTAMPTZ,
  created_at      TIMESTAMPTZ  DEFAULT NOW(),
  updated_at      TIMESTAMPTZ  DEFAULT NOW()
);

-- Trigger: actualiza updated_at automáticamente
DROP TRIGGER IF EXISTS blog_posts_updated_at ON blog_posts;
CREATE TRIGGER blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- Trigger: asigna published_at al publicar por primera vez
CREATE OR REPLACE FUNCTION set_published_at()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_published = TRUE AND OLD.is_published = FALSE AND NEW.published_at IS NULL THEN
    NEW.published_at = NOW();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS blog_posts_published_at ON blog_posts;
CREATE TRIGGER blog_posts_published_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW EXECUTE PROCEDURE set_published_at();

-- =============================================================
-- Row Level Security
-- =============================================================

ALTER TABLE blog_posts ENABLE ROW LEVEL SECURITY;

-- Cualquiera puede leer los posts publicados
DROP POLICY IF EXISTS "blog_posts_public_read" ON blog_posts;
CREATE POLICY "blog_posts_public_read" ON blog_posts
  FOR SELECT
  USING (is_published = TRUE);

-- Los admins pueden hacer todo
DROP POLICY IF EXISTS "blog_posts_admin_all" ON blog_posts;
CREATE POLICY "blog_posts_admin_all" ON blog_posts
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
-- Storage bucket para imágenes del blog
-- =============================================================

INSERT INTO storage.buckets (id, name, public)
VALUES ('blog', 'blog', TRUE)
ON CONFLICT (id) DO NOTHING;

DROP POLICY IF EXISTS "blog_images_public_read" ON storage.objects;
CREATE POLICY "blog_images_public_read" ON storage.objects
  FOR SELECT
  USING (bucket_id = 'blog');

DROP POLICY IF EXISTS "blog_images_admin_insert" ON storage.objects;
CREATE POLICY "blog_images_admin_insert" ON storage.objects
  FOR INSERT
  TO authenticated
  WITH CHECK (
    bucket_id = 'blog' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "blog_images_admin_update" ON storage.objects;
CREATE POLICY "blog_images_admin_update" ON storage.objects
  FOR UPDATE
  TO authenticated
  USING (
    bucket_id = 'blog' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

DROP POLICY IF EXISTS "blog_images_admin_delete" ON storage.objects;
CREATE POLICY "blog_images_admin_delete" ON storage.objects
  FOR DELETE
  TO authenticated
  USING (
    bucket_id = 'blog' AND
    EXISTS (
      SELECT 1 FROM profiles
      WHERE profiles.id = auth.uid()
        AND profiles.role = 'admin'
    )
  );

-- =============================================================
-- Función helper: posts publicados ordenados por fecha
-- =============================================================

CREATE OR REPLACE FUNCTION get_published_posts(
  p_limit  INT DEFAULT 20,
  p_offset INT DEFAULT 0,
  p_tag    TEXT DEFAULT NULL
)
RETURNS SETOF blog_posts
LANGUAGE sql STABLE
AS $$
  SELECT *
  FROM   blog_posts
  WHERE  is_published = TRUE
    AND  (p_tag IS NULL OR p_tag = ANY(tags))
  ORDER  BY published_at DESC
  LIMIT  p_limit
  OFFSET p_offset;
$$;

-- =============================================================
-- Índices
-- =============================================================

CREATE INDEX IF NOT EXISTS blog_posts_slug_idx        ON blog_posts (slug);
CREATE INDEX IF NOT EXISTS blog_posts_published_idx   ON blog_posts (is_published, published_at DESC);
CREATE INDEX IF NOT EXISTS blog_posts_tags_idx        ON blog_posts USING gin(tags);
