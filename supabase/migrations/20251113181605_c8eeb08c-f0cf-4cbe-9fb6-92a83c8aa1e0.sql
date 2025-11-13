-- Modificar columnas de options para que almacenen objetos con nombre y precio
-- Nota: Esto eliminará cualquier dato existente en estas columnas
ALTER TABLE public.gift_vouchers
  ALTER COLUMN options_es TYPE JSONB USING '[]'::jsonb,
  ALTER COLUMN options_en TYPE JSONB USING '[]'::jsonb,
  ALTER COLUMN options_fr TYPE JSONB USING '[]'::jsonb;