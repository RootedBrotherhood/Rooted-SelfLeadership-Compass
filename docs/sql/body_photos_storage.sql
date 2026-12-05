INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('body_photos', 'body_photos', false, 10485760, ARRAY['image/jpeg', 'image/png', 'image/webp'])
ON CONFLICT (id) DO UPDATE
SET public = false,
    file_size_limit = 10485760,
    allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp'];

DROP POLICY IF EXISTS "body_photos_owner_select" ON storage.objects;
CREATE POLICY "body_photos_owner_select"
ON storage.objects
FOR SELECT
TO authenticated
USING (
  bucket_id = 'body_photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

DROP POLICY IF EXISTS "body_photos_owner_insert" ON storage.objects;
CREATE POLICY "body_photos_owner_insert"
ON storage.objects
FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'body_photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

DROP POLICY IF EXISTS "body_photos_owner_update" ON storage.objects;
CREATE POLICY "body_photos_owner_update"
ON storage.objects
FOR UPDATE
TO authenticated
USING (
  bucket_id = 'body_photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
)
WITH CHECK (
  bucket_id = 'body_photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);

DROP POLICY IF EXISTS "body_photos_owner_delete" ON storage.objects;
CREATE POLICY "body_photos_owner_delete"
ON storage.objects
FOR DELETE
TO authenticated
USING (
  bucket_id = 'body_photos'
  AND (storage.foldername(name))[1] = (SELECT auth.uid()::text)
);
