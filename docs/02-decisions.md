# Spark Habit — Decision Log

Product and technical decisions made after reviewing `01-foundation-proposal.md`.
Where this file and the proposal disagree, **this file wins**.

Status key: ✅ decided · 🟡 default taken (change it if you disagree) · ❓ still open

---

## ✅ D0. Platform: React Native + Expo (Android first) instead of a PWA
**Why:** the external-app feature (D8) needs things a website is never allowed to do:
- see which apps are installed
- open another app directly from a notification tap

An Android app can do both. Native apps can also schedule reminders **on the phone itself**, which a PWA can't (it would need a push server), and they make home-screen widgets possible later.

**Why React Native and not Flutter:** it keeps React and JavaScript. Flutter would mean learning a new language (Dart) as well as a new platform.

**Mobile only (updated):** Spark Habit is an **Android app**. There's no web product and no laptop layout.
- Your data still syncs between your own Android devices (phone and tablet) through Supabase.
- The browser build is kept **only as a design-preview tool**: this development environment has no Android emulator, so screenshots are taken from it. It isn't deployed anywhere.

**What changed from the proposal:**
| Proposal (PWA) | Now (Expo) |
|---|---|
| Vite | Expo's bundler (Metro) |
| React Router | Expo Router (file-based routes in `src/app/`) |
| Tailwind CSS | React Native `StyleSheet` + `src/theme/tokens.js` (see D10) |
| IndexedDB (Dexie) | On-device SQLite (`expo-sqlite`). Decided in Phase 6 |
| Service worker + Web Push | Local scheduled notifications (`expo-notifications`). Phase 7 |
| Vercel hosts the app | No hosting. The app ships through the **Play Store** (Vercel dropped) |

Unchanged: Supabase (Auth, Postgres, RLS, Storage), the schema, the sync design and the security rules.

## ✅ D1. Habit limit
- **Maximum 5 active habits: hard rule**, enforced in the database.
- **Minimum 3: recommendation only.**

## ✅ D2. Streaks
- **A classic streak**, counted on **scheduled** days only. Days the habit isn't scheduled never break it.
- It's a separate widget whose main purpose is the **longest streak** in Spark Wrap.
- It **never affects the jar.**
- It's calculated from `habit_logs`, not stored.

## 🟡 D2b. Skipping
- A user may **skip** a scheduled day. A skip **doesn't break** the streak.
- **Two skips in a row aren't allowed.** After a skipped day, the next scheduled day offers only done/not done.
- Not doing a habit and not skipping it = a missed day. The streak resets, but **no marbles are ever removed.**
- No "reason" field for now (it adds friction). We can revisit later.

## ✅ D3. One log per habit per day
One completed day = one marble.

## ✅ D4. Marking past days
Users can mark **today and up to 7 days back**, never before the cycle started and never in the future. The future paper-tracker import uses `habit_logs.source = 'import'`.

## ✅ D5. Sign-in: Continue with Google
This is now a **native** Google sign-in on Android, set up in Phase 2.

## ✅ D6. Memories
- Its own **tab**.
- **One row per habit, swiped sideways** (carousel), like the "Stories" reference.
- Tapping a habit opens **its timeline** with dates and times, like the "Leaves" reference.
- Each photo shows the habit name and the date it was taken.

## ✅ D7. Visual direction
- **Palette:** beige/cream + calm green, from the AI concept board. Values are in `src/theme/tokens.js` and are provisional.
- **Logo:** the words **"Spark Habit"** for now. A jar logo risks looking like a game, so it's undecided.
- **Mascot: Spark**, the soft green glass marble with a sprout from the concept board (`src/features/mascot/SparkMascot.js`). Its expressions (lively, resting, cloudy, welcoming) and any bounce animation come later.
- **Font: Outfit**, the closest match to the concept board (clean, not chunky).
- **Add-habit screen:** follows the "New habit" reference layout, in our palette, without "Add amount".

## ✅ D8. External app shortcuts (e.g. Medito): Android
- When creating a habit, the user **types an app name**. The app searches the **apps installed on the phone**.
- **Not installed:** offer to open the **Play Store search** for that name.
- **Reminder notification tap opens the linked app directly.** On Android, Spark Habit may flash for a split second first, which avoids writing custom native code. Removing even that flash is a possible later refinement.
- The user comes back and marks the habit done **manually**. Opening the app never counts as completion.
- **Technical notes:**
  - Listing installed apps and launching them needs a small native module, so the app must run as an Expo **development build**, not Expo Go, from Phase 7.
  - We'll use Android's launcher-app query rather than the restricted "see all apps" permission, which Google Play reviews strictly.
  - We'll check Play policy again before publishing.

## ✅ D9. Habit lifecycle and offline
| Topic | Decision |
|---|---|
| Frequency | Specific weekdays (all seven = daily) |
| Pause | Allowed. Resuming moves the end date later by the paused days (🟡 default) |
| End vs delete | "End habit" keeps everything. "Delete permanently" is a separate action |
| Offline | Ticking habits works offline. Creating habits and uploading photos need a connection |

## 🟡 D10. Styling: StyleSheet + tokens, not Tailwind (for now)
Tailwind on React Native needs a translation library (NativeWind). Its compatibility with this Expo version (SDK 58) couldn't be confirmed, and it adds another layer to debug. React Native's own `StyleSheet` is closer to plain CSS-in-JS and is what Expo's templates use. All colours, spacing and fonts still come from one place: `src/theme/`. We can switch to NativeWind later if you miss Tailwind.

## 🟡 D11. The jar: seasons and a shelf
- **One jar per season** of 3 months. 🟡 Seasons follow the calendar: Jan–Mar, Apr–Jun, Jul–Sep, Oct–Dec.
- A marble goes into the jar of the season its log date falls in.
- When a season ends, its jar moves to **the shelf**. Nothing is ever deleted.
- **4 jars a year**, which Spark Wrap can show.
- A **total marble count** across all time is also kept.
- Ticking a habit shows a **marble dropping into the jar** on the Today screen, not only on the Progress widget. (Animation: Phase 10. A simple version: Phase 4.)
- ❓ **How growth is shown:** "+1 marble" and a count vs a percentage of the jar filled. See the conversation.

---

## ❓ Open questions
1. Jar: count vs percentage. The Home preview shows the count.
2. Supabase region.

## Schema changes from the proposal
- `habits.app_link` (text, nullable). On Android, this stores the linked app's package name.
- `habit_logs.source` (text, default `app`, CHECK `app` | `import`)
- The skip rule (D2b) is enforced in the app and checked again in the database (Phase 3).

## ✅ D12. Design before data
- Every screen gets designed (with **sample data**, clearly labelled "Preview") **before** Phase 2.
- Sample data lives only in `src/dev/sampleData.js` and is deleted when real data arrives (Phase 3).
- Every UI change is shown with screenshots before moving on.
- **Home** follows the AI concept board: encouragement pill, jar + count + milestone badge, "Every small step fills your jar", Today's Habits list.

## ✅ D13. Home screen: HabitKit-style habit cards
- Home keeps the jar at the top. Each habit is then a **card**, like HabitKit: icon, name, short description, a tick button, a **history grid** (one column per week, one row per weekday) and chips for **streak** and **"x of 7 this week"**.
- **Each habit has its own soft colour** (sage, terracotta, sky, lavender, honey, rose). The card, grid and tick button use it.
- 🟡 **Jar marbles take their habit's colour**, so the jar shows the mix of your efforts. (Interpretation of "I don't like only green and yellow". Confirm.)
- The stats on the cards (streak, this week) are **calculated** from the history (`src/lib/habitStats.js`), never stored.

## ✅ D14. New habit screen
Layout of the "New habit" reference combined with the concept board, in Spark Habit colours:
- Title "New habit" + round close button, calendar illustration (our own drawing)
- **Name** field with a tappable icon (opens an icon grid)
- **Habit type (optional):** App Link / Physical / Both. App Link and Both reveal "Which app?" (Android search, Phase 7)
- **Duration:** dropdown with 7 days, 10 days, 1 month (default), 2 months, 3 months
- **Repeat days:** M–S circles + an "Every day" checkbox (default: every day)
- **Colour:** six habit colours
- **Get reminders** switch. When on, shows "Remind me at 07:00" (the time picker comes in Phase 7)
- Kind 5-habit notice, then **Save Habit** (disabled until there's a name and at least one day)
- Left out on purpose: "Add amount" (one log per day, D3)

## ✅ D15. Brand palette (from the user's colour image)
- **Sage Green #9DA360**, **Soft Cream #FDF6E4** (background), **Deep Olive Green #3C441B** (buttons, main text accents), **Warm Beige #DFD3A5** (pills, soft fills). Defined once in `src/theme/tokens.js` as `brand`.
- Habit colours (sage, sky, terracotta, lavender, honey, rose) stay separate from the brand colours and were checked for colour-blind safety.

## ✅ D16. Marbles look like glass cat's-eye marbles
- Each marble is drawn in code (`src/features/progress/Marble.js`): clear glass tinted with the habit colour, a twisted ribbon inside, a white streak, a rim and a shine. Each one is rotated differently so the jar looks natural.

## ✅ D17. Full screen set (design preview)
Welcome · Home (plus a first-day empty state) · New habit · Habit detail (streak ring, cycle day, month calendar, memories row, "Mark as Done") · Progress (month heat calendar, totals, weekly bars, **shelf of season jars**, Spark Wrap teaser) · Memories (carousel per habit → per-habit timeline) · Settings · Spark Wrap (later feature, preview only).
- All preview numbers are **calculated from one sample history**, so Home, Progress, the shelf and Wrap always agree.

## 🟡 Open questions for the user
1. **Jar capacity.** A season can hold 200+ marbles but the jar visibly fits about 45. Proposal: the jar looks full at 45 and the number shows the real count.
2. **Count or percentage** on Home? Currently the count.
3. **Milestone names** ("Growing", …) and the thresholds that unlock them.

## ✅ D18. Look inside the jar
- Tap the jar on Home to open **Inside your jar** (`/jar`). Every marble is one day you did one habit.
- **Tap any marble** to see which habit and which day it came from, then jump to that habit. **Pick a random marble** chooses one for you.
- "What's in your jar" shows how many marbles each habit added.
- When a season has more marbles than the jar can show, the settled marbles stay put and the **top spot always shows the newest**, so ticking a habit drops a visible marble in without reshuffling the jar.

## ✅ D19. Welcome marble, open jar, drop animation
- **Welcome** shows a big green glass cat's-eye marble (after the user's photo), drawn in code. It **spins on the spot** and floats gently. It stays still if the phone's "Reduce motion" setting is on.
- **The jar is an open glass mason jar with no lid**, after the user's hand-drawn reference: wide mouth with a rim, neck threads, measuring lines on the side, and sparkles above.
- **Ticking a habit drops a marble in** through the opening, in that habit's colour, with a little bounce.
- 🟡 The Spark mascot is no longer on Welcome; it's still used on empty states, the Progress tip and Wrap. Keep it there or retire it?

## ✅ D20. Phase 2: sign-in and database
- **One button, "Continue with Google"**, replaces "Get Started" and "Sign In". With Google-only sign-in both did the same thing, and one clear action is kinder. It creates the account the first time.
- **Sign-in flow:** Supabase OAuth with **PKCE**, opened in a secure in-app browser, returning to `littlecove://auth/callback`. It works in Expo Go and needs no extra native module. (Native Google sign-in can replace it later if we want the Android account picker sheet.)
- **The database enforces the product rules**, not just the app: max 5 active habits, one log per habit per day, up to 7 days back, cycles of at most 3 months, newest change wins. RLS on every table, and photos in a private bucket, one folder per person.
- **Privacy detail:** the one-log-per-day rule is unique per (person, habit, day), so probing someone else's habit reveals nothing.
- **Preview mode:** with no Supabase settings, the app opens with sample data, so the design can still be shown.
- Sign-in is kept on the phone in the app's private storage. The Supabase **secret key** and the **Google client secret** never go in the app or in GitHub.
- 🟡 **Android package name** (e.g. `com.littlecove.app`): needed before the first real install build, and it can't be changed after publishing. Your choice.

## ✅ D21. Rebrand: Little Cove
Chosen by you from the Cove references: name **Little Cove**, an **original cove keeper** mascot, **shells and pearls** instead of marbles, and every screen restyled at once.
- **Why not "Cove" or "Cove Habit":** "Cove" is already a published app (Cove – Document Your Life), so a near-identical name and look could cause trademark and store-review trouble. We borrow its *ideas* (a Today week strip, a photo month calendar, clean cards, private by default) with our own visual identity.
- **Palette** from your image: deep sea `#006BBB` (buttons, today, links), sky `#30A0E0`, sun `#FFC872`, sand `#FFE3B3`, plus lagoon `#3FC9B8` for water. White text on the deep sea passes contrast (5.5 : 1).
- **Habit colours** renamed to cove names: seaglass, ocean, coral, lilac, sun, shell. They were checked for colour-blind separation; the "sun" colour always has a text label beside it.
- **Fonts:** Fraunces (a soft serif) for titles and big numbers, Outfit for everything else.
- **Kai, the cove keeper:** an original character with teal wavy hair, a blue shirt and a coral journal. We don't use the anime artist's drawing (that's someone else's art). Kai is happy on Welcome, Home's first day and Wrap, and shows just a face on the Progress tip.
- **Welcome:** a view out of a sandstone sea cave onto a turquoise bay, with gentle light rays and drifting glints (still when "Reduce motion" is on). Drawn in code, no photos.
- **The tide pool** replaces the jar: a rock pool where each completed habit-day leaves **a shell in that habit's colour**. A new shell sinks in with a ripple. Tap the pool to look inside, tap a shell to see its habit and day. Past seasons stay under "Your seasons" on Progress.
- 🟡 **Pearls:** one pearl for each day you did **every habit scheduled that day**. Pearls are a bonus and are never taken away. Is that the rule you want?
- **Today** (Home): a big "Today" title, a Mon–Sun strip where each day's little pool fills with water by how many habits were done, then the tide pool and your habits.
- **Memories:** a **Calendar | Habits** switch. Calendar is a photo diary: each day with a moment shows its photo.
- **Spark Wrap → "Your year in the cove".**
- **App link scheme** is now `littlecove`, so the Supabase Redirect URL is `littlecove://auth/callback` (see docs/04).
- 🟡 Mascot name **Kai**: keep it or pick another?
