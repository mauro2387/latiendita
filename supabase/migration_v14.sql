-- v14: precio fijo para boxes predeterminados
ALTER TABLE box_templates
  ADD COLUMN IF NOT EXISTS preset_price DECIMAL(10,2) DEFAULT NULL;
