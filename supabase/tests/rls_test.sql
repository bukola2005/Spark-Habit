-- Security and rules test. Run with: supabase/tests/run_local.sh
-- Each check prints PASS or stops with an error.
\set ON_ERROR_STOP on
\set QUIET on

-- Two people sign up (as the auth trigger would see it).
insert into auth.users (id, raw_user_meta_data) values
  ('11111111-1111-1111-1111-111111111111', '{"full_name": "Ada"}'),
  ('22222222-2222-2222-2222-222222222222', '{"full_name": "Bo"}');

create function pg_temp.as_user(u text) returns void language sql as $$
  select set_config('request.jwt.claims', json_build_object('sub', u)::text, false);
$$;

set role authenticated;

-- Ada creates a habit, a cycle and a log.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
insert into habits (id, name) values ('aaaaaaaa-0000-0000-0000-000000000001', 'Read');
insert into habit_cycles (habit_id, duration_type, start_date, end_date)
  values ('aaaaaaaa-0000-0000-0000-000000000001', '1m', current_date, current_date + 29);
insert into habit_logs (habit_id, log_date, status) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, 'completed');
select 'PASS profile created at sign-up: ' || display_name from profiles;

-- Bo can't see or touch any of it.
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select case when count(*) = 0 then 'PASS Bo sees none of Ada''s habits' else 'FAIL' end from habits;
select case when count(*) = 0 then 'PASS Bo sees none of Ada''s logs' else 'FAIL' end from habit_logs;
select case when count(*) = 1 then 'PASS Bo sees only his own profile' else 'FAIL' end from profiles;
update habits set name = 'hacked' where id = 'aaaaaaaa-0000-0000-0000-000000000001';
delete from habit_logs;

do $$ begin
  insert into habit_logs (habit_id, log_date, status) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, 'completed');
  raise exception 'FAIL Bo logged on Ada''s habit';
exception when foreign_key_violation then
  raise notice 'PASS Bo can''t add a marble to Ada''s habit (and learns nothing about it)';
end $$;

do $$ begin
  insert into habits (user_id, name) values ('11111111-1111-1111-1111-111111111111', 'sneaky');
  raise exception 'FAIL Bo created a habit for Ada';
exception when insufficient_privilege then
  raise notice 'PASS Bo can''t create habits in Ada''s account';
end $$;

-- Ada's data is untouched.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select case when name = 'Read' then 'PASS Ada''s habit unchanged' else 'FAIL' end from habits;
select case when count(*) = 1 then 'PASS Ada''s marble still there' else 'FAIL' end from habit_logs;

-- One log per habit per day: a second tick updates, never duplicates.
insert into habit_logs (habit_id, log_date, status, client_updated_at)
  values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, 'cleared', now() + interval '1 minute')
  on conflict (user_id, habit_id, log_date) do update set status = excluded.status, client_updated_at = excluded.client_updated_at;
select case when count(*) = 1 and min(status) = 'cleared' then 'PASS one log per day (tick merged)' else 'FAIL' end from habit_logs;

-- Newest action wins: an older change arriving late is ignored.
update habit_logs set status = 'completed', client_updated_at = now() - interval '1 hour';
select case when status = 'cleared' then 'PASS late, older change ignored' else 'FAIL' end from habit_logs;

-- Marking window: 7 days back yes, 10 days back no, next week no.
insert into habit_logs (habit_id, log_date, status) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date - 7, 'completed');
select 'PASS can mark 7 days back';
do $$ begin
  insert into habit_logs (habit_id, log_date, status) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date - 10, 'completed');
  raise exception 'FAIL logged 10 days back';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'PASS can''t mark 10 days back';
end $$;
do $$ begin
  insert into habit_logs (habit_id, log_date, status) values ('aaaaaaaa-0000-0000-0000-000000000001', current_date + 7, 'completed');
  raise exception 'FAIL logged next week';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'PASS can''t mark future days';
end $$;

-- Cycles: max 3 months.
do $$ begin
  insert into habits (id, name) values ('aaaaaaaa-0000-0000-0000-0000000000ff', 'Long');
  insert into habit_cycles (habit_id, duration_type, start_date, end_date)
    values ('aaaaaaaa-0000-0000-0000-0000000000ff', '3m', current_date, current_date + 120);
  raise exception 'FAIL 4-month cycle allowed';
exception when check_violation then
  raise notice 'PASS cycles can''t exceed 3 months';
end $$;

-- 5-habit limit: habits 2..5 are fine, the 6th is refused.
do $$
declare i int;
begin
  for i in 2..5 loop
    insert into habits (id, name) values (('aaaaaaaa-0000-0000-0000-00000000000' || i)::uuid, 'Habit ' || i);
    insert into habit_cycles (habit_id, duration_type, start_date, end_date)
      values (('aaaaaaaa-0000-0000-0000-00000000000' || i)::uuid, '7d', current_date, current_date + 6);
  end loop;
  raise notice 'PASS five active habits allowed';
  insert into habits (id, name) values ('aaaaaaaa-0000-0000-0000-000000000006', 'Sixth');
  insert into habit_cycles (habit_id, duration_type, start_date, end_date)
    values ('aaaaaaaa-0000-0000-0000-000000000006', '7d', current_date, current_date + 6);
  raise exception 'FAIL sixth habit allowed';
exception when raise_exception then
  if sqlerrm like 'FAIL%' then raise; end if;
  raise notice 'PASS sixth active habit refused: %', sqlerrm;
end $$;

-- Memories: photos must sit in your own folder.
insert into habit_memories (habit_id, storage_path)
  values ('aaaaaaaa-0000-0000-0000-000000000001', '11111111-1111-1111-1111-111111111111/aaaaaaaa-0000-0000-0000-000000000001/m1.webp');
select 'PASS memory saved in own folder';
do $$ begin
  insert into habit_memories (habit_id, storage_path)
    values ('aaaaaaaa-0000-0000-0000-000000000001', '22222222-2222-2222-2222-222222222222/x/m2.webp');
  raise exception 'FAIL memory pointed at Bo''s folder';
exception when check_violation then
  raise notice 'PASS memory can''t point into someone else''s folder';
end $$;

-- Storage: Ada can upload to her folder, not Bo's.
insert into storage.objects (bucket_id, name) values ('memories', '11111111-1111-1111-1111-111111111111/h/p.webp');
select 'PASS Ada uploads to her own photo folder';
do $$ begin
  insert into storage.objects (bucket_id, name) values ('memories', '22222222-2222-2222-2222-222222222222/h/p.webp');
  raise exception 'FAIL Ada wrote into Bo''s photo folder';
exception when insufficient_privilege then
  raise notice 'PASS Ada can''t upload into Bo''s photo folder';
end $$;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select case when count(*) = 0 then 'PASS Bo can''t see Ada''s photos' else 'FAIL' end from storage.objects;

-- Focus timer: Ada turns it on and saves a session; Bo sees and adds nothing.
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
update habits set focus_enabled = true, focus_goal = 2 where id = 'aaaaaaaa-0000-0000-0000-000000000001';
insert into focus_sessions (habit_id, log_date, started_at, ended_at, planned_minutes, focused_seconds, completed)
  values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, now() - interval '25 minutes', now(), 25, 1500, true);
select case when count(*) = 1 then 'PASS Ada saves a focus session' else 'FAIL' end from focus_sessions;
do $$ begin
  insert into focus_sessions (habit_id, log_date, started_at, ended_at, planned_minutes, focused_seconds)
    values ('aaaaaaaa-0000-0000-0000-000000000001', current_date - 10, now(), now(), 25, 60);
  raise exception 'FAIL focus session saved 10 days back';
exception when raise_exception then
  raise notice 'PASS can''t save a focus session 10 days back';
end $$;
do $$ begin
  insert into focus_sessions (habit_id, log_date, started_at, ended_at, planned_minutes, focused_seconds)
    values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, now(), now(), 25, 99999);
  raise exception 'FAIL impossible focus time saved';
exception when check_violation then
  raise notice 'PASS impossible focus times refused';
end $$;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');
select case when count(*) = 0 then 'PASS Bo can''t see Ada''s focus sessions' else 'FAIL' end from focus_sessions;
do $$ begin
  insert into focus_sessions (habit_id, log_date, started_at, ended_at, planned_minutes, focused_seconds)
    values ('aaaaaaaa-0000-0000-0000-000000000001', current_date, now(), now(), 25, 60);
  raise exception 'FAIL Bo added focus time to Ada''s habit';
exception when foreign_key_violation then
  raise notice 'PASS Bo can''t add focus time to Ada''s habit';
end $$;
delete from focus_sessions;
select pg_temp.as_user('11111111-1111-1111-1111-111111111111');
select case when count(*) = 1 then 'PASS Ada''s focus session still there' else 'FAIL' end from focus_sessions;
select pg_temp.as_user('22222222-2222-2222-2222-222222222222');

-- Signed-out visitors see nothing.
reset role;
set role anon;
do $$ begin
  perform * from public.habits;
  raise exception 'FAIL anon read habits';
exception when insufficient_privilege then
  raise notice 'PASS signed-out visitors can''t read anything';
end $$;
do $$ begin
  perform * from public.focus_sessions;
  raise exception 'FAIL anon read focus sessions';
exception when insufficient_privilege then
  raise notice 'PASS signed-out visitors can''t read focus sessions';
end $$;
reset role;
select 'ALL CHECKS PASSED';
