-- Create the Users table with authentication
CREATE TABLE IF NOT EXISTS public.users (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  username TEXT UNIQUE NOT NULL,
  email TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Set up Row Level Security (RLS) for users table
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;

-- Policy: Users can view their own data
CREATE POLICY "Users can view own data" 
  ON public.users
  FOR SELECT 
  USING (auth.uid() = id);

-- Policy: Users can update their own data
CREATE POLICY "Users can update own data" 
  ON public.users
  FOR UPDATE 
  USING (auth.uid() = id);

-- Create trigger to automatically update the updated_at column
CREATE OR REPLACE FUNCTION update_timestamp()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = TIMEZONE('utc', NOW());
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_users_timestamp
BEFORE UPDATE ON public.users
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Create the Thoughts table
CREATE TABLE IF NOT EXISTS public.thoughts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  scene_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  audio_url TEXT,
  film_elements TEXT[] DEFAULT '{}'::TEXT[],
  created_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL,
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT TIMEZONE('utc', NOW()) NOT NULL
);

-- Set up Row Level Security (RLS) for thoughts table
ALTER TABLE public.thoughts ENABLE ROW LEVEL SECURITY;

-- Policy: Everyone can read thoughts
CREATE POLICY "Everyone can read thoughts" 
  ON public.thoughts
  FOR SELECT 
  USING (true);

-- Policy: Users can insert their own thoughts
CREATE POLICY "Users can insert own thoughts" 
  ON public.thoughts
  FOR INSERT 
  WITH CHECK (auth.uid() = user_id);

-- Policy: Users can update their own thoughts
CREATE POLICY "Users can update own thoughts" 
  ON public.thoughts
  FOR UPDATE 
  USING (auth.uid() = user_id);

-- Policy: Users can delete their own thoughts
CREATE POLICY "Users can delete own thoughts" 
  ON public.thoughts
  FOR DELETE 
  USING (auth.uid() = user_id);

-- Create trigger for thoughts table to update timestamp
CREATE TRIGGER update_thoughts_timestamp
BEFORE UPDATE ON public.thoughts
FOR EACH ROW
EXECUTE FUNCTION update_timestamp();

-- Function to handle new user signup
-- This will automatically create a record in our users table when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.users (id, username, email, created_at, updated_at)
  VALUES (
    NEW.id,
    COALESCE(NEW.raw_user_meta_data->>'username', 'user_' || SUBSTR(NEW.id::text, 0, 8)),
    NEW.email,
    NEW.created_at,
    NEW.created_at
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function every time a user is created
CREATE OR REPLACE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();