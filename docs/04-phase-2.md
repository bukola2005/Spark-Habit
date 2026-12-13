# Phase 2: Sign-in and the database

**Goal:** real accounts. You tap **Continue with Google**, your account is created, and the app has a private, secure place to keep your habits.

Screens still show sample habits in this phase. Phase 3 switches them to your real data.

## What was built

| Part | Where | What it does |
|---|---|---|
| Database tables | `supabase/migrations/…_core_schema.sql` | profiles, habits, habit_cycles, habit_logs, habit_memories, reminders |
| Security rules (RLS) | same file | The **database itself** only ever returns or changes the signed-in person's own rows |
| Product rules in the database | same file | Max 5 active habits · one log per habit per day · mark up to 7 days back, never ahead · cycles ≤ 3 months · newest change wins |
| Private photo storage | `supabase/migrations/…_memories_storage.sql` | A private `memories` bucket. You can only read and write files in your own folder |
| Security test | `supabase/tests/` · `npm run test:db` | 22 checks: tries to read, change and upload into another person's account. All are refused |
| Supabase connection | `src/lib/supabase.js` | One shared client. Keeps you signed in between launches |
| Google sign-in | `src/features/auth/AuthProvider.js` | Opens Google in a secure in-app browser and uses **PKCE** (see below) |
| Sign-in return screen | `src/app/auth/callback.js` | Where Google sends you back: `sparkhabit://auth/callback` |
| Screen guard | `src/app/_layout.js` | Signed out → only Welcome. Signed in → the app, and Welcome is skipped |
| Welcome, Settings | `src/app/welcome.js`, `src/app/(tabs)/settings.js` | "Continue with Google", your Google name and photo, Sign out |

**Preview mode:** with no Supabase settings, the app opens with sample data, as before. That's how the design screenshots keep working.

### Words you'll meet

- **Supabase:** the online service that holds the database, the sign-in system and photo storage.
- **RLS (Row Level Security):** rules inside the database: "a row is visible only if its `user_id` is the signed-in person". Even if the app had a bug, or someone wrote their own app against our database, they couldn't read your rows.
- **Publishable key:** identifies *our project* to Supabase. It's safe inside the app because RLS decides what it can do.
- **Secret / service-role key:** skips every rule. **It never goes in the app, in `.env`, in GitHub or in the chat.** We don't need it at all yet.
- **PKCE:** the phone makes a one-time secret before opening Google. The code Google sends back is useless to anyone without that secret, so an app intercepting the link can't steal your sign-in.

## Your setup, step by step (about 30 minutes)

> Supabase and Google rename buttons from time to time. If a label differs slightly, look for the closest match, or ask me.

### Part A: Create the Supabase project

1. Go to **supabase.com** → **Start your project** → sign up (you can use GitHub).
2. **New project**:
   - Name: `spark-habit`
   - Database password: click **Generate**, then save it in a password manager. You won't need it day to day.
   - Region: the one closest to you.
   - Security options:
     - ✅ **Enable Data API**: on. The app talks to the database through it.
     - ⬜ **Grant API access to new tables automatically**: off. Our SQL grants access to its own tables, so any table added later stays private until it's granted on purpose.
     - ✅ **Enable RLS on new tables automatically**: on. It's a safety net; our SQL turns RLS on anyway.
3. Wait about 2 minutes while it starts.
4. Open **Project Settings → API Keys**. Note:
   - the **Project URL** (`https://xxxx.supabase.co`). The `xxxx` part is your **project ref**.
   - the **Publishable key** (starts with `sb_publishable_`).
   - ⚠️ Leave the **secret** key alone.

### Part B: Create the tables and rules

1. In Supabase, open **SQL Editor → New query**.
2. Open `supabase/migrations/20261211000001_core_schema.sql` on GitHub, copy everything, paste it in, and press **Run**. You should see "Success. No rows returned".
3. New query again with `supabase/migrations/20261211000002_memories_storage.sql` → **Run**.
4. Check: **Table Editor** lists `profiles`, `habits`, `habit_cycles`, `habit_logs`, `habit_memories` and `reminders`. None shows an "RLS disabled" warning.

### Part C: Set up Google sign-in (Google Cloud)

1. Go to **console.cloud.google.com** and sign in with your Google account.
2. Create a project: top bar project picker → **New project** → `Spark Habit`.
3. Open **Google Auth Platform** (search for it in the top bar):
   - **Branding:** app name `Spark Habit`, your support email.
   - **Audience:** *External*. While the app is in "Testing", add your own Gmail under **Test users**.
   - **Data access:** click **Add or remove scopes** and tick only the first three rows:
     `.../auth/userinfo.email`, `.../auth/userinfo.profile` and `openid`. Leave everything else
     (BigQuery, Cloud Platform, Storage…) unticked. Click **Update**, then **Save**.
     These three are "non-sensitive", so Google doesn't need to review the app.
4. **Clients → Create client**:
   - Application type: **Web application**. Yes, Web, even though it's an Android app: Supabase does the Google part on its own web address, then hands you back to the app.
   - **Authorized redirect URIs → Add URI:** `https://<your-project-ref>.supabase.co/auth/v1/callback`
5. **Create**. Google shows a **Client ID** and a **Client secret**.

### Part D: Connect Google to Supabase

1. Supabase → **Authentication → Sign In / Providers → Google** → turn it on.
2. Paste the **Client ID** and **Client secret** → **Save**.
   - 🔒 The client secret is stored **only here, inside Supabase**. Don't put it in the app, `.env` or the chat.
3. **Authentication → URL Configuration → Redirect URLs**, add:
   - `sparkhabit://auth/callback`: the installed app
   - `exp://**`: testing with the Expo Go app
   - `http://localhost:8081/auth/callback`: the browser preview on your laptop

### Part E: Put the two public values in the app

1. In your copy of the project, copy `.env.example` to a new file named **`.env.local`**.
2. Fill it in:
   ```
   EXPO_PUBLIC_SUPABASE_URL=https://<your-project-ref>.supabase.co
   EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_...
   ```
3. `.env.local` is already in `.gitignore`, so it's never uploaded to GitHub.

### Part F: Try it on your phone

This needs the laptop setup (Node.js, the project downloaded, `npm install`). I'll walk you through it whenever you're ready. Then:

1. Run `npx expo start` and scan the QR code with **Expo Go** on your Android phone.
2. Tap **Continue with Google**, choose your account, and approve.
3. You land on Home. In Supabase:
   - **Authentication → Users** shows you
   - **Table Editor → profiles** has a row with your Google name

**If something goes wrong**

| You see | Usually means |
|---|---|
| Google says *redirect_uri_mismatch* | Step C4: the Supabase callback address isn't exactly right (https, your project ref, `/auth/v1/callback`) |
| Google says *access blocked / app not verified* | Add yourself as a **Test user** (step C3) |
| You sign in but end up back on Welcome | Step D3: the app's address (`exp://**` or `sparkhabit://auth/callback`) is missing from Redirect URLs |
| The app still says "Preview mode" | `.env.local` isn't filled in, or the app was started before you saved it. Stop it and run `npx expo start --clear` |

## What's left for later phases

- **Phase 3:** screens use your real habits, ticks and marbles (create, tick, undo, skip), saved to the database.
- **Account deletion and data export** need a small server function (later phase). The tables already delete everything when an account is deleted.
