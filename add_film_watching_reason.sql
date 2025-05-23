-- Add film_watching_reason column to users table
ALTER TABLE public.users 
ADD COLUMN film_watching_reason TEXT;