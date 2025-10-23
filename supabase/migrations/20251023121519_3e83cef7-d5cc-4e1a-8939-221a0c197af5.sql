-- Add multilingual columns to menu_items table with default empty strings
ALTER TABLE public.menu_items 
ADD COLUMN name_es TEXT DEFAULT '',
ADD COLUMN name_en TEXT DEFAULT '',
ADD COLUMN name_fr TEXT DEFAULT '',
ADD COLUMN description_es TEXT DEFAULT '',
ADD COLUMN description_en TEXT DEFAULT '',
ADD COLUMN description_fr TEXT DEFAULT '';

-- Migrate existing data to Spanish columns
UPDATE public.menu_items 
SET name_es = name,
    description_es = description
WHERE name_es = '' OR name_es IS NULL;

-- Set English and French to same as Spanish temporarily (admin can update later)
UPDATE public.menu_items
SET name_en = name,
    name_fr = name,
    description_en = description,
    description_fr = description
WHERE name_en = '' OR name_en IS NULL;

-- Now make the multilingual columns required
ALTER TABLE public.menu_items 
ALTER COLUMN name_es SET NOT NULL,
ALTER COLUMN name_en SET NOT NULL,
ALTER COLUMN name_fr SET NOT NULL,
ALTER COLUMN description_es SET NOT NULL,
ALTER COLUMN description_en SET NOT NULL,
ALTER COLUMN description_fr SET NOT NULL,
ALTER COLUMN name_es DROP DEFAULT,
ALTER COLUMN name_en DROP DEFAULT,
ALTER COLUMN name_fr DROP DEFAULT,
ALTER COLUMN description_es DROP DEFAULT,
ALTER COLUMN description_en DROP DEFAULT,
ALTER COLUMN description_fr DROP DEFAULT;