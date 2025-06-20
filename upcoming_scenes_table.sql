-- Create upcoming_scenes table for scenes that users can vote on
CREATE TABLE IF NOT EXISTS public.upcoming_scenes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  film_name TEXT NOT NULL,
  scene_title TEXT NOT NULL,
  scene_description TEXT NOT NULL,
  image_url TEXT,
  status TEXT DEFAULT 'active' CHECK (status IN ('active', 'featured', 'retired')),
  yes_votes INTEGER DEFAULT 0,
  no_votes INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.upcoming_scenes ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read upcoming scenes
CREATE POLICY "Everyone can read upcoming scenes" 
  ON public.upcoming_scenes
  FOR SELECT 
  USING (true);

-- Create trigger for upcoming_scenes table to update timestamp
CREATE TRIGGER update_upcoming_scenes_timestamp
BEFORE UPDATE ON public.upcoming_scenes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();