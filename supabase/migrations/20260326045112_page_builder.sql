-- Create table for page layouts
CREATE TABLE IF NOT EXISTS public.page_layouts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  path TEXT UNIQUE NOT NULL,
  title TEXT,
  description TEXT,
  blocks JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.page_layouts ENABLE ROW LEVEL SECURITY;

-- Allow public access to read layouts
CREATE POLICY "Public Read Layouts" ON public.page_layouts
  FOR SELECT USING (true);

-- Allow permissive write for development
CREATE POLICY "Permissive Write Layouts" ON public.page_layouts
  FOR ALL USING (true) WITH CHECK (true);

-- Insert initial layout for home page (/)
INSERT INTO public.page_layouts (path, title, description, blocks)
VALUES ('/', 'Selamat Datang', 'Project ini mendemonstrasikan Dynamic Sidebar dan Page Builder.', '[
  {
    "type": "Hero",
    "props": {
      "title": "Selamat Datang di Dynamic App",
      "subtitle": "Platform modern untuk membangun aplikasi dengan sidebar dan konten dinamis.",
      "ctaText": "Coba Edit Layout",
      "ctaAction": "edit_mode"
    }
  },
  {
    "type": "Stats",
    "props": {
      "items": [
        { "label": "Realtime Update", "value": "Instan", "icon": "LayoutDashboard" },
        { "label": "Drag & Drop", "value": "Aktif", "icon": "GripVertical" },
        { "label": "Custom Icons", "value": "Support", "icon": "Upload" }
      ]
    }
  }
]'::jsonb)
ON CONFLICT (path) DO NOTHING;
