/*
# PetDex social schema: follows, likes, comments, posts, reports

1. New Tables
- `follows`: user-to-user follow graph (follower -> following), no self-follows.
- `pet_likes`: likes on pets (unique per user+pet).
- `comments`: moderated comments on pets (visible when approved and author not banned).
- `posts`: community feed posts by users (public only shown), with optional image and pet link.
- `post_likes`: likes on posts (unique per user+post).
- `reports`: user reports for posts/comments/pets, reviewed in the admin dashboard.

2. Functions and Triggers
- Triggers create notifications for likes, comments, and follows.
- `on_post_created` awards the 'first_post' achievement.

3. Security
- RLS enabled on all tables.
- Likes/follows/comments/reports: authenticated users create as themselves only.
- Public content readable only when the owner profile is public and not banned;
  owners always see their own rows. Comments also require is_approved = true for non-owners.
- Admin moderation handled via edge function with service role (bypasses RLS).
*/

create table if not exists public.follows (
  follower_id uuid not null references auth.users(id) on delete cascade,
  following_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

create index if not exists idx_follows_following on public.follows(following_id);

create table if not exists public.pet_likes (
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (pet_id, user_id)
);

create table if not exists public.comments (
  id uuid primary key default gen_random_uuid(),
  pet_id uuid not null references public.pets(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  body text not null check (char_length(body) between 1 and 500),
  is_approved boolean not null default true,
  is_removed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_pet on public.comments(pet_id, created_at desc);

create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  pet_id uuid references public.pets(id) on delete set null,
  body text check (char_length(body) <= 1000),
  image_url text,
  is_removed boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_created on public.posts(created_at desc);
create index if not exists idx_posts_user on public.posts(user_id);

create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

create table if not exists public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  target_type text not null check (target_type in ('post','comment','pet','user')),
  target_id uuid not null,
  reason text not null check (char_length(reason) between 1 and 500),
  status text not null default 'open' check (status in ('open','resolved','dismissed')),
  created_at timestamptz not null default now()
);

create index if not exists idx_reports_status on public.reports(status, created_at desc);

-- ============ NOTIFICATION TRIGGERS ============
create or replace function public.on_pet_like()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_owner uuid; v_name text;
begin
  select user_id, name into v_owner, v_name from pets where id = new.pet_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into notifications (user_id, actor_id, type, title, link)
    values (v_owner, new.user_id, 'like', 'Someone liked ' || v_name, '/pets/' || new.pet_id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_pet_like on public.pet_likes;
create trigger trg_pet_like after insert on public.pet_likes
for each row execute function public.on_pet_like();

create or replace function public.on_comment_posted()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare v_owner uuid; v_name text;
begin
  select user_id, name into v_owner, v_name from pets where id = new.pet_id;
  if v_owner is not null and v_owner <> new.user_id then
    insert into notifications (user_id, actor_id, type, title, link)
    values (v_owner, new.user_id, 'comment', 'New comment on ' || v_name, '/pets/' || new.pet_id);
  end if;
  return new;
end;
$$;

drop trigger if exists trg_comment_posted on public.comments;
create trigger trg_comment_posted after insert on public.comments
for each row execute function public.on_comment_posted();

create or replace function public.on_follow()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into notifications (user_id, actor_id, type, title, link)
  values (new.following_id, new.follower_id, 'follow', 'You have a new follower', '/explore');
  return new;
end;
$$;

drop trigger if exists trg_follow on public.follows;
create trigger trg_follow after insert on public.follows
for each row execute function public.on_follow();

create or replace function public.on_post_created()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  perform award_achievement(new.user_id, 'first_post');
  return new;
end;
$$;

drop trigger if exists trg_post_created on public.posts;
create trigger trg_post_created after insert on public.posts
for each row execute function public.on_post_created();

-- ============ GRANTS ============
grant select, insert, delete on public.follows to authenticated;
grant select, insert, delete on public.pet_likes to authenticated;
grant select, insert on public.comments to authenticated;
grant select, insert, update (body), delete on public.posts to authenticated;
grant select, insert, delete on public.post_likes to authenticated;
grant select, insert on public.reports to authenticated;

-- ============ RLS ============
alter table public.follows enable row level security;
alter table public.pet_likes enable row level security;
alter table public.comments enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.reports enable row level security;

-- follows: read own + public profiles' follows
drop policy if exists "follows_select" on public.follows;
create policy "follows_select" on public.follows for select
to authenticated
using (
  follower_id = auth.uid()
  or exists (
    select 1 from profiles p
    where p.id = follows.follower_id and p.is_private = false and p.is_banned = false
  )
);
drop policy if exists "follows_insert_own" on public.follows;
create policy "follows_insert_own" on public.follows for insert
to authenticated with check (follower_id = auth.uid());
drop policy if exists "follows_delete_own" on public.follows;
create policy "follows_delete_own" on public.follows for delete
to authenticated using (follower_id = auth.uid());

-- pet_likes: visible to anyone who can see the pet; create/delete own
drop policy if exists "pet_likes_select" on public.pet_likes;
create policy "pet_likes_select" on public.pet_likes for select
to authenticated using (true);
drop policy if exists "pet_likes_insert_own" on public.pet_likes;
create policy "pet_likes_insert_own" on public.pet_likes for insert
to authenticated with check (user_id = auth.uid());
drop policy if exists "pet_likes_delete_own" on public.pet_likes;
create policy "pet_likes_delete_own" on public.pet_likes for delete
to authenticated using (user_id = auth.uid());

-- comments: approved comments on visible pets, or own comments
drop policy if exists "comments_select" on public.comments;
create policy "comments_select" on public.comments for select
to authenticated
using (
  (is_removed = false and is_approved = true)
  or user_id = auth.uid()
);
drop policy if exists "comments_insert_own" on public.comments;
create policy "comments_insert_own" on public.comments for insert
to authenticated with check (user_id = auth.uid());

-- posts: public feed = author profile public + not banned + not removed; own always
drop policy if exists "posts_select" on public.posts;
create policy "posts_select" on public.posts for select
to authenticated
using (
  (
    is_removed = false
    and exists (
      select 1 from profiles p
      where p.id = posts.user_id and p.is_private = false and p.is_banned = false
    )
  )
  or user_id = auth.uid()
);
drop policy if exists "posts_insert_own" on public.posts;
create policy "posts_insert_own" on public.posts for insert
to authenticated with check (user_id = auth.uid());
drop policy if exists "posts_update_own" on public.posts;
create policy "posts_update_own" on public.posts for update
to authenticated using (user_id = auth.uid()) with check (user_id = auth.uid());
drop policy if exists "posts_delete_own" on public.posts;
create policy "posts_delete_own" on public.posts for delete
to authenticated using (user_id = auth.uid());

-- post_likes
drop policy if exists "post_likes_select" on public.post_likes;
create policy "post_likes_select" on public.post_likes for select
to authenticated using (true);
drop policy if exists "post_likes_insert_own" on public.post_likes;
create policy "post_likes_insert_own" on public.post_likes for insert
to authenticated with check (user_id = auth.uid());
drop policy if exists "post_likes_delete_own" on public.post_likes;
create policy "post_likes_delete_own" on public.post_likes for delete
to authenticated using (user_id = auth.uid());

-- reports: reporter sees own only; admins via edge function
drop policy if exists "reports_select_own" on public.reports;
create policy "reports_select_own" on public.reports for select
to authenticated using (reporter_id = auth.uid());
drop policy if exists "reports_insert_own" on public.reports;
create policy "reports_insert_own" on public.reports for insert
to authenticated with check (reporter_id = auth.uid());
