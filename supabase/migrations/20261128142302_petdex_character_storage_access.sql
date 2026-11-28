update storage.buckets set public = true where id = 'pet-characters';

drop policy if exists "petdex_character_upload_own" on storage.objects;
create policy "petdex_character_upload_own" on storage.objects for insert to authenticated
with check (bucket_id = 'pet-characters' and (storage.foldername(name))[1] = (select auth.uid())::text);

drop policy if exists "petdex_character_delete_own" on storage.objects;
create policy "petdex_character_delete_own" on storage.objects for delete to authenticated
using (bucket_id = 'pet-characters' and (storage.foldername(name))[1] = (select auth.uid())::text);

revoke execute on function public.petdex_create_pet_stats() from public, anon, authenticated;
