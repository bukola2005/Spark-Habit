# Spark Habit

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
The browser build (`npm run build:web`) is only used to take design-preview
screenshots. Spark Habit is not a web app.

## Project structure

```
src/
  app/            Screens. Every file is a route (Expo Router).
    (tabs)/       Today, Progress, Memories, Settings
    habits/new.js Add a habit (opens as a modal)
    welcome.js    Welcome / sign-in
  components/ui/  Shared building blocks: AppText, Button, Card, Screen, EmptyState
  features/       Feature code: habits (cards, grid), progress (jar), mascot
  lib/            Pure logic: dates, habit statistics
  dev/            Sample data for design previews (deleted in Phase 3)
  theme/          tokens.js (colours, spacing, radius) and fonts.js
docs/             Proposal, decisions and phase notes
```

Later phases add `src/features/`, `src/data/` and `supabase/`, as described in
`docs/01-foundation-proposal.md` §3.

## Docs

- `docs/01-foundation-proposal.md`: the original architecture proposal
- `docs/02-decisions.md`: product and technical decisions (overrides the proposal)
- `docs/03-phase-1.md`: what Phase 1 built and why
