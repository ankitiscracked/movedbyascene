-- Create the feature_requests table
CREATE TABLE IF NOT EXISTS public.feature_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_uid UUID NOT NULL,
  request_text TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  FOREIGN KEY (user_uid) REFERENCES auth.users(id) ON DELETE CASCADE
);

-- Set up Row Level Security (RLS) for feature_requests table
ALTER TABLE public.feature_requests ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own feature requests
CREATE POLICY "Users can view own feature requests" 
  ON public.feature_requests
  FOR SELECT 
  USING (auth.uid() = user_uid);

-- Policy: Users can insert their own feature requests
CREATE POLICY "Users can insert own feature requests" 
  ON public.feature_requests
  FOR INSERT 
  WITH CHECK (auth.uid() = user_uid);

-- Create trigger for feature_requests table to update timestamp
CREATE TRIGGER update_feature_requests_timestamp
BEFORE UPDATE ON public.feature_requests
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();