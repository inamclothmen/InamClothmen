-- ====================================================================
-- INAM LUXURY PLATFORM - HOMEPAGE VIDEOS & STORAGE SETUP SQL
-- Execute this script in your Supabase SQL Editor if the table or bucket does not exist yet.
-- ====================================================================

-- 1. Create table `homepage_videos`
CREATE TABLE IF NOT EXISTS public.homepage_videos (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL DEFAULT '',
  video_url TEXT NOT NULL,
  instagram_url TEXT DEFAULT '',
  thumbnail_url TEXT DEFAULT '',
  is_active BOOLEAN DEFAULT true,
  sort_order INTEGER DEFAULT 1,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create indexes for high performance sorting and querying
CREATE INDEX IF NOT EXISTS idx_homepage_videos_active_sort ON public.homepage_videos (is_active, sort_order ASC, created_at DESC);

-- 3. Enable Row Level Security (RLS)
ALTER TABLE public.homepage_videos ENABLE ROW LEVEL SECURITY;

-- 4. Create RLS Policies
-- Allow public read access to active videos (or all videos for admin)
CREATE POLICY "Public can view videos"
  ON public.homepage_videos
  FOR SELECT
  USING (true);

-- Allow authenticated users / admins to insert, update, and delete videos
CREATE POLICY "Authenticated users can manage videos"
  ON public.homepage_videos
  FOR ALL
  USING (auth.role() = 'authenticated');

-- ====================================================================
-- STORAGE BUCKET CONFIGURATION
-- ====================================================================
-- Note: If running via SQL editor, ensure storage schema permissions or create via Storage Dashboard:
INSERT INTO storage.buckets (id, name, public)
VALUES ('homepage-videos', 'homepage-videos', true)
ON CONFLICT (id) DO UPDATE SET public = true;

CREATE POLICY "Public Read Access Homepage Videos Storage"
  ON storage.objects FOR SELECT
  USING (bucket_id = 'homepage-videos');

CREATE POLICY "Authenticated Upload Access Homepage Videos Storage"
  ON storage.objects FOR INSERT
  WITH CHECK (bucket_id = 'homepage-videos' AND auth.role() = 'authenticated');

CREATE POLICY "Authenticated Update/Delete Homepage Videos Storage"
  ON storage.objects FOR DELETE
  USING (bucket_id = 'homepage-videos' AND auth.role() = 'authenticated');
