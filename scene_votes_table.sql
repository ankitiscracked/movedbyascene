-- Create scene_votes table for tracking user votes on upcoming scenes
CREATE TABLE IF NOT EXISTS public.scene_votes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id UUID NOT NULL REFERENCES public.upcoming_scenes(id) ON DELETE CASCADE,
  user_uid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  vote_type TEXT NOT NULL CHECK (vote_type IN ('yes', 'no')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  UNIQUE(scene_id, user_uid) -- Prevent duplicate votes from same user on same scene
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.scene_votes ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read scene votes
CREATE POLICY "Everyone can read scene votes" 
  ON public.scene_votes
  FOR SELECT 
  USING (true);

-- Policy: Users can insert their own votes
CREATE POLICY "Users can insert own votes" 
  ON public.scene_votes
  FOR INSERT 
  WITH CHECK (auth.uid() = user_uid);

-- Policy: Users can update their own votes
CREATE POLICY "Users can update own votes" 
  ON public.scene_votes
  FOR UPDATE 
  USING (auth.uid() = user_uid);

-- Policy: Users can delete their own votes
CREATE POLICY "Users can delete own votes" 
  ON public.scene_votes
  FOR DELETE 
  USING (auth.uid() = user_uid);

-- Create trigger for scene_votes table to update timestamp
CREATE TRIGGER update_scene_votes_timestamp
BEFORE UPDATE ON public.scene_votes
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Function to update vote counts when votes are inserted/updated/deleted
CREATE OR REPLACE FUNCTION update_scene_vote_counts()
RETURNS TRIGGER AS $$
BEGIN
  -- Update vote counts for the affected scene
  UPDATE public.upcoming_scenes 
  SET 
    yes_votes = (SELECT COUNT(*) FROM public.scene_votes WHERE scene_id = COALESCE(NEW.scene_id, OLD.scene_id) AND vote_type = 'yes'),
    no_votes = (SELECT COUNT(*) FROM public.scene_votes WHERE scene_id = COALESCE(NEW.scene_id, OLD.scene_id) AND vote_type = 'no'),
    updated_at = TIMEZONE('utc', NOW())
  WHERE id = COALESCE(NEW.scene_id, OLD.scene_id);
  
  RETURN COALESCE(NEW, OLD);
END;
$$ LANGUAGE plpgsql;

-- Create triggers to update vote counts
CREATE TRIGGER update_vote_counts_on_insert
  AFTER INSERT ON public.scene_votes
  FOR EACH ROW EXECUTE FUNCTION update_scene_vote_counts();

CREATE TRIGGER update_vote_counts_on_update
  AFTER UPDATE ON public.scene_votes
  FOR EACH ROW EXECUTE FUNCTION update_scene_vote_counts();

CREATE TRIGGER update_vote_counts_on_delete
  AFTER DELETE ON public.scene_votes
  FOR EACH ROW EXECUTE FUNCTION update_scene_vote_counts();