-- Remove the category check constraint since menus no longer use categories
ALTER TABLE public.menu_items DROP CONSTRAINT menu_items_category_check;