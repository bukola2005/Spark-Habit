# Spark Habit — Decision Log

Product decisions made after reviewing `01-foundation-proposal.md`.
Where this file and the proposal disagree, **this file wins**.

Status key: ✅ decided · 🟡 default taken (change it if you disagree) · ❓ still open

---

## ✅ D1. Habit limit
- **Maximum 5 active habits: hard rule**, enforced in the database.
- **Minimum 3: recommendation only.** Onboarding suggests three. The app never blocks having fewer.

## ✅ D2. Streaks
- **A classic streak.** It counts consecutive **scheduled** days completed. A day the habit isn't scheduled (for example, Saturday for a weekday habit) never breaks it.
- It's a **separate widget**, mainly so the yearly Spark Wrap can report the **longest streak**.
- The streak **never affects the jar.** A broken streak removes no marbles.
- It's **calculated from `habit_logs`**, not stored, so it can't drift out of sync.
- ❓ Does a deliberate **skip** break the streak? See open questions.

## ✅ D3. One log per habit per day
- One completed day = one marble. Skipping or missing a day never removes earlier marbles.

## ✅ D4. Marking past days
- Users can mark **today and up to 7 days back**, never before the cycle started and never in the future.
- The app enforces the exact rule. The database also enforces a slightly generous version (it doesn't know the user's time zone exactly).
- **Future AI paper-tracker import** is a separate path and may bring in older records, after the user reviews them. To prepare for it cheaply, `habit_logs` gets a **`source`** column (`app` now, `import` later). No import feature is built now.

## ✅ D5. Sign-in: Continue with Google
- Uses Supabase Auth's Google provider.
- Setup needs a Google Cloud OAuth client. Its **client secret goes into the Supabase dashboard only**, never into this repo or any `VITE_` variable.
- To test: sign-in from an **installed** PWA on iPhone, where the OAuth redirect can return to Safari instead of the app. Android is generally fine.

## ✅ D6. Memories
- Memories get **their own tab**, **grouped by habit**. Each habit's photos stay in its own collection.
- Every photo shows a small caption with the **habit name and the date it was taken**.
- ❓ Exact layout: see open questions.

## ✅ D7. Visual direction
- **Palette direction: beige/cream + calm green**, as in the AI concept board.
- **Add-habit screen:** follows the layout of the "New habit" reference (large name field, weekday chips, reminder toggle, one main button), in the beige/green palette.
  - Its "Add amount" field is **not** in the MVP, because one log per day has no amounts.
- **Still not final:** exact colour values, typography, logo, mascot. The concept board's mascot isn't approved.

## ✅ D8. External app shortcuts (e.g. Medito)
- **In scope.** A habit can store an optional **`app_link`**.
- Reminder notification → opens the linked app → the user returns and marks the habit done **manually**.
- Opening the app never counts as completion.
- Feasibility depends on the device (see "App link: how it can work" in the conversation summary below). We'll run a **small test on your real phone** before building the full feature in Phase 7.

## 🟡 D9. Defaults taken
| Topic | Default |
|---|---|
| Frequency | Specific weekdays (all seven = daily). No "X times a week" in the MVP. |
| Pause | Allowed. Resuming moves the cycle's end date later by the number of paused days. |
| End vs delete | "End/archive" keeps everything. "Delete permanently" is separate, needs confirmation, and removes photos too. |
| Offline | Logging (complete / skip / undo) works offline. Creating or editing habits and uploading photos need a connection. |

---

## ❓ Open questions
1. **Skip vs streak:** does a deliberate skip break the streak, or pause it (neither breaks nor extends it)?
2. **Memories tab layout:** one row per habit you swipe sideways through (like the "Stories" reference), with each habit opening a dated timeline (like the "Leaves" reference)?
3. **The jar over time:** see the "Jar and the 3-month cap" note in the conversation.
4. **Supabase region:** where are most of your users?

---

## Schema changes from the proposal
- `habits.app_link` (text, nullable): the external app or website link
- `habit_logs.source` (text, default `app`, CHECK `app` | `import`)
- Streaks need **no new table**. They're derived from `habit_logs`.
