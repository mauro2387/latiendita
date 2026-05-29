-- =============================================================
-- La Tiendita — Migration v11: Reglas por grupo de opciones
--   * max_selections: cuántos valores se pueden elegir del grupo (1 = single, >1 = multi)
--   * is_required:    si el grupo es obligatorio para agregar al carrito
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

ALTER TABLE product_options
  ADD COLUMN IF NOT EXISTS max_selections INTEGER NOT NULL DEFAULT 1
    CHECK (max_selections >= 1),
  ADD COLUMN IF NOT EXISTS is_required BOOLEAN NOT NULL DEFAULT TRUE;
