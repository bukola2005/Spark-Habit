-- =====================================================================
-- Spark Habit: core schema (Phase 2)
--
-- Every table that holds a user's data has a user_id column, and Row
-- Level Security (RLS) makes the DATABASE refuse any row that doesn't
-- belong to the signed-in user. The app can't get this wrong, and
-- neither can a modified app.
--
-- Rules that matter for the product are enforced here too, so they
-- hold even if someone calls the API directly:
--   * at most 5 active habits per person          (D1)
--   * one log per habit per day                   (D3)
--   * mark days up to 7 days back, never ahead    (D4)
--   * cycles last at most 3 months                (D9)
-- =====================================================================

-- ---------------------------------------------------------------------
-- Helper: keep updated_at honest (set by the server, not the phone)
-- ---------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------
-- profiles: one row per account, created automatically at sign-up
-- ---------------------------------------------------------------------
create table public.profiles (
  id           uuid primary key references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 80),
  avatar_url   text check (char_length(avatar_url) <= 500),
  timezone     text not null default 'UTC' check (char_length(timezone) <= 64),
  settings     jsonb not null default '{}'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);

create trigger profiles_updated_at before update on public.profiles
  for each row execute function public.set_updated_at();

-- When Google sign-in creates an account, give it a profile with the
-- name and photo Google shared. "security definer" lets this run with
-- the table owner's rights, because the new user isn't signed in yet.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, display_name, avatar_url)
  values (
    new.id,
    left(coalesce(new.raw_user_meta_data ->> 'full_name', new.raw_user_meta_data ->> 'name'), 80),
    left(new.raw_user_meta_data ->> 'avatar_url', 500)
  );
  return new;
end;
$$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------------
-- habits: who a habit is (survives renewals)
-- ---------------------------------------------------------------------
create table public.habits (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid() references public.profiles (id) on delete cascade,
  name              text not null check (char_length(btrim(name)) between 1 and 60),
  description       text check (char_length(description) <= 200),
  icon              text not null default 'leaf-outline' check (char_length(icon) <= 60),
  color             text not null default 'sage'
                    check (color in ('sage', 'sky', 'terracotta', 'lavender', 'honey', 'rose')),
  habit_type        text check (habit_type in ('app_link', 'physical', 'both')),
  app_link          text check (char_length(app_link) <= 200),       -- Android package name (D8)
  scheduled_days    smallint[] not null default '{0,1,2,3,4,5,6}'     -- 0 = Sunday … 6 = Saturday
                    check (cardinality(scheduled_days) between 1 and 7
                           and scheduled_days <@ '{0,1,2,3,4,5,6}'::smallint[]),
  notes             text check (char_length(notes) <= 2000),
  archived_at       timestamptz,
  client_updated_at timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  unique (id, user_id)  -- lets other tables point at (habit, owner) together
);

create index habits_user_id_idx on public.habits (user_id);
create trigger habits_updated_at before update on public.habits
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- habit_cycles: each run of a habit (7 days … 3 months)
-- ---------------------------------------------------------------------
create table public.habit_cycles (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid(),
  habit_id      uuid not null,
  duration_type text not null check (duration_type in ('7d', '10d', '1m', '2m', '3m')),
  start_date    date not null,
  end_date      date not null,
  status        text not null default 'active' check (status in ('active', 'paused', 'completed', 'ended')),
  paused_on     date,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  -- The composite key makes it impossible to attach a cycle to someone
  -- else's habit, even with a hand-crafted request.
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade,
  check (end_date >= start_date),
  check (end_date <= start_date + interval '3 months')
);

create index habit_cycles_habit_id_idx on public.habit_cycles (habit_id);
create index habit_cycles_user_status_idx on public.habit_cycles (user_id, status);
-- At most one running (active or paused) cycle per habit.
create unique index habit_cycles_one_running_idx on public.habit_cycles (habit_id)
  where status in ('active', 'paused');
create trigger habit_cycles_updated_at before update on public.habit_cycles
  for each row execute function public.set_updated_at();

-- The 5-habit rule (D1). Counts habits with a running cycle. The lock
-- stops two phones adding a 6th habit at the same moment.
create or replace function public.enforce_habit_limit()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
  running int;
begin
  if new.status not in ('active', 'paused') then
    return new;
  end if;
  if tg_op = 'UPDATE' and old.status in ('active', 'paused') then
    return new; -- was already counted
  end if;

  perform pg_advisory_xact_lock(hashtextextended(new.user_id::text, 0));

  select count(distinct habit_id) into running
  from public.habit_cycles
  where user_id = new.user_id
    and status in ('active', 'paused')
    and habit_id <> new.habit_id;

  if running >= 5 then
    raise exception 'You can focus on up to 5 habits at a time.'
      using errcode = 'P0001', hint = 'habit_limit';
  end if;
  return new;
end;
$$;

create trigger habit_cycles_limit before insert or update of status on public.habit_cycles
  for each row execute function public.enforce_habit_limit();

-- ---------------------------------------------------------------------
-- habit_logs: one row per habit per day. One 'completed' row = one marble.
-- ---------------------------------------------------------------------
create table public.habit_logs (
  id                uuid primary key default gen_random_uuid(),
  user_id           uuid not null default auth.uid(),
  habit_id          uuid not null,
  log_date          date not null,                    -- the person's own calendar day
  status            text not null check (status in ('completed', 'skipped', 'cleared')),
  completed_at      timestamptz,
  note              text check (char_length(note) <= 500),
  source            text not null default 'app' check (source in ('app', 'import')),
  client_updated_at timestamptz not null default now(),
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade,
  -- Double taps and two phones can never make two marbles. user_id is in
  -- the key so a stranger probing someone else's habit learns nothing
  -- (a habit only ever has one owner, so the rule is the same).
  unique (user_id, habit_id, log_date),
  unique (id, user_id)
);

create index habit_logs_user_updated_idx on public.habit_logs (user_id, updated_at);
create index habit_logs_habit_date_idx on public.habit_logs (habit_id, log_date desc);
create trigger habit_logs_updated_at before update on public.habit_logs
  for each row execute function public.set_updated_at();

-- D4: days can be marked up to 7 days back and never in the future.
-- One day of slack each way covers time zones (the phone's "today"
-- can differ from the server's). Imports (later) aren't limited.
create or replace function public.check_log_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.source = 'app'
     and (tg_op = 'INSERT' or new.log_date is distinct from old.log_date)
     and (new.log_date > current_date + 1 or new.log_date < current_date - 8) then
    raise exception 'You can only mark today and the 7 days before it.'
      using errcode = 'P0001', hint = 'log_date_window';
  end if;
  return new;
end;
$$;

create trigger habit_logs_date_window before insert or update on public.habit_logs
  for each row execute function public.check_log_date();

-- Two phones, one habit, one day: the most recent action wins. An older
-- change arriving late (e.g. from a phone that was offline) is ignored.
create or replace function public.keep_newest_log()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.client_updated_at < old.client_updated_at then
    return null; -- skip this stale update
  end if;
  return new;
end;
$$;

create trigger habit_logs_newest_wins before update on public.habit_logs
  for each row execute function public.keep_newest_log();

-- ---------------------------------------------------------------------
-- habit_memories: photos and captions, scoped to a habit
-- ---------------------------------------------------------------------
create table public.habit_memories (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid(),
  habit_id     uuid not null,
  log_id       uuid,
  storage_path text not null unique check (char_length(storage_path) <= 300),
  caption      text check (char_length(caption) <= 300),
  taken_on     date not null default current_date,
  width        int check (width between 1 and 10000),
  height       int check (height between 1 and 10000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade,
  -- If the linked log goes, the memory stays (only the link is cleared).
  foreign key (log_id, user_id) references public.habit_logs (id, user_id) on delete set null (log_id),
  -- Photos live in the owner's own folder: {user_id}/{habit_id}/…
  check (storage_path like user_id::text || '/' || habit_id::text || '/%')
);

create index habit_memories_habit_taken_idx on public.habit_memories (habit_id, taken_on desc);
create trigger habit_memories_updated_at before update on public.habit_memories
  for each row execute function public.set_updated_at();

-- ---------------------------------------------------------------------
-- reminders: one per habit for now
-- ---------------------------------------------------------------------
create table public.reminders (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid(),
  habit_id    uuid not null,
  time_of_day time not null default '07:00',
  enabled     boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade,
  unique (user_id, habit_id)
);

create trigger reminders_updated_at before update on public.reminders
  for each row execute function public.set_updated_at();

-- =====================================================================
-- Row Level Security: each person sees and changes only their own rows
-- =====================================================================
alter table public.profiles       enable row level security;
alter table public.habits         enable row level security;
alter table public.habit_cycles   enable row level security;
alter table public.habit_logs     enable row level security;
alter table public.habit_memories enable row level security;
alter table public.reminders      enable row level security;

-- Signed-out visitors ("anon") get nothing at all.
revoke all on public.profiles, public.habits, public.habit_cycles,
  public.habit_logs, public.habit_memories, public.reminders from anon;

-- Signed-in people may use these tables, but only through the policies
-- below. Granted here on purpose, so the project can keep Supabase's
-- "Grant API access to new tables automatically" switched OFF: a table
-- someone adds later stays hidden until it is granted deliberately.
grant usage on schema public to authenticated;
grant select, update on public.profiles to authenticated;
grant select, insert, update, delete on public.habits, public.habit_cycles,
  public.habit_logs, public.habit_memories, public.reminders to authenticated;

-- Profiles: read and edit your own. Created by the sign-up trigger and
-- removed when the account is deleted, so no insert/delete policy.
create policy "Read own profile" on public.profiles
  for select to authenticated using (id = (select auth.uid()));
create policy "Update own profile" on public.profiles
  for update to authenticated using (id = (select auth.uid())) with check (id = (select auth.uid()));

-- The same four policies for every other table. "(select auth.uid())"
-- is evaluated once per query instead of once per row: faster.
do $$
declare
  t text;
begin
  foreach t in array array['habits', 'habit_cycles', 'habit_logs', 'habit_memories', 'reminders'] loop
    execute format(
      'create policy "Read own rows" on public.%I for select to authenticated using (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "Add own rows" on public.%I for insert to authenticated with check (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "Change own rows" on public.%I for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()))', t);
    execute format(
      'create policy "Delete own rows" on public.%I for delete to authenticated using (user_id = (select auth.uid()))', t);
  end loop;
end;
$$;
