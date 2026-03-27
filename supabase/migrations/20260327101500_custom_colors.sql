-- Add color columns to sidebar_menus
ALTER TABLE public.sidebar_menus 
ADD COLUMN IF NOT EXISTS bg_color TEXT,
ADD COLUMN IF NOT EXISTS text_color TEXT;

-- Add color columns to page_layouts
ALTER TABLE public.page_layouts 
ADD COLUMN IF NOT EXISTS bg_color TEXT,
ADD COLUMN IF NOT EXISTS text_color TEXT;

-- Create app_settings table
CREATE TABLE IF NOT EXISTS public.app_settings (
    id TEXT PRIMARY KEY,
    data JSONB NOT NULL DEFAULT '{}'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Create sketches table
CREATE TABLE IF NOT EXISTS public.sketches (
    id TEXT PRIMARY KEY,
    shapes JSONB NOT NULL DEFAULT '[]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.app_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sketches ENABLE ROW LEVEL SECURITY;

-- Policies for app_settings
DROP POLICY IF EXISTS "Public Read Settings" ON public.app_settings;
CREATE POLICY "Public Read Settings" ON public.app_settings FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permissive Write Settings" ON public.app_settings;
CREATE POLICY "Permissive Write Settings" ON public.app_settings FOR ALL USING (true) WITH CHECK (true);

-- Policies for sketches
DROP POLICY IF EXISTS "Public Read Sketches" ON public.sketches;
CREATE POLICY "Public Read Sketches" ON public.sketches FOR SELECT USING (true);

DROP POLICY IF EXISTS "Permissive Write Sketches" ON public.sketches;
CREATE POLICY "Permissive Write Sketches" ON public.sketches FOR ALL USING (true) WITH CHECK (true);
