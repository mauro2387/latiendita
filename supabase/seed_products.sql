-- =============================================================
-- La Tiendita — Seed de categorías, productos y variantes
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- REQUIERE: migration_v3.sql ejecutado previamente
-- =============================================================

-- 1. Categorías
INSERT INTO categories (slug, name, display_order) VALUES
  ('jabones',           'Jabones',            1),
  ('cosmetica-natural', 'Cosmética natural',   2),
  ('velas',             'Velas',               3),
  ('ambiente',          'Ambiente',            4),
  ('boxes',             'Boxes',               5)
ON CONFLICT (slug) DO NOTHING;

-- 2. Productos base (price = precio mínimo de variante, o precio único si no tiene variantes)
WITH cats AS (
  SELECT slug, id FROM categories
  WHERE slug IN ('jabones', 'cosmetica-natural', 'velas', 'ambiente', 'boxes')
)
INSERT INTO products (category_id, slug, name, price, stock, is_active, description)
SELECT c.id, p.slug, p.name, p.price, p.stock, true, p.description
FROM (VALUES
  -- JABONES (tiene variantes → price = mínimo = 40)
  ('jabones',           'jabon-artesanal',            'Jabón artesanal',                          40,  0,  NULL),

  -- COSMÉTICA NATURAL (sin variantes)
  ('cosmetica-natural', 'balsamo-labial',              'Bálsamo labial',                           90,  25, NULL),

  -- VELAS DE MOLDE (tiene variantes → price = 40)
  ('velas',             'vela-soja-molde',             'Vela de cera de soja en molde',            40,  0,  NULL),

  -- VELAS CUMPLEAÑOS (sin variantes)
  ('velas',             'vela-numero-cumpleanos',      'Vela de número (cumpleaños)',               30,  50, NULL),
  ('velas',             'vela-deseos-cumpleanos',      'Vela deseos (cumpleaños)',                  20,  50, NULL),

  -- VELAS RECIPIENTE DE VIDRIO (sin variantes)
  ('velas',             'vela-vaso-sencillo',          'Vela vaso sencillo',                      200,  15, NULL),
  ('velas',             'vela-caramelera-circo',       'Vela caramelera circo',                   140,  15, NULL),
  ('velas',             'vela-caramelera-elegante',    'Vela caramelera elegante',                210,  15, NULL),

  -- VELAS DE MIEL (tiene variantes → price = 50)
  ('velas',             'vela-miel',                   'Vela de miel',                             50,  0,  NULL),

  -- AMBIENTE
  ('ambiente',          'sahumo-herbal',               'Sahumo herbal',                            50,  30, NULL),
  ('ambiente',          'ambientador',                 'Ambientador',                             150,  0,  NULL),

  -- BOXES
  ('boxes',             'box-economica',               'Box La Tiendita económica',               500,  10, NULL),
  ('boxes',             'box-premium',                 'Box La Tiendita premium',                 800,  10, NULL),
  ('boxes',             'box-personalizada',           'Box personalizada',                         0,  99,
    'Armamos tu box con los productos que más te gusten. Escribinos para coordinar el contenido y el precio.')

) AS p(cat_slug, slug, name, price, stock, description)
JOIN cats c ON c.slug = p.cat_slug
ON CONFLICT (slug) DO NOTHING;

-- 3. Variantes (solo para productos que las tienen)
INSERT INTO product_variants (product_id, name, price, stock, display_order)
SELECT p.id, v.name, v.price, v.stock, v.display_order
FROM (VALUES
  -- Jabón artesanal
  ('jabon-artesanal',   'Chico',     40,  30, 1),
  ('jabon-artesanal',   'Mediano',   60,  30, 2),
  ('jabon-artesanal',   'Grande',   110,  20, 3),

  -- Vela de soja en molde
  ('vela-soja-molde',   'Tamaño 1',  40,  30, 1),
  ('vela-soja-molde',   'Tamaño 2',  60,  30, 2),
  ('vela-soja-molde',   'Tamaño 3', 110,  20, 3),
  ('vela-soja-molde',   'Tamaño 4', 160,  20, 4),

  -- Vela de miel
  ('vela-miel',         'Chica',     50,  20, 1),
  ('vela-miel',         'Grande',   100,  20, 2),

  -- Ambientador
  ('ambientador',       'Chico',    150,  20, 1),
  ('ambientador',       'Grande',   200,  20, 2)

) AS v(product_slug, name, price, stock, display_order)
JOIN products p ON p.slug = v.product_slug;
