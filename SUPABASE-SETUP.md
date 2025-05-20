# Supabase Setup Guide

This document outlines the Supabase configuration for the MovedByAScene application, including database schemas, authentication, and security policies.

## Database Tables

### Users Table

The users table stores user profile information and is linked to the Supabase Auth system.

- **Table Name**: `users`
- **Primary Key**: `id` (UUID, references `auth.users.id`)
- **Fields**:
  - `id`: UUID (Primary Key)
  - `username`: TEXT (Unique, Not Null)
  - `email`: TEXT (Unique, Not Null)
  - `created_at`: TIMESTAMP WITH TIME ZONE (Auto-generated)
  - `updated_at`: TIMESTAMP WITH TIME ZONE (Auto-updated)

### Thoughts Table

The thoughts table stores user comments/thoughts about scenes.

- **Table Name**: `thoughts`
- **Primary Key**: `id` (UUID)
- **Fields**:
  - `id`: UUID (Primary Key, Auto-generated)
  - `scene_id`: UUID (Not Null)
  - `user_id`: UUID (Not Null, References users.id)
  - `content`: TEXT (Not Null)
  - `audio_url`: TEXT (Optional)
  - `film_elements`: TEXT[] (Optional, default '{}')
  - `created_at`: TIMESTAMP WITH TIME ZONE (Auto-generated)
  - `updated_at`: TIMESTAMP WITH TIME ZONE (Auto-updated)

## Row Level Security (RLS) Policies

### Users Table Policies

1. **View Own Data**:
   - Users can only view their own profile data
   - Policy: `Users can view own data`

2. **Update Own Data**:
   - Users can only update their own profile data
   - Policy: `Users can update own data`

### Thoughts Table Policies

1. **Read Thoughts**:
   - Anyone can read thoughts (including unauthenticated users)
   - Policy: `Everyone can read thoughts`

2. **Create Thoughts**:
   - Authenticated users can create thoughts with their own user_id
   - Policy: `Users can insert own thoughts`

3. **Update Thoughts**:
   - Users can only update their own thoughts
   - Policy: `Users can update own thoughts`

4. **Delete Thoughts**:
   - Users can only delete their own thoughts
   - Policy: `Users can delete own thoughts`

## Automatic Functions

1. **Timestamp Updates**:
   - Trigger function `update_timestamp()` automatically updates the `updated_at` column whenever a record is modified
   - Applied to both `users` and `thoughts` tables

2. **User Creation**:
   - Trigger function `handle_new_user()` automatically creates a user profile in the `users` table when a new auth user is created
   - Sets default username based on user ID if none provided

## Application Integration

### Auth Composable

The `useAuth.ts` composable provides:

- User authentication (login/signup/logout)
- User profile management
- Username support during signup

### Thoughts Composable

The `useThoughts.ts` composable provides:

- Fetching thoughts for specific scenes
- Adding new thoughts with optional film elements
- Updating existing thoughts 
- Deleting thoughts
- Fetching a user's thoughts
- Fetching thoughts by film element

## Setup Instructions

1. Create a Supabase project at [supabase.com](https://supabase.com)

2. Configure environment variables in your `.env` file:
   ```
   NUXT_PUBLIC_SUPABASE_URL=your-supabase-url
   NUXT_PUBLIC_SUPABASE_KEY=your-supabase-anon-key
   ```

3. Execute the SQL setup script in the Supabase SQL Editor:
   - Copy the contents of `supabase_setup.sql`
   - Run in the SQL Editor

4. If you're updating an existing database to add film elements, run:
   ```sql
   ALTER TABLE public.thoughts 
   ADD COLUMN IF NOT EXISTS film_elements TEXT[] DEFAULT '{}'::TEXT[];
   ```

5. Configure email authentication in Supabase Auth settings:
   - Enable Email Auth provider
   - Configure email templates as needed

## Security Considerations

- Row Level Security (RLS) is enabled for all tables
- Database operations are performed only through RLS-protected APIs
- User authentication is required for all write operations (except public reads of thoughts)
- Passwords are handled by Supabase Auth and never stored in our custom tables