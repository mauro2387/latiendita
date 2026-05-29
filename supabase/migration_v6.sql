-- =============================================================
-- La Tiendita — Migration v6: Pago por transferencia bancaria
-- Ejecutar en: Supabase Dashboard > SQL Editor
-- =============================================================

-- 1) Permitir 'transfer' como método de pago
ALTER TABLE orders DROP CONSTRAINT IF EXISTS orders_payment_method_check;
ALTER TABLE orders
  ADD CONSTRAINT orders_payment_method_check
  CHECK (payment_method IN ('mercadopago', 'cash', 'transfer'));

-- 2) Marcas para flujo de transferencia
ALTER TABLE orders
  ADD COLUMN IF NOT EXISTS transfer_marked_paid_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS transfer_approved_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS transfer_rejected_at TIMESTAMPTZ,
  ADD COLUMN IF NOT EXISTS transfer_admin_note TEXT;

-- 3) Datos bancarios configurables por el admin (singleton row)
CREATE TABLE IF NOT EXISTS bank_settings (
  id INTEGER PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  bank_name TEXT,
  account_holder TEXT,
  account_holder_id TEXT,
  account_type TEXT,
  account_number TEXT,
  branch TEXT,
  currency TEXT DEFAULT 'UYU',
  extra_info TEXT,
  instructions TEXT,
  is_enabled BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

INSERT INTO bank_settings (
  id, bank_name, account_holder, account_holder_id, account_type, account_number,
  branch, currency, extra_info, instructions, is_enabled
) VALUES (
  1, '', '', '', 'Caja de ahorro', '', '', 'UYU', '',
  'Realizá la transferencia por el monto exacto y enviá el comprobante por WhatsApp. Tu pedido será confirmado una vez recibida la transferencia.',
  TRUE
) ON CONFLICT (id) DO NOTHING;

DROP TRIGGER IF EXISTS bank_settings_updated_at ON bank_settings;
CREATE TRIGGER bank_settings_updated_at
  BEFORE UPDATE ON bank_settings
  FOR EACH ROW EXECUTE PROCEDURE update_updated_at();

-- 4) RLS: lectura pública (para que el cliente vea los datos en la página
--    de transferencia), escritura solo admin.
ALTER TABLE bank_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Datos bancarios públicos" ON bank_settings;
CREATE POLICY "Datos bancarios públicos" ON bank_settings FOR SELECT USING (TRUE);

DROP POLICY IF EXISTS "Admin: datos bancarios" ON bank_settings;
CREATE POLICY "Admin: datos bancarios" ON bank_settings FOR ALL
  USING ((SELECT role FROM profiles WHERE id = auth.uid()) = 'admin');
