# Little Cove

*Small efforts. Meaningful progress.*

A habit tracker for Android, built with React Native + Expo.

## Run it

You need Node.js 20+ and, for the phone, the **Expo Go** app from the Play Store.

```bash
npm install
npm start
```

- **Android phone:** scan the QR code in the terminal with Expo Go
  (the phone and computer must be on the same Wi-Fi).
- **Sign-in:** copy `.env.example` to `.env.local` and fill in your Supabase
  URL and publishable key (see `docs/04-phase-2.md`). Without them the app
  runs in preview mode with sample data.
- **Database security test:** `npm run test:db` (needs Postgres installed
  locally; it never touches your Supabase project).

The browser build (`npm run build:web`) is only used to take design-preview
screenshots. Little Cove is not a web app.

## Project structure

```
src/
  app/            Screens. Every file is a route (Expo Router).
    (tabs)/       Today, Progress, Memories, Settings
    habits/new.js Add a habit (opens as a modal)
    welcome.js    Welcome / Continue with Google
    auth/         Where Google sends you back after signing in
  components/ui/  Shared building blocks: AppText, Button, Card, Screen, EmptyState
  features/       Feature code: auth, habits, pool (tide pool, shells, pearls), today
                  (week strip), progress, memories, brand (cove scene), mascot (Kai)
  lib/            supabase.js (the one database connection) and pure logic: dates, stats
  dev/            Sample data for design previews (deleted in Phase 3)
  theme/          tokens.js (colours, spacing, radius) and fonts.js
supabase/
  migrations/     Database tables, security rules (RLS) and photo storage
  tests/          Security test that tries to break into another account
docs/             Proposal, decisions and phase notes
```

## Docs

- `docs/01-foundation-proposal.md`: the original architecture proposal
- `docs/02-decisions.md`: product and technical decisions (overrides the proposal)
- `docs/03-phase-1.md`: what Phase 1 built and why
- `docs/04-phase-2.md`: sign-in and database, with your step-by-step setup
