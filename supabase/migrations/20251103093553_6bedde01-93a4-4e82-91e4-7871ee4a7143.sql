-- Add fields for lunch and dinner time blocks
ALTER TABLE public.opening_hours 
ADD COLUMN lunch_open_time text,
ADD COLUMN lunch_close_time text,
ADD COLUMN dinner_open_time text,
ADD COLUMN dinner_close_time text,
ADD COLUMN is_lunch_closed boolean NOT NULL DEFAULT false,
ADD COLUMN is_dinner_closed boolean NOT NULL DEFAULT false;

-- Remove old fields
ALTER TABLE public.opening_hours 
DROP COLUMN open_time,
DROP COLUMN close_time;

-- Add fields for lunch and dinner time blocks to exceptions
ALTER TABLE public.opening_hours_exceptions 
ADD COLUMN lunch_open_time text,
ADD COLUMN lunch_close_time text,
ADD COLUMN dinner_open_time text,
ADD COLUMN dinner_close_time text,
ADD COLUMN is_lunch_closed boolean NOT NULL DEFAULT false,
ADD COLUMN is_dinner_closed boolean NOT NULL DEFAULT false;

-- Remove old fields from exceptions
ALTER TABLE public.opening_hours_exceptions 
DROP COLUMN open_time,
DROP COLUMN close_time;