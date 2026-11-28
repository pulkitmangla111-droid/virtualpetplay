/*
# PetDex core schema: profiles, pets, images, customizations, interactions, achievements, AI generations

1. New Tables
- `profiles`: public user profile (1:1 with auth.users). Stores username, display name, avatar,
  bio, country, privacy flag, ban flag.
- `admin_users`: rows grant admin dashboard access (first registered user is auto-granted).
- `pets`: a recreated pet. Includes identity fields (name, species, breed, gender, birthday,
  personality, traits, description), appearance JSON for the character renderer, privacy flags,
  and live care stats (happiness, energy, hunger, xp, level, friendship).
- `pet_images`: image records for a pet (original photo, generated character, snapshots).
- `pet_customizations`: named appearance presets saved by the owner.
- `pet_interactions`: log of care actions (feed/play/pet/toy/rest/explore) with xp awarded.
- `achievements`: catalog of achievement badges (seeded).
- `user_achievements`: unlocks per user, awarded by server triggers only.
- `ai_generations`: generation request log (photo, style, status, error) for tracking and limits.

2. Functions and Triggers (server-enforced logic)
- `handle_new_user_trigger`: creates a profiles row for every new auth user; the first user
  becomes an admin.
- `award_achievement(user, key)`: idempotent unlock + notification.
- `pet_action(pet_id, action)`: the ONLY way to change pet stats. Validates the action,
  clamps values, awards small xp, logs the interaction, and handles level-ups.
- Triggers award achievements on real events (first pet, 3 pets, first customization,
  first level up, 7-day activity) and create notifications for level-ups.

3. Security
- RLS enabled on every table.
- Owner-scoped CRUD for private data (pets, images, customizations, AI logs).
- Public read only for public pets of non-banned users; owner always sees own rows.
- Stat columns are not directly updatable through the API: UPDATE grants on pets are
  column-restricted to identity/identity-look fields. Stats only change via pet_action().
- Grants limited to authenticated role (+ service_role where needed).
*/

-- ============ PROFILES ============
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check (char_length(username) between 3 and 24),
  display_name text check (char_length(display_name) <= 40),
  avatar_url text,
  bio text check (char_length(bio) <= 280),
  country text check (char_length(country) <= 60),
  is_private boolean not null default false,
  is_banned boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

-- ============ PETS ============
create table if not exists public.pets (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  species text not null check (species in ('dog','cat','rabbit','bird','hamster','guinea_pig','turtle','fish','other')),
  breed text check (char_length(breed) <= 60),
  gender text check (gender in ('male','female','unknown')),
  birth_date date,
  personality text check (char_length(personality) <= 40),
  traits text check (char_length(traits) <= 240),
  description text check (char_length(description) <= 1000),
  photo_url text,
  photo_public boolean not null default false,
  character_image_url text,
  appearance jsonb not null default '{}'::jsonb,
  is_public boolean not null default false,
  is_favorite boolean not null default false,
  xp integer not null default 0 check (xp >= 0 and xp <= 100000),
  level integer not null default 1 check (level >= 1),
  happiness integer not null default 80 check (happiness between 0 and 100),
  energy integer not null default 80 check (energy between 0 and 100),
  hunger integer not null default 70 check (hunger between 0 and 100),
  friendship integer not null default 0 check (friendship >= 0 and friendship <= 10000),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_pets_user on public.pets(user_id);
create index if not exists idx_pets_public on public.pets(is_public) where is_public;
create index if not exists idx_pets_created on public.pets(created_at desc);

-- ============ PET IMAGES ============
create table if not exists public.pet_images (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  kind text not null check (kind in ('original','generated','snapshot')),
  storage_path text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_pet_images_pet on public.pet_images(pet_id);

-- ============ PET CUSTOMIZATIONS (presets) ============
create table if not exists public.pet_customizations (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  name text not null check (char_length(name) between 1 and 40),
  appearance jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists idx_pet_customizations_pet on public.pet_customizations(pet_id);

-- ============ PET INTERACTIONS ============
create table if not exists public.pet_interactions (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  action text not null check (action in ('feed','play','pet','toy','rest','explore')),
  xp_awarded integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_pet_interactions_pet on public.pet_interactions(pet_id, created_at desc);

-- ============ ACHIEVEMENTS ============
create table if not exists public.achievements (
  key text primary key,
  title text not null,
  description text not null,
  icon text not null default 'award',
  xp_reward integer not null default 0,
  sort_order integer not null default 0
);

insert into public.achievements (key, title, description, icon, xp_reward, sort_order) values
  ('first_pet', 'First Pet Created', 'Created your first recreated pet', 'heart', 50, 1),
  ('first_recreation', 'AI Apprentice', 'Completed your first AI recreation', 'sparkles', 75, 2),
  ('first_customization', 'Style Icon', 'Saved your first customization', 'palette', 40, 3),
  ('first_level_up', 'Growing Strong', 'Leveled up a pet for the first time', 'trending-up', 60, 4),
  ('first_post', 'Community Voice', 'Published your first community post', 'message-circle', 40, 5),
  ('pet_collector', 'Pet Collector', 'Own three recreated pets at once', 'layers', 80, 6),
  ('seven_day', 'Devoted Friend', 'Cared for pets on seven different days', 'calendar', 120, 7)
on conflict (key) do nothing;

create table if not exists public.user_achievements (
  user_id uuid not null references auth.users(id) on delete cascade,
  achievement_key text not null references public.achievements(key) on delete cascade,
  unlocked_at timestamptz not null default now(),
  primary key (user_id, achievement_key)
);

create index if not exists idx_user_achievements_user on public.user_achievements(user_id);

-- ============ AI GENERATIONS ============
create table if not exists public.ai_generations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pet_id uuid references public.pets(id) on delete set null,
  photo_path text,
  style text not null,
  status text not null default 'pending' check (status in ('pending','succeeded','failed')),
  error text,
  created_at timestamptz not null default now()
);

create index if not exists idx_ai_generations_user on public.ai_generations(user_id, created_at desc);

-- ============ NOTIFICATIONS (used by triggers everywhere) ============
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  actor_id uuid references auth.users(id) on delete set null,
  type text not null check (type in ('like','comment','follow','achievement','level','system')),
  title text not null,
  body text,
  link text,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_notifications_user on public.notifications(user_id, created_at desc);

-- ============ HELPER: AWARD ACHIEVEMENT ============
create or replace function public.award_achievement(p_user uuid, p_key text)
returns void
language plpgsql
security definer
set search_path = public
as $$
declare v_title text; v_desc text; v_xp integer;
begin
  if p_user is null then return; end if;
  insert into user_achievements (user_id, achievement_key)
  values (p_user, p_key)
  on conflict (user_id, achievement_key) do nothing;

  if found then
    select a.title, a.description, a.xp_reward into v_title, v_desc, v_xp
    from achievements a where a.key = p_key;
    insert into notifications (user_id, type, title, body, link)
    values (p_user, 'achievement', 'Achievement unlocked: ' || v_title, v_desc, '/achievements');
  end if;
end;
$$;

-- ============ NEW USER TRIGGER ============
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into profiles (id, username)
  values (
    new.id,
    'pet_' || substr(replace(new.id::text, '-', ''), 1, 10)
  )
  on conflict (id) do nothing;

  if (select count(*) from admin_users) = 0 then
    insert into admin_users (user_id) values (new.id) on conflict do nothing;
  end if;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute function public.handle_new_user();

-- ============ ACHIEVEMENT TRIGGERS ============
create or replace function public.on_pet_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_count integer;
begin
  perform award_achievement(new.user_id, 'first_pet');
  select count(*) into v_count from pets where user_id = new.user_id;
  if v_count >= 3 then
    perform award_achievement(new.user_id, 'pet_collector');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_pet_created on public.pets;
create trigger trg_pet_created
after insert on public.pets
for each row execute function public.on_pet_created();

create or replace function public.on_customization_saved()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform award_achievement(new.user_id, 'first_customization');
  return new;
end;
$$;

drop trigger if exists trg_customization_saved on public.pet_customizations;
create trigger trg_customization_saved
after insert on public.pet_customizations
for each row execute function public.on_customization_saved();

create or replace function public.on_pet_leveled()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if new.level > old.level then
    perform award_achievement(new.user_id, 'first_level_up');
    insert into notifications (user_id, type, title, body, link)
    values (new.user_id, 'level', new.name || ' reached level ' || new.level || '!', 'Keep caring for your pet to earn more experience.', '/pets/' || new.id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_pet_leveled on public.pets;
create trigger trg_pet_leveled
after update on public.pets
for each row execute function public.on_pet_leveled();

create or replace function public.on_interaction_logged()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_days integer;
begin
  select count(distinct date_trunc('day', created_at)) into v_days
  from pet_interactions where user_id = new.user_id;
  if v_days >= 7 then
    perform award_achievement(new.user_id, 'seven_day');
  end if;
  return new;
end;
$$;

drop trigger if exists trg_interaction_logged on public.pet_interactions;
create trigger trg_interaction_logged
after insert on public.pet_interactions
for each row execute function public.on_interaction_logged();

-- ============ PET ACTION RPC (the only way stats change) ============
create or replace function public.pet_action(p_pet_id uuid, p_action text)
returns public.pets
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user uuid := auth.uid();
  v_pet public.pets;
  v_xp integer := 0;
  v_new_level integer;
  v_level_before integer;
begin
  if v_user is null then
    raise exception 'auth_required';
  end if;

  if p_action not in ('feed','play','pet','toy','rest','explore') then
    raise exception 'invalid_action';
  end if;

  select * into v_pet from pets where id = p_pet_id and user_id = v_user;
  if not found then
    raise exception 'pet_not_found';
  end if;

  -- Forgiving rate limit: cooldown of 8 seconds between xp-earning actions on this pet
  if exists (
    select 1 from pet_interactions
    where pet_id = p_pet_id and created_at > now() - interval '8 seconds'
  ) then
    return v_pet;
  end if;

  v_level_before := v_pet.level;

  if p_action = 'feed' then
    v_pet.hunger := least(100, v_pet.hunger + 25);
    v_pet.energy := least(100, v_pet.energy + 5);
    v_pet.happiness := least(100, v_pet.happiness + 3);
    v_xp := 4;
  elsif p_action = 'play' then
    v_pet.happiness := least(100, v_pet.happiness + 20);
    v_pet.energy := greatest(0, v_pet.energy - 15);
    v_pet.hunger := greatest(0, v_pet.hunger - 10);
    v_xp := 8;
  elsif p_action = 'pet' then
    v_pet.happiness := least(100, v_pet.happiness + 8);
    v_xp := 2;
  elsif p_action = 'toy' then
    v_pet.happiness := least(100, v_pet.happiness + 14);
    v_pet.energy := greatest(0, v_pet.energy - 8);
    v_xp := 5;
  elsif p_action = 'rest' then
    v_pet.energy := least(100, v_pet.energy + 30);
    v_xp := 2;
  elsif p_action = 'explore' then
    v_pet.happiness := least(100, v_pet.happiness + 10);
    v_pet.energy := greatest(0, v_pet.energy - 12);
    v_pet.friendship := least(10000, v_pet.friendship + 2);
    v_xp := 6;
  end if;

  v_pet.xp := least(100000, v_pet.xp + v_xp);
  v_new_level := 1 + floor(v_pet.xp / 100.0)::int;
  v_pet.level := v_new_level;

  update pets set
    happiness = v_pet.happiness,
    energy = v_pet.energy,
    hunger = v_pet.hunger,
    friendship = v_pet.friendship,
    xp = v_pet.xp,
    level = v_pet.level,
    updated_at = now()
  where id = p_pet_id;

  insert into pet_interactions (pet_id, user_id, action, xp_awarded)
  values (p_pet_id, v_user, p_action, v_xp);

  if v_new_level > v_level_before and v_level_before = 1 then
    -- first level handled by trigger; nothing extra
  end if;

  return v_pet;
end;
$$;

revoke execute on function public.pet_action(uuid, text) from public, anon;
grant execute on function public.pet_action(uuid, text) to authenticated;

-- ============ GRANTS ============
grant usage on schema public to authenticated;

grant select, insert, update (username, display_name, avatar_url, bio, country, is_private, is_banned), delete
on public.profiles to authenticated;
grant select on public.admin_users to authenticated;
grant select, insert, update (name, breed, gender, birth_date, personality, traits, description, photo_url, photo_public, character_image_url, appearance, is_public, is_favorite), delete
on public.pets to authenticated;
grant select, insert, delete on public.pet_images to authenticated;
grant select, insert, delete on public.pet_customizations to authenticated;
grant select on public.pet_interactions to authenticated;
grant select on public.achievements to authenticated;
grant select, insert, delete on public.user_achievements to authenticated;
grant select, insert on public.ai_generations to authenticated;
grant select, insert, update (is_read), delete on public.notifications to authenticated;
grant select on public.admin_users to service_role;
grant execute on function public.award_achievement(uuid, text) to service_role;
revoke execute on function public.award_achievement(uuid, text) from public, anon;

-- ============ RLS ============
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.pets enable row level security;
alter table public.pet_images enable row level security;
alter table public.pet_customizations enable row level security;
alter table public.pet_interactions enable row level security;
alter table public.achievements enable row level security;
alter table public.user_achievements enable row level security;
alter table public.ai_generations enable row level security;
alter table public.notifications enable row level security;

-- profiles
drop policy if exists "profiles_select" on public.profiles;
create policy "profiles_select" on public.profiles for select
to authenticated
using (
  id = auth.uid()
  or (is_private = false and is_banned = false)
  or exists (select 1 from admin_users a where a.user_id = auth.uid())
);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own" on public.profiles for insert
to authenticated with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

drop policy if exists "profiles_delete_own" on public.profiles;
create policy "profiles_delete_own" on public.profiles for delete
to authenticated using (id = auth.uid());

-- admin_users: only self row readable (used for UI gating)
drop policy if exists "admin_users_select_self" on public.admin_users;
create policy "admin_users_select_self" on public.admin_users for select
to authenticated using (user_id = auth.uid());

-- pets
drop policy if exists "pets_select" on public.pets;
create policy "pets_select" on public.pets for select
to authenticated
using (
  user_id = auth.uid()
  or (
    is_public = true
    and exists (
      select 1 from profiles p
      where p.id = pets.user_id and p.is_private = false and p.is_banned = false
    )
  )
);

drop policy if exists "pets_insert_own" on public.pets;
create policy "pets_insert_own" on public.pets for insert
to authenticated with check (user_id = auth.uid());

drop policy if exists "pets_update_own" on public.pets;
create policy "pets_update_own" on public.pets for update
to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

drop policy if exists "pets_delete_own" on public.pets;
create policy "pets_delete_own" on public.pets for delete
to authenticated using (user_id = auth.uid());

-- pet_images
drop policy if exists "pet_images_select_own" on public.pet_images;
create policy "pet_images_select_own" on public.pet_images for select
to authenticated using (user_id = auth.uid());
drop policy if exists "pet_images_insert_own" on public.pet_images;
create policy "pet_images_insert_own" on public.pet_images for insert
to authenticated with check (user_id = auth.uid());
drop policy if exists "pet_images_delete_own" on public.pet_images;
create policy "pet_images_delete_own" on public.pet_images for delete
to authenticated using (user_id = auth.uid());

-- pet_customizations
drop policy if exists "customizations_select_own" on public.pet_customizations;
create policy "customizations_select_own" on public.pet_customizations for select
to authenticated using (user_id = auth.uid());
drop policy if exists "customizations_insert_own" on public.pet_customizations;
create policy "customizations_insert_own" on public.pet_customizations for insert
to authenticated with check (user_id = auth.uid());
drop policy if exists "customizations_delete_own" on public.pet_customizations;
create policy "customizations_delete_own" on public.pet_customizations for delete
to authenticated using (user_id = auth.uid());

-- pet_interactions: owner reads own log
drop policy if exists "interactions_select_own" on public.pet_interactions;
create policy "interactions_select_own" on public.pet_interactions for select
to authenticated using (user_id = auth.uid());

-- achievements: readable catalog
drop policy if exists "achievements_select" on public.achievements;
create policy "achievements_select" on public.achievements for select
to authenticated using (true);

-- user_achievements: own + public unlocks for community display
drop policy if exists "user_achievements_select" on public.user_achievements;
create policy "user_achievements_select" on public.user_achievements for select
to authenticated
using (
  user_id = auth.uid()
  or exists (
    select 1 from profiles p
    where p.id = user_achievements.user_id and p.is_private = false and p.is_banned = false
  )
);

-- ai_generations: own only
drop policy if exists "ai_generations_select_own" on public.ai_generations;
create policy "ai_generations_select_own" on public.ai_generations for select
to authenticated using (user_id = auth.uid());
drop policy if exists "ai_generations_insert_own" on public.ai_generations;
create policy "ai_generations_insert_own" on public.ai_generations for insert
to authenticated with check (user_id = auth.uid());

-- notifications: own only
drop policy if exists "notifications_select_own" on public.notifications;
create policy "notifications_select_own" on public.notifications for select
to authenticated using (user_id = auth.uid());
drop policy if exists "notifications_update_own" on public.notifications;
create policy "notifications_update_own" on public.notifications for update
to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "notifications_delete_own" on public.notifications;
create policy "notifications_delete_own" on public.notifications for delete
to authenticated using (user_id = auth.uid());
