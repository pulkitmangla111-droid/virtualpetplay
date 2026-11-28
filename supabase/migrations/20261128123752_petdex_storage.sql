/*
# PetDex storage buckets and policies

1. Buckets
- `pet-photos` (private): original uploaded pet photographs. Owner-only access by default;
  a public pet profile serves them through a validating edge function.
- `pet-characters` (public): generated/manual character images shown on pet profiles.
- `avatars` (public): profile pictures.
- `post-images` (public): images attached to community posts (users choose to publish).

2. Security
- RLS policies on storage.objects:
  - Private bucket: users read/write only inside their own user-id folder.
  - Public buckets: anyone authenticated can upload only into their own folder;
    public read allowed for the public buckets.
- Path convention: `<user_id>/<filename>`.
*/

insert into storage.buckets (id, name, public)
values ('pet-photos', 'pet-photos', false)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('pet-characters', 'pet-characters', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('avatars', 'avatars', true)
on conflict (id) do nothing;

insert into storage.buckets (id, name, public)
values ('post-images', 'post-images', true)
on conflict (id) do nothing;

-- pet-photos (private)
drop policy if exists "pet_photos_owner_read" on storage.objects;
create policy "pet_photos_owner_read" on storage.objects for select
to authenticated
using (bucket_id = 'pet-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "pet_photos_owner_write" on storage.objects;
create policy "pet_photos_owner_write" on storage.objects for insert
to authenticated
with check (bucket_id = 'pet-photos' and (storage.foldername(name))[1] = auth.uid()::text);

drop policy if exists "pet_photos_owner_delete" on storage.objects;
create policy "pet_photos_owner_delete" on storage.objects for delete
to authenticated
using (bucket_id = 'pet-photos' and (storage.foldername(name))[1] = auth.uid()::text);

-- public buckets: upload into own folder, read by all
drop policy if exists "public_media_owner_write" on storage.objects;
create policy "public_media_owner_write" on storage.objects for insert
to authenticated
with check (
  bucket_id in ('pet-characters', 'avatars', 'post-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "public_media_owner_delete" on storage.objects;
create policy "public_media_owner_delete" on storage.objects for delete
to authenticated
using (
  bucket_id in ('pet-characters', 'avatars', 'post-images')
  and (storage.foldername(name))[1] = auth.uid()::text
);

drop policy if exists "public_media_read" on storage.objects;
create policy "public_media_read" on storage.objects for select
to authenticated, anon
using (bucket_id in ('pet-characters', 'avatars', 'post-images'));
