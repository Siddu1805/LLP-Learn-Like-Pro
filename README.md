# LLP — Learn Like Pro

**Small Steps. Strong Concepts.**

A personal multi-track learning studio built with React, TypeScript, Vite, Tailwind CSS, Recharts, and Supabase Authentication + Postgres Row Level Security (RLS).

## Learning Tracks

1. **Exam Preparation — GATE 2028 (CSE)** (`#/track/gate-2028`)
   - Home Dashboard, 52-Week Learning Plan, Topic Library, Verified PYQ & Original Practice Bank, 8-Part Quick Revision Room, Timed Sunday Examination Engine, Analytics, and Settings.
2. **Placement Preparation — Python + DSA** (`#/track/python-dsa`)
   - Placement Dashboard, 5-Month / 20-Week Beginner-to-Interview Roadmap, Python Fundamentals, DSA Topic Library, DSA Coding Practice Reference Library (problem breakdowns, brute-force vs optimized approaches, dry runs, complexity analysis & commented Python solutions), 10-Company Practice Bank, Revision Room, Placement Progress, and Settings.

Both tracks maintain **completely independent progress trackers** connected to the same authenticated user account.

## Local Development

```powershell
npm install
npm run dev
```

## Supabase Setup & Multi-Track Migration

1. For a **brand-new** Supabase project, run [supabase/schema.sql](supabase/schema.sql) in the SQL Editor.
2. For an **existing** GATE 2028 Supabase project, run the safe additive migration [supabase/migrations/20261215_add_learning_tracks.sql](supabase/migrations/20261215_add_learning_tracks.sql) in the SQL Editor. It adds `user_track_states` (and track tables) with strict RLS without altering or deleting any existing GATE 2028 records.
3. Configure `.env.local` (copied from `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://your-project-id.supabase.co
   VITE_SUPABASE_ANON_KEY=your-supabase-publishable-or-anon-key
   ```
