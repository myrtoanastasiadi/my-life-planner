# My Life Planner

A responsive personal life planner dashboard built with mock data. Tasks, habits, and water entries are stored in the browser with localStorage; no backend or Supabase connection is included.

## Requirements

- Node.js 20.9 or newer
- npm

## Get started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). To create a production build, run `npm run build`; `npm start` serves that build locally.

## Project structure

```text
public/                  Static assets and the PWA web manifest
src/
  app/                   App Router routes, root layout, and global styles
  components/
    dashboard/           Dashboard cards and client-side interactions
    ui/                  shadcn/ui components
  lib/                   Shared utilities
    supabase/            Reserved for future Supabase client helpers
components.json          shadcn/ui configuration and aliases
```

The app uses TypeScript, the Next.js App Router, Tailwind CSS v4, shadcn/ui, Lucide React, and ESLint. Theme tokens live in `src/app/globals.css` as CSS variables. Add shadcn components with `npx shadcn add <component>`.

## Supabase and PWA preparation

Supabase is not connected yet. Copy `.env.example` to `.env.local` when integration begins and fill in the project values; no Supabase package or credentials are included in this starter.

The root layout references `public/manifest.webmanifest`, and the manifest includes the app icon and standalone display settings. Offline caching and a service worker can be added when PWA behavior is required.
