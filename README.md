# Dynamic Web - Nuxt & Supabase

A powerful, dynamic website architecture providing a fully customizable Sidebar and Page Builder driven by Supabase.

## Key Features

- **Dynamic Sidebar**: Manage menu items (Add, Edit, Delete, Reorder) directly from the UI without code changes.
- **Edge Function Architecture**: CRUD operations are handled by modular Supabase Edge Functions using a dedicated handler structure.
- **Custom Icon Storage**: Upload and manage custom image icons for your menus using Supabase Storage.
- **Dynamic Page Builder**: Each URL path can have a custom layout of components (Hero, Stats, etc.) defined in the database.
- **Realtime Sync**: UI updates instantly when database changes occur.

## Prerequisites

- **Node.js**: v18+
- **Supabase CLI**: installed and configured

## Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Environment Variables**:
   Copy `.env.example` to `.env` and fill in your Supabase credentials.

3. **Database Setup**:
   Run the migrations located in `supabase/migrations/`:
   ```bash
   npx supabase db push
   ```

4. **Deploy Edge Functions**:
   ```bash
   npx supabase functions deploy menus
   ```

5. **Start Development**:
   ```bash
   npm run dev
   ```

## Architecture

- **Frontend**: Nuxt 3, Pinia (State Management), Tailwind CSS.
- **Backend**: Supabase Database (PostgreSQL), Storage (Icons), Edge Functions (Deno).
- **Page Builder**: Uses a catch-all route `pages/[...slug].vue` to dynamically render blocks based on the `page_layouts` configuration.

## Deployment

Build the application for production:
```bash
npm run build
```
