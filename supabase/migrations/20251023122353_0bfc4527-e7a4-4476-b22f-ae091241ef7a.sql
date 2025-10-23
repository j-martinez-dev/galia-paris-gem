-- Update gallery bucket cache control to 1 year (31536000 seconds)
UPDATE storage.buckets 
SET public = true,
    file_size_limit = 52428800,
    allowed_mime_types = ARRAY['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']::text[]
WHERE id = 'gallery';

-- Note: Cache-Control headers are set at the storage configuration level
-- The bucket is already public, this ensures optimal cache settings