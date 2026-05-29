-- =============================================================
-- La Tiendita — Backfill: copiar teléfono del registro a profiles.phone
--
-- Cuando el registro tenía email-confirmation habilitado, la RLS bloqueaba
-- el UPDATE de profiles.phone hecho desde el signUp (no había sesión todavía).
-- El teléfono SÍ quedó guardado en auth.users.raw_user_meta_data->>'phone'.
-- Este script copia eso a profiles.phone para los perfiles que estén vacíos.
--
-- Idempotente: corre las veces que quieras, solo actualiza filas con phone NULL/''.
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

UPDATE profiles p
SET phone = u.raw_user_meta_data->>'phone'
FROM auth.users u
WHERE p.id = u.id
  AND (p.phone IS NULL OR p.phone = '')
  AND u.raw_user_meta_data->>'phone' IS NOT NULL
  AND u.raw_user_meta_data->>'phone' <> '';
