# Mufasa Lab 🦁

Mufasa Lab is an end-to-end ecommerce, logistics, and CRM platform.

## Architecture

This is a full-stack monorepo built with:
- **Web**: Next.js 15 (App Router), React, Tailwind CSS, shadcn/ui, Zustand
- **Mobile**: React Native (Expo), NativeWind
- **Backend & Database**: Supabase (PostgreSQL, Auth, RLS, Edge Functions)
- **Tooling**: npm workspaces, Turborepo, Zod, React Query

## Setup Instructions

1. Clone the repository and install dependencies:
```bash
npm install
```

2. Copy `.env.example` to `.env` and fill in your Supabase keys.

3. Run the development server:
```bash
npm run dev
```

## Deployment
- **Web**: Deploy to Vercel via Vercel CLI or Git push.
- **Mobile**: Deploy using Expo Application Services (EAS Build).
