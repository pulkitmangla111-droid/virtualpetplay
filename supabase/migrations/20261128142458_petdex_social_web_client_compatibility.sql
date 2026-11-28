-- Compatibility aliases for the existing PetDex social schema.
-- All existing tables, policies and records are retained.
alter table public.pet_customizations add column if not exists user_id uuid default auth.uid(), add column if not exists name text, add column if not exists appearance jsonb not null default '{}'::jsonb;
alter table public.pet_interactions add column if not exists xp_awarded integer not null default 0;
alter table public.achievements add column if not exists key text, add column if not exists title text, add column if not exists icon text not null default 'award', add column if not exists sort_order integer not null default 0;
alter table public.user_achievements add column if not exists achievement_key text, add column if not exists unlocked_at timestamptz default now();
alter table public.posts add column if not exists user_id uuid default auth.uid(), add column if not exists image_url text, add column if not exists is_removed boolean not null default false;
alter table public.comments add column if not exists user_id uuid default auth.uid(), add column if not exists is_approved boolean not null default true, add column if not exists is_removed boolean not null default false;
alter table public.follows add column if not exists following_id uuid;
alter table public.notifications add column if not exists actor_id uuid, add column if not exists title text, add column if not exists body text, add column if not exists link text, add column if not exists is_read boolean not null default false;
alter table public.reports add column if not exists target_type text, add column if not exists target_id uuid;

create or replace function public.petdex_sync_customization_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.user_id := coalesce(new.user_id, auth.uid());
  new.name := coalesce(new.name, new.preset_name, 'Default');
  new.preset_name := coalesce(new.preset_name, new.name);
  if new.appearance is null or new.appearance='{}'::jsonb then new.appearance := coalesce(new.config,'{}'::jsonb); end if;
  if new.config is null or new.config='{}'::jsonb then new.config := coalesce(new.appearance,'{}'::jsonb); end if;
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_customization_aliases on public.pet_customizations;
create trigger trg_petdex_sync_customization_aliases before insert or update on public.pet_customizations for each row execute function public.petdex_sync_customization_aliases();

create or replace function public.petdex_sync_achievement_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.key := coalesce(new.key,new.id); new.id := coalesce(new.id,new.key);
  new.title := coalesce(new.title,new.name,new.key); new.name := coalesce(new.name,new.title);
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_achievement_aliases on public.achievements;
create trigger trg_petdex_sync_achievement_aliases before insert or update on public.achievements for each row execute function public.petdex_sync_achievement_aliases();

create or replace function public.petdex_sync_user_achievement_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.achievement_key := coalesce(new.achievement_key,new.achievement_id);
  new.achievement_id := coalesce(new.achievement_id,new.achievement_key);
  new.unlocked_at := coalesce(new.unlocked_at,new.earned_at,now());
  new.earned_at := coalesce(new.earned_at,new.unlocked_at);
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_user_achievement_aliases on public.user_achievements;
create trigger trg_petdex_sync_user_achievement_aliases before insert or update on public.user_achievements for each row execute function public.petdex_sync_user_achievement_aliases();

create or replace function public.petdex_sync_post_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.user_id := coalesce(new.user_id,new.author_id,auth.uid()); new.author_id := coalesce(new.author_id,new.user_id);
  new.image_url := coalesce(new.image_url,new.image_path); new.image_path := coalesce(new.image_path,new.image_url);
  if new.is_removed then new.hidden := true; elsif new.hidden then new.is_removed := true; end if;
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_post_aliases on public.posts;
create trigger trg_petdex_sync_post_aliases before insert or update on public.posts for each row execute function public.petdex_sync_post_aliases();

create or replace function public.petdex_sync_comment_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.user_id := coalesce(new.user_id,new.author_id,auth.uid()); new.author_id := coalesce(new.author_id,new.user_id);
  if new.is_removed then new.hidden := true; elsif new.hidden then new.is_removed := true; end if;
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_comment_aliases on public.comments;
create trigger trg_petdex_sync_comment_aliases before insert or update on public.comments for each row execute function public.petdex_sync_comment_aliases();

create or replace function public.petdex_sync_follow_aliases() returns trigger language plpgsql set search_path=public as $$
begin new.following_id := coalesce(new.following_id,new.followee_id); new.followee_id := coalesce(new.followee_id,new.following_id); return new; end; $$;
drop trigger if exists trg_petdex_sync_follow_aliases on public.follows;
create trigger trg_petdex_sync_follow_aliases before insert or update on public.follows for each row execute function public.petdex_sync_follow_aliases();

create or replace function public.petdex_sync_notification_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.title := coalesce(new.title,new.data->>'title','PetDex update'); new.body := coalesce(new.body,new.data->>'body');
  new.link := coalesce(new.link,new.data->>'link');
  if new.is_read is distinct from old.is_read then new.read := new.is_read; elsif new.read is distinct from old.read then new.is_read := new.read; end if;
  new.data := coalesce(new.data,'{}'::jsonb) || jsonb_strip_nulls(jsonb_build_object('title',new.title,'body',new.body,'link',new.link,'actor_id',new.actor_id));
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_notification_aliases on public.notifications;
create trigger trg_petdex_sync_notification_aliases before insert or update on public.notifications for each row execute function public.petdex_sync_notification_aliases();

create or replace function public.petdex_sync_report_aliases() returns trigger language plpgsql set search_path=public as $$
begin
  new.target_type := coalesce(new.target_type,case when new.post_id is not null then 'post' when new.comment_id is not null then 'comment' else 'pet' end);
  new.target_id := coalesce(new.target_id,new.post_id,new.comment_id);
  if new.target_type='post' then new.post_id := coalesce(new.post_id,new.target_id); elsif new.target_type='comment' then new.comment_id := coalesce(new.comment_id,new.target_id); end if;
  return new;
end; $$;
drop trigger if exists trg_petdex_sync_report_aliases on public.reports;
create trigger trg_petdex_sync_report_aliases before insert or update on public.reports for each row execute function public.petdex_sync_report_aliases();

create table if not exists public.pet_likes (pet_id uuid not null references public.pets(id) on delete cascade, user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade, created_at timestamptz not null default now(), primary key(pet_id,user_id));
create table if not exists public.post_likes (post_id uuid not null references public.posts(id) on delete cascade, user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade, created_at timestamptz not null default now(), primary key(post_id,user_id));
alter table public.pet_likes enable row level security; alter table public.post_likes enable row level security;
drop policy if exists petdex_pet_likes_read on public.pet_likes;
create policy petdex_pet_likes_read on public.pet_likes for select to authenticated using(true);
drop policy if exists petdex_pet_likes_insert_own on public.pet_likes;
create policy petdex_pet_likes_insert_own on public.pet_likes for insert to authenticated with check(user_id=(select auth.uid()));
drop policy if exists petdex_pet_likes_delete_own on public.pet_likes;
create policy petdex_pet_likes_delete_own on public.pet_likes for delete to authenticated using(user_id=(select auth.uid()));
drop policy if exists petdex_post_likes_read on public.post_likes;
create policy petdex_post_likes_read on public.post_likes for select to authenticated using(true);
drop policy if exists petdex_post_likes_insert_own on public.post_likes;
create policy petdex_post_likes_insert_own on public.post_likes for insert to authenticated with check(user_id=(select auth.uid()));
drop policy if exists petdex_post_likes_delete_own on public.post_likes;
create policy petdex_post_likes_delete_own on public.post_likes for delete to authenticated using(user_id=(select auth.uid()));
grant select,insert,delete on public.pet_likes,public.post_likes to authenticated;

update public.pet_customizations set user_id=coalesce(user_id,auth.uid()),name=coalesce(name,preset_name),appearance=coalesce(config,'{}'::jsonb);
update public.achievements set key=id,title=name;
update public.user_achievements set achievement_key=achievement_id,unlocked_at=earned_at;
update public.posts set user_id=author_id,image_url=image_path,is_removed=hidden;
update public.comments set user_id=author_id,is_removed=hidden;
update public.follows set following_id=followee_id;
update public.notifications set title=data->>'title',body=data->>'body',link=data->>'link',is_read=read;
update public.reports set target_type=case when post_id is not null then 'post' when comment_id is not null then 'comment' else 'pet' end,target_id=coalesce(post_id,comment_id);
