-- ============================================================================
-- Labour Edu Blog Image Storage Setup (Supabase Storage)
-- Run this once in your Supabase Dashboard -> SQL Editor.
-- Replaces base64 image strings with fast CDN-backed public image URLs.
-- ============================================================================

-- 1. Create the public `blog-images` bucket (idempotent)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'blog-images',
  'blog-images',
  true,
  15728640, -- 15 MB max per file
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/svg+xml']
)
ON CONFLICT (id) DO UPDATE
SET
  public = true,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- 2. Allow public read access so blog readers can load images from the CDN
DROP POLICY IF EXISTS "Public read blog images" ON storage.objects;
CREATE POLICY "Public read blog images"
ON storage.objects FOR SELECT
USING (bucket_id = 'blog-images');

-- 3. Allow uploads from the Blog Publisher Portal (anon key)
DROP POLICY IF EXISTS "Allow blog image uploads" ON storage.objects;
CREATE POLICY "Allow blog image uploads"
ON storage.objects FOR INSERT
WITH CHECK (bucket_id = 'blog-images');

-- 4. Allow updating/overwriting blog images
DROP POLICY IF EXISTS "Allow blog image updates" ON storage.objects;
CREATE POLICY "Allow blog image updates"
ON storage.objects FOR UPDATE
USING (bucket_id = 'blog-images')
WITH CHECK (bucket_id = 'blog-images');

-- 5. Allow deleting blog images
DROP POLICY IF EXISTS "Allow blog image deletes" ON storage.objects;
CREATE POLICY "Allow blog image deletes"
ON storage.objects FOR DELETE
USING (bucket_id = 'blog-images');
