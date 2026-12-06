# Spark Habit — Foundation Proposal

**Status:** Reviewed. Decisions and changes are recorded in `02-decisions.md`, which takes precedence.
**Purpose:** Agree on architecture, data model, sync and security *before* writing code.

Sections:

1. Architecture review
2. Problems, gaps and conflicts found in the brief
3. Proposed folder structure
4. How React, Supabase, PostgreSQL, IndexedDB and the PWA fit together
5. Proposed database schema
6. Cross-device sync and offline changes
7. Security and data ownership
8. Notes on the design references
9. Decisions needed from you
10. What happens next

---

## 1. Architecture review

The proposed stack is sound for this product. Here is what each part is for:

| Layer | Choice | Its job | Verdict |
|---|---|---|---|
| UI | React + Vite (JavaScript) | Draws the screens and reacts to user input. Vite is the dev server and bundler. | ✅ Good fit. Vite is fast and simple, and a PWA doesn't need server-side rendering. |
| Styling | Tailwind CSS (v4) | Utility classes and design tokens | ✅ Good fit. We'll keep colours in **tokens** so the palette can change later without touching components. |
| Routing | React Router | Maps URLs (`/habits/123`) to screens | ➕ Not named in the brief but needed. Standard choice. |
| Auth | Supabase Auth | Sign up, sign in, sessions (JWT tokens) | ✅ |
| Database | Supabase PostgreSQL | The **single source of truth** for account data | ✅ Relational data (users → habits → logs → memories) suits Postgres well. |
| Access control | Postgres Row Level Security (RLS) | The database itself refuses to return another user's rows | ✅ Essential. See §7. |
| Files | Supabase Storage (private bucket) | Holds memory photos | ✅ |
| Local cache | IndexedDB (via **Dexie**, proposed) | Data on the device, so the app opens and works offline | ✅ See §4 for why I'd add Dexie. |
| Offline shell | Service worker (via **vite-plugin-pwa**, proposed) | Caches the app's code so it loads with no network | ✅ |
| Server logic | Supabase Edge Functions (later) | The few jobs the browser must not do: sending push reminders, deleting an account | ➕ Not named in the brief but needed from Phase 7 onwards. |
| Hosting | Vercel | Serves the built static files | ✅ Needs one rewrite rule so deep links like `/habits/123` don't return 404. |

**New dependencies I'd propose, each explained when introduced:**

- `@supabase/supabase-js`: the official client. It talks to the database, auth and storage.
- `react-router`: routing.
- `dexie` + `dexie-react-hooks`: a friendly wrapper over IndexedDB. The raw IndexedDB API is callback-based and awkward. Dexie's `useLiveQuery` re-renders a component automatically when local data changes, which is exactly what a local-first app needs. (The alternative is `idb`. It's smaller, but you'd have to build that reactivity yourself.)
- `vite-plugin-pwa`: generates the service worker (using Google's Workbox) and the web app manifest, so we don't hand-write caching code.
- `vitest`: unit tests for the logic that's easy to get wrong, such as dates, schedules and sync merging.

I would **not** add a global state library (Redux, Zustand) or a fetching library (TanStack Query). The local database already plays the role of the cache and the store, so adding another one creates two sources of truth on the device.

---

## 2. Problems, gaps and conflicts found in the brief

These are the things worth settling now, because they're expensive to change later.

### 2.1 Roadmap order: offline is planned *after* habit tracking
Phases 3–4 build habit tracking, and Phases 5–6 add sync and offline. If Phase 3 components call Supabase directly, Phase 6 means rewriting every component's data access.

**Proposal:** From Phase 2, components never call Supabase directly. They call a small **data layer** (`habitsRepository.create(...)`, `logsRepository.toggle(...)`). Phase 3 can implement it as straight Supabase calls. Phase 6 swaps the internals for IndexedDB + a sync queue **without touching any screen**. We also use **client-generated IDs** from day one (see §6), which makes this swap possible.

### 2.2 "Minimum 3 active habits" can't be a hard rule
A new user creates habits one at a time, so they always pass through 1 and 2. And when a cycle ends, we can't force someone to keep a habit just to stay at 3.

**Proposal:** Enforce the **maximum of 5 strictly**, in the database. Treat **3 as a recommendation**: onboarding suggests starting with three, and the UI never blocks you for having fewer. *(Decision needed.)*

### 2.3 Streaks and percentages conflict with the philosophy
The brief says *"a missed day does not erase previous achievements."* A classic streak does exactly that: miss one day and 48 becomes 0. The concept screens also show "72% of your goal this month," which frames progress as a shortfall.

**Proposal:** Lead with **accumulating** numbers that never go down because of a missed day: total marbles, active days, "showed up 14 of 20 scheduled days". If you want streaks, make them forgiving (for example, skipped days don't break them). *(Decision needed.)*

### 2.4 How many marbles per habit per day?
The brief says "every recorded effort adds a marble", but some habits happen several times a day (water, for example).

**Proposal for the MVP:** **one log per habit per day.** It gives a clear jar rule (one completed day = one marble). It also solves a hard sync problem: two offline devices marking the same habit on the same day merge into one record instead of producing two marbles. Counted habits ("8 glasses") can come later as an amount on the same record. *(Decision needed.)*

### 2.5 "Skip" isn't in the data model
The brief requires skipping a scheduled occurrence, but `habit_completions` can only express "done".

**Proposal:** Rename the table to **`habit_logs`**: one row per habit per day, with `status` = `completed` | `skipped` | `cleared`. Undo sets the status to `cleared` instead of deleting the row (§6 explains why that matters for sync). Only `completed` adds a marble.

### 2.6 Renewing a cycle: same habit or a new one?
If renewal creates a brand-new habit, the memories gallery and history split in two.

**Proposal:** Separate the **habit** (its identity: name, icon, memories) from its **cycles** (a start date, an end date and a status). Renewing adds a new cycle to the same habit. History stays in one place, and the future Spark Wrap can count "habits renewed" from real data.

### 2.7 Durations: what does "1 month" mean?
**Proposal:** Use calendar months. A habit started 15 Jan with a 1-month duration ends 14 Feb. We compute `end_date` once, store it, and the duration option is stored separately for display and renewal. The maximum is checked in the database.

### 2.8 Time zones and "today"
"Did I read today?" depends on where the user is. 11 pm Monday in Lagos is already Tuesday in UTC. If we store only UTC timestamps, phone and laptop can disagree about which day a log belongs to.

**Proposal:** Every log stores a **`log_date`** (a plain calendar date, computed on the device in the user's local time) **plus** a `completed_at` timestamp. We save the user's time zone in their profile for reminders. Most date logic lives in one tested file (`src/lib/dates.js`).

### 2.9 Backfilling and future dates
Can a user mark yesterday as done because they forgot to tick it? Real life says yes. Unlimited backfilling makes the jar easy to inflate, but that only matters to the user.

**Proposal:** Allow editing today and the past 7 days within the cycle. Never allow future dates. *(Decision needed.)*

### 2.10 Pausing a cycle
Does pausing push the end date back? **Proposal:** Yes, a resume shifts the end date by the number of paused days. Alternatively, leave pause out of the MVP and only allow "end cycle". *(Decision needed.)*

### 2.11 "Delete habit" vs "historical records must remain"
Both are reasonable, but they mean different things.

**Proposal:**
- **End / archive** is the normal action. History, memories and marbles stay.
- **Delete permanently** is a separate, clearly worded action with confirmation. It removes the habit, its logs, its marbles and its photos, because sometimes users genuinely want data gone.

### 2.12 Notes aren't in the data model
The brief mentions private notes, but no table holds them. **Proposal:** add an optional `notes` field on the habit and an optional `note` on each daily log. Both are always optional.

### 2.13 Offline scope needs a boundary
If habit *creation* works offline, two offline devices could each create a "5th" habit, giving 6 when they sync.

**Proposal for MVP:** Logging (complete / skip / undo) works fully offline. Creating or editing habits and uploading photos need a connection, and the UI says so gently. We can widen this later.

### 2.14 Reminders: browsers can't schedule local notifications
This is the biggest technical limitation, so here it is plainly:

- A web app **cannot** say "show a notification at 07:00 tomorrow" the way a native app can. (Chrome experimented with an API for this and abandoned it.)
- Reliable reminders therefore need **Web Push**: a server sends a push message at the right time, and the phone's service worker shows it, even when the app is closed.
- That needs a **scheduled job on the server** (Supabase `pg_cron` calling an Edge Function every few minutes), **VAPID keys** (a key pair that proves pushes come from us) and a table of each device's push subscription.
- **Android (Chrome):** works, including with the app closed. Battery optimisation can delay delivery.
- **iPhone/iPad:** works only if the user has **added the app to the home screen** (iOS 16.4+), never from a normal Safari tab.
- Notification "action buttons" (such as "Open meditation app") are supported on Android Chrome, not on iOS.

This is solvable and fits Phase 7. We should still test on your real devices before promising anything in the UI.

### 2.15 Supabase free plan: backups and pausing
- Free projects **pause after ~1 week without activity**. That's fine for development, not for real users.
- The free plan has **no automatic database backups**. Paid plans include daily backups, and point-in-time recovery is an add-on.
- Database backups **don't include Storage files**, so photos need their own plan.

That's why the brief is right that "sync is not backup". **User data export** (§7.7) is our first, plan-independent safety net.

### 2.16 Magic-link sign-in breaks in installed iPhone PWAs
On iOS, an email link opens in Safari, not in the home-screen app, so the user ends up signed in to the wrong place. **Proposal:** use **email + password**. Optionally add **6-digit email codes** later, which you type into the app instead of clicking a link. *(Decision needed.)*

### 2.17 Native home-screen widgets
Agreed with the brief: out of scope. A PWA can't create Android home-screen widgets. In-app dashboard widgets are fine.

---

## 3. Proposed folder structure

The structure is **feature-based**: code for one feature lives together, so you open one folder to work on "habits" instead of jumping between `components/`, `hooks/` and `utils/` across the whole app.

```
spark-habit/
├── docs/                       # Living documentation (this file, decisions, setup guides)
│   └── decisions/              # Short "we chose X because Y" records
├── public/                     # Static files: app icons, favicon
├── supabase/
│   ├── migrations/             # Versioned SQL files: the database's history, in git
│   ├── functions/              # Edge Functions (later: send-reminders, delete-account)
│   └── tests/                  # SQL checks proving RLS blocks other users
├── src/
│   ├── main.jsx                # Entry point: mounts React
│   ├── App.jsx                 # Providers + router
│   ├── routes/                 # One file per screen: Today, Progress, HabitDetail, NewHabit, Settings, SignIn
│   ├── components/
│   │   ├── ui/                 # Design-system primitives: Button, Card, Toggle, Sheet, Input
│   │   └── layout/             # AppShell, BottomNav (mobile), SideNav (tablet/desktop)
│   ├── features/
│   │   ├── auth/               # Sign-in form, session hook, protected route
│   │   ├── habits/             # Habit list, form, detail, schedule logic
│   │   ├── progress/           # Jar, calendar heat map, stats
│   │   ├── memories/           # Upload, gallery, image compression
│   │   └── reminders/          # Permission flow, reminder settings
│   ├── data/                   # The data layer: the only code that talks to storage
│   │   ├── supabaseClient.js
│   │   ├── localDb.js          # Dexie (IndexedDB) schema — Phase 6
│   │   ├── repositories/       # habits.js, logs.js, memories.js — what components call
│   │   └── sync/               # outbox.js, push.js, pull.js — Phase 5/6
│   ├── lib/                    # Pure helpers: dates.js, ids.js, validation.js (unit-tested)
│   └── styles/
│       └── index.css           # Tailwind + design tokens (placeholder values)
├── .env.example                # Names of required env vars (no real values)
├── vercel.json                 # SPA rewrite rule
└── vite.config.js
```

**The rule that keeps this maintainable:** `routes/` and `features/` may import from `data/repositories`, but **never** from `supabaseClient` directly.

---

## 4. How the pieces work together

```
 ┌──────────────────────────── The device (phone / tablet / laptop) ───────────────────────────┐
 │                                                                                              │
 │   React screens  ──read──▶  useLiveQuery()  ◀──────────┐                                    │
 │        │                                               │                                    │
 │        └─ action ─▶ repositories ─write─▶ IndexedDB (Dexie)                                  │
 │                         (logs.toggle)        ├── habits, cycles, logs, memories (cache)      │
 │                                              └── outbox (changes waiting to upload)          │
 │                                                        │                                     │
 │                                                  sync engine                                 │
 │   Service worker: caches the app's HTML/JS/CSS         │  push outbox ▲ pull changes         │
 │   so it opens offline (never caches user data)         │              │                      │
 └────────────────────────────────────────────────────────┼──────────────┼──────────────────────┘
                                                          ▼              │  HTTPS + user's JWT
 ┌──────────────────────────────────── Supabase (cloud) ──┴──────────────┴──────────────────────┐
 │  Auth ── issues a signed token (JWT) saying "this is user 7f3a…"                             │
 │  PostgreSQL ── source of truth; RLS checks the JWT on every row                              │
 │  Storage ── private bucket for photos; same JWT-based policies                               │
 │  Edge Functions + pg_cron (later) ── reminder pushes, account deletion                        │
 └───────────────────────────────────────────────────────────────────────────────────────────────┘
```

**In plain terms:**

1. **React** draws the screens. It reads data from the **local database** on the device, not from the internet. That's why the app feels instant and still works offline.
2. When you tick a habit, the **repository** writes the change locally **and** adds a note to an **outbox** ("upload this log"), in one step that can't half-happen.
3. The **sync engine** watches for a connection. When online, it uploads the outbox to **Supabase**, then downloads anything that changed on your other devices.
4. **PostgreSQL** holds the real copy of your data. Every request carries your **JWT** (a signed token from Supabase Auth), and **RLS** policies make the database itself check "does this row belong to this token's user?"
5. The **service worker** is a small script the browser keeps between visits. It caches the app's *code* so the app opens with no network. Your *data* lives in IndexedDB, not the service worker cache.
6. The **web app manifest** (name, icons, colours) is what makes the browser offer "Install app".

---

## 5. Proposed database schema

Conventions, with the reason for each:

- **IDs are UUIDs generated on the device** (`crypto.randomUUID()`). An item created offline already has its permanent ID, so uploading it twice updates the same row instead of creating a duplicate. This is what "idempotent" means: doing it twice has the same effect as doing it once.
- **Every user-owned table has `user_id`**, defaulting to `auth.uid()` (the signed-in user). Keeping it on every table makes RLS policies simple and fast.
- **Composite foreign keys** such as `(habit_id, user_id) → habits(id, user_id)` make it impossible to attach a log to someone else's habit, even by crafting a request by hand.
- **`created_at` / `updated_at` are set by the server** (via a trigger), so a device with a wrong clock can't corrupt them. **`client_updated_at`** separately records *when the user acted*, for conflict resolution (§6).

### Tables

**`profiles`**: one row per account, created automatically on sign-up.
| column | type | notes |
|---|---|---|
| id | uuid PK | = `auth.users.id`, cascade on account deletion |
| display_name | text | optional |
| timezone | text | e.g. `Europe/London`; used for reminders |
| settings | jsonb | dashboard widget toggles, preferences |
| created_at, updated_at | timestamptz | |

*(The brief's `user_preferences` merges into `profiles.settings`. It's one row per user either way, so a second table adds nothing yet.)*

**`habits`**: the identity of a habit, which survives renewals.
| column | type | notes |
|---|---|---|
| id | uuid PK | client-generated |
| user_id | uuid FK → profiles | |
| name | text | required, 1–60 chars (CHECK) |
| description | text | optional |
| icon | text | an icon key, not an image |
| scheduled_days | smallint[] | 0=Sun…6=Sat; "daily" = all seven. Replaces the separate `frequency` field |
| notes | text | optional, private |
| archived_at | timestamptz | null = not archived |
| created_at, updated_at | | |
| unique (id, user_id) | | target for composite FKs |

**`habit_cycles`**: each finite run of a habit.
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| user_id, habit_id | uuid | composite FK → habits, cascade |
| duration_type | text | `7d` \| `10d` \| `1m` \| `2m` \| `3m` (CHECK) |
| start_date, end_date | date | end ≥ start, span ≤ 3 months (CHECK) |
| status | text | `active` \| `paused` \| `completed` \| `ended` |
| created_at, updated_at | | |

- At most one `active`/`paused` cycle per habit: a **partial unique index**.
- At most **5 habits with an active/paused cycle per user**: a **database trigger**. A modified app can't bypass it.

**`habit_logs`** (replaces `habit_completions`): one row per habit per day.
| column | type | notes |
|---|---|---|
| id | uuid PK | client-generated |
| user_id, habit_id | uuid | composite FK → habits, cascade |
| log_date | date | the user's local calendar day |
| status | text | `completed` \| `skipped` \| `cleared` |
| completed_at | timestamptz | when it was marked |
| note | text | optional, private |
| client_updated_at | timestamptz | when the user acted (for conflicts) |
| created_at, updated_at | | server-set |
| **unique (habit_id, log_date)** | | the anti-duplicate guarantee |

**`habit_memories`**: photos, scoped to a habit.
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| user_id, habit_id | uuid | composite FK → habits, cascade |
| log_id | uuid null | FK → habit_logs, `on delete set null` |
| storage_path | text unique | `{user_id}/{habit_id}/{memory_id}.webp` |
| caption | text | optional |
| taken_on | date | |
| width, height | int | for layout without loading the image |
| created_at, updated_at | | |

**`reminders`**
| column | type | notes |
|---|---|---|
| id | uuid PK | |
| user_id, habit_id | uuid | composite FK; unique (habit_id) for the MVP (one per habit) |
| time_of_day | time | local time, read with `profiles.timezone` |
| enabled | boolean | |
| created_at, updated_at | | |

**`push_subscriptions`** (Phase 7): one per device that allowed notifications.
| column | type | notes |
|---|---|---|
| id, user_id | | |
| endpoint | text unique | the browser's push address |
| p256dh, auth | text | encryption keys the browser provides |
| created_at, last_used_at | | |

### Relationships
```
auth.users 1─1 profiles 1─* habits 1─* habit_cycles
                               │
                               ├─* habit_logs 1─0..* habit_memories (optional link)
                               ├─* habit_memories
                               └─1 reminders
profiles 1─* push_subscriptions
```

### Indexes
- `habits(user_id)`
- `habit_cycles(habit_id)`, plus the partial unique index above
- `habit_logs` unique `(habit_id, log_date)`, plus `(user_id, updated_at)` for fast "what changed since…" sync queries
- `habit_memories(habit_id, taken_on desc)` for chronological galleries

### The Progress Jar: no extra table
**Rule:** *one marble = one `habit_logs` row with `status = 'completed'`.*

- The marble's ID is the log's ID. Its habit, date, note and any linked photo come from the log and its memories.
- Undo sets the status to `cleared`, and the marble disappears. Redo the same day and the **same** marble returns.
- The jar is always rebuilt from real records, so it can never drift out of sync with history.
- Milestone labels (Growing → Good → Wonderful → Amazing) come from the count. You choose the thresholds.
- The "~2 weeks inactive" check-in comes from the date of the last completed log, so nothing extra is stored.

---

## 6. Cross-device sync and offline changes

### The core idea
The **cloud is the source of truth**. Each device keeps a **cache** (IndexedDB) and an **outbox** (changes not yet uploaded).

### Walkthrough: the tricky case
1. Your **phone is offline** on a train. At 08:00 you tick *Reading* for 6 Dec. The phone writes the log locally (`status: completed`, `client_updated_at: 08:00`) and adds it to the outbox. The jar updates instantly, and a small "waiting to sync" indicator appears.
2. At 10:00 on your **laptop** (online), you realise you didn't actually finish, so you mark *Reading* for 6 Dec as cleared. It uploads immediately with `client_updated_at: 10:00`.
3. At 12:00 the phone reconnects and uploads its 08:00 "completed".
4. The database compares timestamps. The incoming change (08:00) is **older** than the stored one (10:00), so it's ignored. The phone then pulls the latest state and shows "cleared".

**Result:** the most recent *decision* wins, no matter which device uploaded last. This is **last-write-wins by action time**. It isn't "last upload wins", which would wrongly let the phone overwrite the laptop.

### Conflict rules
| Data | Rule | Why it's safe |
|---|---|---|
| Daily logs | One row per (habit, day); newest `client_updated_at` wins | Retries and double-taps can't create duplicates. Two devices logging the same day merge into one marble. |
| Duplicate IDs from two offline devices for the same day | The database keeps the first row's ID, and the second device adopts it on its next pull | Matching happens on (habit, day), not on ID |
| Habits, cycles, reminders | Online-only edits in the MVP, so there are no offline conflicts to resolve | We can add field-level merging later if needed |
| Undo | A status change, not a deletion | Other devices learn about the undo on their next pull. A deleted row would simply vanish, and devices couldn't tell "deleted" from "not downloaded yet". |
| Retries | Every upload is an upsert by ID | Safe to retry any number of times |

### When syncing happens
- On app open, when the tab regains focus, when the connection returns, and right after each local change if online.
- **Pull:** "give me rows with `updated_at` later than my last sync" (with a small overlap for safety). With at most 5 habits, the data is small. A full refresh is cheap and is our fallback if anything looks inconsistent.
- **Live updates** (seeing a tick appear on the laptop without refreshing) can use Supabase Realtime later. Refresh-on-focus covers most real use first.

### Signing out and shared devices
- Sign-out **clears the local database**, so the next person on that browser can't see your data.
- If the outbox still has unsynced changes, we **warn before signing out** instead of silently losing them.

---

## 7. Security and data ownership

### 7.1 Who can read what: Row Level Security
- RLS is **enabled on every table**, with a default of "deny". Each policy says, in effect, *"you may read, insert, update or delete a row only if `user_id = auth.uid()`."*
- This is enforced **by PostgreSQL**, not by React. Even someone who rewrites the frontend, or calls the API with their own token, only ever reaches their own rows.
- **We'll prove it:** create two test users and write SQL tests showing user B gets zero rows from user A's habits, logs, memories and photos.

### 7.2 Keys
- The **publishable/anon key** goes in the frontend. It's *designed* to be public. It only identifies the project, and RLS does the protecting.
- The **service-role key** bypasses RLS. It lives **only** in Edge Function secrets, never in `.env` files that Vite bundles. (Vite exposes every variable starting with `VITE_` to the browser, so the service key must never have that prefix.)
- `.env` is git-ignored. `.env.example` lists variable *names* only.

### 7.3 Photos
- A **private** bucket with no public URLs. Images are displayed via **short-lived signed URLs** (for example, 1 hour).
- Storage policies check that the first folder of the path equals the user's ID, so the database and storage use the same "own data only" rule.
- Bucket limits: images only, with a maximum file size.
- **Before upload, photos are re-encoded on the device** (resized, converted to WebP). This makes uploads faster and smaller, **and strips EXIF metadata, including GPS location**. Phone photos often contain the exact place they were taken.

### 7.4 Notes: an honest limitation
RLS protects notes from **other users**. It does **not** hide them from whoever administers the Supabase project, which is you as the developer. True "nobody but me can read this" needs end-to-end encryption, which is out of scope for the MVP. The privacy policy should say this plainly. We will never log, analyse or send note contents anywhere.

### 7.5 On the device
- IndexedDB isn't encrypted. Anyone with the unlocked device and the same browser profile can read it. That's standard for web apps. Clearing data on sign-out (§6) is the mitigation.
- Supabase stores the session token in the browser. The main way to steal it is **XSS** (injected script). React escapes text by default. We never render captions or notes as raw HTML.

### 7.6 Validation in two places
The UI validates for helpfulness (instant messages). The **database validates for real** (CHECK constraints, the 5-habit trigger, length limits), because the UI can be bypassed.

### 7.7 Ownership: export, backup, deletion
| Need | Plan |
|---|---|
| **Export** | "Download my data": JSON of habits, cycles, logs, notes and reminders, plus a ZIP of photos. It works on any Supabase plan and is the user's own backup. |
| **Restore** | Importing that file (with duplicates detected by ID) comes later. Export ships first. |
| **Database backups** | Use a paid plan's daily backups before real users arrive, and **test a restore once**. |
| **Photo backups** | Not covered by database backups. Needs a periodic copy job or a documented acceptance of the risk. |
| **Account deletion** | An Edge Function (it needs the service key) deletes the user's storage files, then the auth user, and all rows cascade away. |
| **Region** | Choose the Supabase region near your users. If you have UK/EU users, GDPR applies: privacy policy, export and deletion are expected. |

We will not claim data is "permanently safe" anywhere in the UI.

---

## 8. Notes on the design references

I'm reading these for **patterns**, not palette or identity:

| Reference | Pattern worth keeping |
|---|---|
| "New habit" form | One screen, a large name field, weekday chips, one clear primary button. A good model for short habit creation. |
| "April 19" Today list | **"Today" vs "Not today" sections.** Unscheduled habits are shown quietly instead of as failures. A clear "1 of 4 today" line. Very aligned with the philosophy. |
| "Tweaks" panel | Small preset toggles for personalisation instead of a dashboard builder. A good model for widget on/off settings. |
| Heat map / calendar references | Contribution-style calendar for the habit detail page |
| Timeline memories (Leaves, Philly) | A chronological per-habit memory timeline with captions |
| "Stories / topics" memories | Memories **grouped by habit**, which fits "each habit has its own collection" while still allowing one Memories tab |
| intelly dashboard | Tablet/desktop layout: side navigation and more columns, without changing the mobile flow |
| Spark Habit concept board | The structure is useful (Home / Progress / Memories / Settings, jar on Home, habit-limit notice). The **"72% of goal"** and **streak** framing conflict with §2.3. |
| Jar and marble images | Glass, light, falling marbles as a *direction* for the Phase 10 jar, not something to copy |

Until you decide on a visual identity, Phase 1 will use **neutral placeholder tokens** (`--color-surface`, `--color-accent`, `--radius-card`, …) and system fonts. Swapping in your palette later means editing one file.

---

## 9. Decisions needed from you

1. **Minimum 3 habits:** a recommendation (proposed) or a hard rule?
2. **Streaks:** none, forgiving streaks, or classic streaks?
3. **One log per habit per day** for the MVP? (proposed: yes)
4. **Backfilling:** how far back can a user log? (proposed: 7 days)
5. **Pause:** does it extend the cycle, or should pause wait until after the MVP?
6. **Frequency:** are "specific weekdays" (incl. daily) enough for the MVP, or do you need "3 times a week, any days"?
7. **Sign-in method:** email + password (proposed), email codes, Google sign-in?
8. **Archive vs permanent delete** as described in §2.11: agreed?
9. **Navigation:** a Memories tab grouped by habit, or memories only inside each habit's page?
10. **Offline scope:** logging offline, habit creation online-only (proposed). Is that OK?
11. **Supabase project:** you'll need to create it in your own account (I can't). Which region suits your users?

---

## 10. What happens next

Once you've reviewed this, **Phase 1 (project foundation)** would be:

- Scaffold Vite + React (JavaScript), Tailwind v4 and React Router
- Create the folder structure above
- Build a responsive app shell: bottom nav on mobile, side nav on wider screens, placeholder screens
- Neutral design tokens and a few UI primitives (Button, Card)
- `.env.example`, a Supabase client file (connected once your project exists) and `vercel.json`
- **Test:** it runs locally, navigation works, and the layout adapts at phone/tablet/desktop widths (checked with screenshots)

The database schema above becomes real SQL migrations in **Phase 2**, together with RLS tests.
