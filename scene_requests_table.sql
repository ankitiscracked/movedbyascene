-- Create scene_requests table for user suggested scenes
CREATE TABLE IF NOT EXISTS public.scene_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_uid UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  film_name TEXT NOT NULL,
  scene_description TEXT NOT NULL,
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Set up Row Level Security (RLS)
ALTER TABLE public.scene_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read scene requests
CREATE POLICY "Everyone can read scene requests" 
  ON public.scene_requests
  FOR SELECT 
  USING (true);

-- Policy: Users can insert their own scene requests
CREATE POLICY "Users can insert own scene requests" 
  ON public.scene_requests
  FOR INSERT 
  WITH CHECK (auth.uid() = user_uid);

-- Policy: Users can update their own scene requests
CREATE POLICY "Users can update own scene requests" 
  ON public.scene_requests
  FOR UPDATE 
  USING (auth.uid() = user_uid);

-- Create trigger for scene_requests table to update timestamp
CREATE TRIGGER update_scene_requests_timestamp
BEFORE UPDATE ON public.scene_requests
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();