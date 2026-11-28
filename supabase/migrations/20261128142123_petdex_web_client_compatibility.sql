-- Backwards-compatible fields for the current PetDex web client.
-- Preserve existing tables, rows, policies and storage objects.
alter table public.profiles
  add column if not exists is_private boolean not null default false,
  add column if not exists is_banned boolean not null default false;

alter table public.pets
  add column if not exists user_id uuid default auth.uid(),
  add column if not exists species text,
  add column if not exists birth_date date,
  add column if not exists description text,
  add column if not exists photo_url text,
  add column if not exists photo_public boolean not null default false,
  add column if not exists character_image_url text,
  add column if not exists appearance jsonb not null default '{}'::jsonb,
  add column if not exists xp integer not null default 0,
  add column if not exists level integer not null default 1,
  add column if not exists happiness integer not null default 70,
  add column if not exists energy integer not null default 80,
  add column if not exists hunger integer not null default 70,
  add column if not exists friendship integer not null default 0,
  add column if not exists updated_at timestamptz not null default now();

alter table public.pet_images
  add column if not exists user_id uuid default auth.uid(),
  add column if not exists kind text not null default 'original',
  alter column mime set default 'image/jpeg',
  alter column bytes set default 0;

alter table public.ai_generations
  add column if not exists photo_path text;

create or replace function public.petdex_sync_legacy_pet_fields()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.user_id is null then new.user_id := coalesce(new.owner_id, auth.uid()); end if;
  if new.owner_id is null then new.owner_id := new.user_id; end if;
  if new.species is null then new.species := coalesce(new.animal_type, 'dog'); end if;
  if new.animal_type is null or (tg_op = 'INSERT' and new.species is not null) then new.animal_type := new.species; end if;
  if new.birth_date is null then new.birth_date := new.birthday; end if;
  if new.birthday is null then new.birthday := new.birth_date; end if;
  if new.character_image_url is null then new.character_image_url := new.character_image_path; end if;
  if new.character_image_path is null then new.character_image_path := new.character_image_url; end if;
  new.updated_at := now();
  return new;
end;
$$;

drop trigger if exists trg_petdex_sync_legacy_pet_fields on public.pets;
create trigger trg_petdex_sync_legacy_pet_fields before insert or update on public.pets
for each row execute function public.petdex_sync_legacy_pet_fields();

create or replace function public.petdex_sync_profile_flags()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.is_banned is distinct from old.is_banned then new.suspended := new.is_banned;
  elsif new.suspended is distinct from old.suspended then new.is_banned := new.suspended; end if;
  if new.is_private is distinct from old.is_private then new.is_public := not new.is_private;
  elsif new.is_public is distinct from old.is_public then new.is_private := not new.is_public; end if;
  return new;
end;
$$;

drop trigger if exists trg_petdex_sync_profile_flags on public.profiles;
create trigger trg_petdex_sync_profile_flags before update on public.profiles
for each row execute function public.petdex_sync_profile_flags();

create or replace function public.petdex_create_pet_stats()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  insert into public.pet_stats (pet_id, happiness, energy, hunger, xp, level, friendship_xp)
  values (new.id, new.happiness, new.energy, new.hunger, new.xp, new.level, new.friendship)
  on conflict (pet_id) do nothing;
  return new;
end;
$$;

drop trigger if exists trg_petdex_create_pet_stats on public.pets;
create trigger trg_petdex_create_pet_stats after insert on public.pets
for each row execute function public.petdex_create_pet_stats();

create or replace function public.petdex_sync_pet_stats()
returns trigger language plpgsql set search_path = public as $$
begin
  update public.pets set happiness = new.happiness, energy = new.energy, hunger = new.hunger,
    xp = new.xp, level = new.level, friendship = new.friendship_xp, updated_at = now()
  where id = new.pet_id;
  return new;
end;
$$;

drop trigger if exists trg_petdex_sync_pet_stats on public.pet_stats;
create trigger trg_petdex_sync_pet_stats after insert or update on public.pet_stats
for each row execute function public.petdex_sync_pet_stats();

update public.profiles set is_private = not is_public, is_banned = suspended;
update public.pets set user_id = owner_id, species = animal_type, birth_date = birthday,
  character_image_url = character_image_path;
