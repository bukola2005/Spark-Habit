-- Minimal stand-ins for what a real Supabase project already has, so the
-- migrations and RLS tests can run on plain Postgres (no Supabase needed).
-- NOT a migration: never run this on the real project.
create role anon nologin;
create role authenticated nologin;
create schema auth;
create table auth.users (id uuid primary key, raw_user_meta_data jsonb default '{}'::jsonb);
-- Same behaviour as Supabase's auth.uid(): the "sub" claim of the JWT.
create function auth.uid() returns uuid language sql stable as $$
  select nullif(current_setting('request.jwt.claims', true)::jsonb ->> 'sub', '')::uuid
$$;
grant usage on schema auth to anon, authenticated;
create schema storage;
create table storage.buckets (id text primary key, name text, public boolean, file_size_limit bigint, allowed_mime_types text[]);
create table storage.objects (id uuid primary key default gen_random_uuid(), bucket_id text, name text);
alter table storage.objects enable row level security;
create function storage.foldername(name text) returns text[] language sql immutable as $$
  select (string_to_array(name, '/'))[1:array_length(string_to_array(name, '/'), 1) - 1]
$$;
grant usage on schema storage to anon, authenticated;
grant all on storage.objects to authenticated;
grant usage on schema public to anon, authenticated;
-- No automatic table grants: like a project with "Grant API access to new
-- tables automatically" switched off, so the migration's own grants are tested.
