alter table public.pet_images alter column owner_id set default auth.uid();
alter table public.pet_images alter column user_id set default auth.uid();
alter table public.ai_generations alter column user_id set default auth.uid();

create or replace function public.petdex_sync_image_owner()
returns trigger language plpgsql set search_path = public as $$
begin
  if new.owner_id is null then new.owner_id := coalesce(new.user_id, auth.uid()); end if;
  if new.user_id is null then new.user_id := new.owner_id; end if;
  return new;
end;
$$;

drop trigger if exists trg_petdex_sync_image_owner on public.pet_images;
create trigger trg_petdex_sync_image_owner before insert on public.pet_images
for each row execute function public.petdex_sync_image_owner();
