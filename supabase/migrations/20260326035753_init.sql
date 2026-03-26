-- Create sidebar_menus table
CREATE TABLE IF NOT EXISTS public.sidebar_menus (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    label TEXT NOT NULL,
    path TEXT NOT NULL DEFAULT '#',
    icon TEXT NOT NULL DEFAULT 'LayoutDashboard',
    sort_order INTEGER NOT NULL DEFAULT 0,
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.sidebar_menus ENABLE ROW LEVEL SECURITY;

-- Policies
DROP POLICY IF EXISTS "Allow public read access" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable insert for all users" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable update for all users" ON public.sidebar_menus;
DROP POLICY IF EXISTS "Enable delete for all users" ON public.sidebar_menus;

CREATE POLICY "Allow public read access" ON public.sidebar_menus
    FOR SELECT USING (true);

-- NOTE: In production, you should restrict these to 'authenticated' users only.
CREATE POLICY "Enable insert for all users" ON public.sidebar_menus
    FOR INSERT WITH CHECK (true);

CREATE POLICY "Enable update for all users" ON public.sidebar_menus
    FOR UPDATE USING (true) WITH CHECK (true);

CREATE POLICY "Enable delete for all users" ON public.sidebar_menus
    FOR DELETE USING (true);

-- Function to update timestamp
CREATE OR REPLACE FUNCTION public.handle_updated_at()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger
DROP TRIGGER IF EXISTS on_sidebar_menus_updated ON public.sidebar_menus;
CREATE TRIGGER on_sidebar_menus_updated
    BEFORE UPDATE ON public.sidebar_menus
    FOR EACH ROW
    EXECUTE FUNCTION public.handle_updated_at();

-- Initial Data
INSERT INTO public.sidebar_menus (label, path, icon, sort_order)
VALUES 
    ('Dashboard', '/', 'LayoutDashboard', 0),
    ('Users', '/users', 'Users', 1),
    ('Settings', '/settings', 'Settings', 2)
ON CONFLICT (id) DO NOTHING;
