# Spark Habit

*Small efforts. Meaningful progress.*

A habit tracker for Android (primary) and the web (laptop/tablet), built with
React Native + Expo from a single codebase.

## Run it

You need Node.js 20+ and, for the phone, the **Expo Go** app from the Play Store.

```bash
npm install
npm start
```

- **Android phone:** scan the QR code in the terminal with Expo Go
  (the phone and computer must be on the same Wi-Fi).
- **Browser:** press `w` in the terminal, or run `npm run web`.

Build the web version (as deployed to Vercel): `npm run build:web` → output in `dist/`.

## Project structure

```
src/
  app/            Screens. Every file is a route (Expo Router).
    (tabs)/       Today, Progress, Memories, Settings
    habits/new.js Add a habit (opens as a modal)
    welcome.js    Welcome / sign-in
  components/ui/  Shared building blocks: AppText, Button, Card, Screen, EmptyState
  theme/          tokens.js (colours, spacing, radius) and fonts.js
docs/             Proposal, decisions and phase notes
```

Later phases add `src/features/`, `src/data/` and `supabase/`, as described in
`docs/01-foundation-proposal.md` §3.

## Docs

- `docs/01-foundation-proposal.md`: the original architecture proposal
- `docs/02-decisions.md`: product and technical decisions (overrides the proposal)
- `docs/03-phase-1.md`: what Phase 1 built and why
