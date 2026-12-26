-- Create storage buckets for models, previews, and renders

-- Models bucket (GLB/FBX files)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'models',
  'models',
  false,
  52428800, -- 50MB
  ARRAY['model/gltf-binary', 'application/octet-stream', 'model/fbx']
);

-- Previews bucket (thumbnails and preview images)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'previews',
  'previews',
  true,
  5242880, -- 5MB
  ARRAY['image/png', 'image/jpeg', 'image/webp']
);

-- Renders bucket (high-quality renders)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'renders',
  'renders',
  false,
  10485760, -- 10MB
  ARRAY['image/png', 'image/jpeg', 'application/pdf']
);

-- Storage policies for models bucket
CREATE POLICY "Users can upload own models"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'models' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view own models"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'models' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own models"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'models' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for previews bucket (public readable)
CREATE POLICY "Anyone can view previews"
ON storage.objects FOR SELECT
USING (bucket_id = 'previews');

CREATE POLICY "Users can upload own previews"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'previews' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own previews"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'previews' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

-- Storage policies for renders bucket
CREATE POLICY "Users can upload own renders"
ON storage.objects FOR INSERT
WITH CHECK (
  bucket_id = 'renders' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can view own renders"
ON storage.objects FOR SELECT
USING (
  bucket_id = 'renders' AND
  auth.uid()::text = (storage.foldername(name))[1]
);

CREATE POLICY "Users can delete own renders"
ON storage.objects FOR DELETE
USING (
  bucket_id = 'renders' AND
  auth.uid()::text = (storage.foldername(name))[1]
);
