-- Create a new bucket for icons
INSERT INTO storage.buckets (id, name, public)
VALUES ('icons', 'icons', true)
ON CONFLICT (id) DO NOTHING;

-- Allow public access to the icons bucket
CREATE POLICY "Public Access" ON storage.objects
  FOR SELECT USING (bucket_id = 'icons');

-- Allow permissive CRUD for development
-- NOTE: In production, restrict these to 'authenticated' users
CREATE POLICY "Permissive Upload" ON storage.objects
  FOR INSERT WITH CHECK (bucket_id = 'icons');

CREATE POLICY "Permissive Update" ON storage.objects
  FOR UPDATE USING (bucket_id = 'icons') WITH CHECK (bucket_id = 'icons');

CREATE POLICY "Permissive Delete" ON storage.objects
  FOR DELETE USING (bucket_id = 'icons');
