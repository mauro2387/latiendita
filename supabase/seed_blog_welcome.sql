-- =============================================================
-- La Tiendita — Primer post del blog (mensaje de bienvenida)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- Idempotente: si el slug ya existe, actualiza el contenido.
-- =============================================================

INSERT INTO blog_posts (
  slug, title, excerpt, blocks, cover_url, cover_alt, author, tags, read_time,
  seo_title, seo_description, is_published, published_at
) VALUES (
  'bienvenidos-al-blog',
  'Bienvenid@ al blog de La Tiendita',
  'Un espacio para compartir rituales cotidianos, plantas, aromas y pequeñas prácticas para acompañar el bienestar diario.',
  '[
    {
      "id": "b1",
      "type": "TEXT",
      "data": {
        "body": "Este espacio nace como una extensión del emprendimiento: un lugar para compartir información, ideas, rituales cotidianos, información sobre nuestras plantas elegidas para cada producto que se elabora, los aromas, y formas de conectar con la energía de cada momento presente con pequeñas prácticas para acompañar el bienestar diario."
      }
    },
    {
      "id": "b2",
      "type": "HEADING",
      "data": { "level": 2, "text": "Qué vas a encontrar acá" }
    },
    {
      "id": "b3",
      "type": "TEXT",
      "data": {
        "body": "Vas a encontrar **inspiración**, información sobre nuestros productos, recetas naturales, ideas para crear momentos de calma y reflexiones sobre el habitar cotidiano de una forma más consciente."
      }
    },
    {
      "id": "b4",
      "type": "QUOTE",
      "data": {
        "body": "Los rituales no tienen que ser complejos ni perfectos. A veces comienzan simplemente encendiendo una vela, preparando una infusión o sahumando un espacio después de un día intenso.",
        "cite": "Luciana"
      }
    },
    {
      "id": "b5",
      "type": "TEXT",
      "data": {
        "body": "Gracias por estar acá y formar parte de esta comunidad."
      }
    }
  ]'::jsonb,
  NULL,
  'Mensaje de bienvenida — La Tiendita',
  'Luciana',
  ARRAY['Bienvenida', 'Rituales']::text[],
  3,
  'Bienvenid@ al blog de La Tiendita',
  'Un espacio para compartir rituales cotidianos, plantas, aromas y pequeñas prácticas para acompañar el bienestar diario.',
  TRUE,
  NOW()
)
ON CONFLICT (slug) DO UPDATE SET
  title           = EXCLUDED.title,
  excerpt         = EXCLUDED.excerpt,
  blocks          = EXCLUDED.blocks,
  cover_alt       = EXCLUDED.cover_alt,
  author          = EXCLUDED.author,
  tags            = EXCLUDED.tags,
  read_time       = EXCLUDED.read_time,
  seo_title       = EXCLUDED.seo_title,
  seo_description = EXCLUDED.seo_description,
  is_published    = EXCLUDED.is_published,
  published_at    = COALESCE(blog_posts.published_at, EXCLUDED.published_at),
  updated_at      = NOW();
