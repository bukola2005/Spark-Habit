-- =====================================================================
-- Private photo storage for memories
--
-- A private bucket: no public links. Each person can only read and
-- write files inside their own folder, named after their user id:
--   memories/{user_id}/{habit_id}/{memory_id}.webp
-- =====================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('memories', 'memories', false, 5242880, array['image/webp', 'image/jpeg', 'image/png'])
on conflict (id) do nothing;

create policy "Read own memory photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Upload own memory photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Replace own memory photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "Delete own memory photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'memories' and (storage.foldername(name))[1] = (select auth.uid())::text);
