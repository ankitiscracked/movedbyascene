-- Create the Scene Reactions table
CREATE TABLE IF NOT EXISTS public.scene_reactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id INTEGER NOT NULL,
  user_uid UUID NOT NULL,
  reaction_type TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  
  -- Ensure one reaction per user per scene per type
  UNIQUE(scene_id, user_uid, reaction_type)
);

-- Set up Row Level Security (RLS) for scene_reactions table
ALTER TABLE public.scene_reactions ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read reactions (for community counts)
CREATE POLICY "Everyone can read scene reactions" 
  ON public.scene_reactions
  FOR SELECT 
  USING (true);

-- Policy: Users can insert their own reactions
CREATE POLICY "Users can insert own reactions" 
  ON public.scene_reactions
  FOR INSERT 
  WITH CHECK (auth.uid() = user_uid);

-- Policy: Users can update their own reactions
CREATE POLICY "Users can update own reactions" 
  ON public.scene_reactions
  FOR UPDATE 
  USING (auth.uid() = user_uid);

-- Policy: Users can delete their own reactions
CREATE POLICY "Users can delete own reactions" 
  ON public.scene_reactions
  FOR DELETE 
  USING (auth.uid() = user_uid);

-- Create trigger for scene_reactions table to update timestamp
CREATE TRIGGER update_scene_reactions_timestamp
BEFORE UPDATE ON public.scene_reactions
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Create index for better performance
CREATE INDEX IF NOT EXISTS idx_scene_reactions_scene_id ON public.scene_reactions(scene_id);
CREATE INDEX IF NOT EXISTS idx_scene_reactions_user_uid ON public.scene_reactions(user_uid);
CREATE INDEX IF NOT EXISTS idx_scene_reactions_type ON public.scene_reactions(reaction_type);