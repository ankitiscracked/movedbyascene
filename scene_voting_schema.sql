-- Add status column to scenes table
ALTER TABLE public.scenes 
ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'featured' CHECK (status IN ('upcoming', 'featured', 'retired'));

-- Create scene_votes table
CREATE TABLE IF NOT EXISTS public.scene_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id INTEGER NOT NULL REFERENCES public.scenes(scene_id) ON DELETE CASCADE,
  user_uid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('upvote', 'downvote')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  
  -- Ensure one vote per user per scene
  UNIQUE(scene_id, user_uid)
);

-- Set up Row Level Security (RLS) for scene_votes table
ALTER TABLE public.scene_votes ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read votes (for displaying counts)
CREATE POLICY "Everyone can read scene votes" 
  ON public.scene_votes
  FOR SELECT 
  USING (true);

-- Policy: Authenticated users can insert their own votes
CREATE POLICY "Users can insert own scene votes" 
  ON public.scene_votes
  FOR INSERT 
  WITH CHECK (auth.uid() = user_uid);

-- Policy: Users can update their own votes
CREATE POLICY "Users can update own scene votes" 
  ON public.scene_votes
  FOR UPDATE 
  USING (auth.uid() = user_uid);

-- Policy: Users can delete their own votes
CREATE POLICY "Users can delete own scene votes" 
  ON public.scene_votes
  FOR DELETE 
  USING (auth.uid() = user_uid);

-- Create trigger for scene_votes table to update timestamp
CREATE TRIGGER update_scene_votes_timestamp
BEFORE UPDATE ON public.scene_votes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_scene_votes_scene_id ON public.scene_votes(scene_id);
CREATE INDEX IF NOT EXISTS idx_scene_votes_user_uid ON public.scene_votes(user_uid);
CREATE INDEX IF NOT EXISTS idx_scenes_status ON public.scenes(status);