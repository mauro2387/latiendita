-- =============================================================
-- La Tiendita — Migration v12: Imágenes por variante y valor de opción
--   * product_variants.image_url   → foto para la variante (ej. color rojo)
--   * product_option_values.image_url → foto para el valor de una opción (ej. aroma lavanda)
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

ALTER TABLE product_variants
  ADD COLUMN IF NOT EXISTS image_url TEXT;

ALTER TABLE product_option_values
  ADD COLUMN IF NOT EXISTS image_url TEXT;
