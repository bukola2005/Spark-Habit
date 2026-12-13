-- Focus timer (Pomodoro), decision D21.
-- A habit can switch the timer on. Each finished focus session is saved,
-- and once the day's goal is reached the app ticks the habit (one
-- habit_logs row, as for a normal tick).

-- ---------------------------------------------------------------------
-- Timer settings on each habit
-- ---------------------------------------------------------------------
alter table public.habits
  add column focus_enabled      boolean not null default false,
  add column focus_minutes      smallint not null default 25 check (focus_minutes between 5 and 90),
  add column break_minutes      smallint not null default 5 check (break_minutes between 1 and 30),
  add column long_break_minutes smallint not null default 15 check (long_break_minutes between 5 and 60),
  add column focus_goal         smallint not null default 1 check (focus_goal between 1 and 8);

-- ---------------------------------------------------------------------
-- focus_sessions: one row per focus session (breaks aren't saved)
-- ---------------------------------------------------------------------
create table public.focus_sessions (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid(),
  habit_id        uuid not null,
  log_date        date not null,                 -- the person's own calendar day
  started_at      timestamptz not null,
  ended_at        timestamptz not null,
  planned_minutes smallint not null check (planned_minutes between 5 and 90),
  -- Time actually spent focusing (pauses not counted). Capped at 3 hours.
  focused_seconds integer not null check (focused_seconds between 0 and 10800),
  completed       boolean not null default false, -- ran to the end, not stopped early
  created_at      timestamptz not null default now(),
  -- Can't be attached to someone else's habit (see habit_cycles).
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade,
  check (ended_at >= started_at),
  check (ended_at <= started_at + interval '12 hours')
);

create index focus_sessions_habit_date_idx on public.focus_sessions (habit_id, log_date desc);
create index focus_sessions_user_date_idx on public.focus_sessions (user_id, log_date desc);

-- Same day window as ticks: today and the 7 days before it.
create or replace function public.check_focus_date()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.log_date > current_date + 1 or new.log_date < current_date - 8 then
    raise exception 'Focus sessions can only be saved for today and the 7 days before it.'
      using errcode = 'P0001', hint = 'focus_date_window';
  end if;
  return new;
end;
$$;

create trigger focus_sessions_date_window before insert or update on public.focus_sessions
  for each row execute function public.check_focus_date();

-- ---------------------------------------------------------------------
-- Security: only your own sessions, signed-out visitors get nothing
-- ---------------------------------------------------------------------
alter table public.focus_sessions enable row level security;
revoke all on public.focus_sessions from anon;
grant select, insert, update, delete on public.focus_sessions to authenticated;

create policy "Read own rows" on public.focus_sessions
  for select to authenticated using (user_id = (select auth.uid()));
create policy "Add own rows" on public.focus_sessions
  for insert to authenticated with check (user_id = (select auth.uid()));
create policy "Change own rows" on public.focus_sessions
  for update to authenticated using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy "Delete own rows" on public.focus_sessions
  for delete to authenticated using (user_id = (select auth.uid()));
