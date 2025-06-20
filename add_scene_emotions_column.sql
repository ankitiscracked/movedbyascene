-- Add emotions column to scenes table
-- This stores an array of emotion objects with name and explanation
ALTER TABLE public.scenes 
ADD COLUMN IF NOT EXISTS emotions JSONB DEFAULT '[]'::jsonb;

-- Add a comment explaining the structure
COMMENT ON COLUMN public.scenes.emotions IS 'Array of emotion objects with name and explanation fields';

-- Create an index on the emotions column for better query performance
CREATE INDEX IF NOT EXISTS idx_scenes_emotions ON public.scenes USING gin(emotions);