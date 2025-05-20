# Moved By A Scene

A platform for film enthusiasts to share their thoughts and reactions to memorable movie scenes.

## Features

- **Daily Featured Scenes**: Explore a new iconic film scene each day
- **Thoughts Sharing**: Share your text thoughts or record voice reactions
- **Film Elements**: Tag thoughts with specific film elements like cinematography, performance, etc.
- **User Profiles**: View user profiles and their shared thoughts
- **Favorites**: Save thoughts that resonated with you to revisit later

## Technical Stack

- **Framework**: [Nuxt.js](https://nuxt.com)
- **UI Library**: [Nuxt UI](https://ui.nuxt.com)
- **Authentication & Database**: [Supabase](https://supabase.io)
- **Styling**: [Tailwind CSS](https://tailwindcss.com)

## Setup

1. Set up Supabase:
   - Create a Supabase project
   - Run the SQL commands in `supabase_setup.sql` and `favorites_table.sql` to set up the database structure

2. Install dependencies:

```bash
# npm
npm install

# bun
bun install
```

3. Create a `.env` file with your Supabase credentials:

```
SUPABASE_URL=your-supabase-url
SUPABASE_KEY=your-supabase-anon-key
```

## Development Server

Start the development server on `http://localhost:3000`:

```bash
# npm
npm run dev

# bun
bun run dev
```

## Production

Build the application for production:

```bash
# npm
npm run build

# bun
bun run build
```

Locally preview production build:

```bash
# npm
npm run preview

# bun
bun run preview
```

## Project Structure

- `components/`: Reusable Vue components
- `composables/`: Composable functions for state management
- `layouts/`: Page layouts
- `pages/`: Application routing pages
- `plugins/`: Nuxt plugins
- `public/`: Static assets
- `types/`: TypeScript type definitions

Check out the [Nuxt documentation](https://nuxt.com/docs/getting-started/introduction) for more information.