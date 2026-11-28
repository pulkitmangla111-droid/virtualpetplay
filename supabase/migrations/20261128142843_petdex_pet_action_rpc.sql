create or replace function public.pet_action(p_pet_id uuid, p_action text)
returns public.pets language plpgsql security definer set search_path=public as $$
declare
  v_user uuid := auth.uid();
  v_pet public.pets;
  v_stats public.pet_stats;
  v_xp integer := 0;
begin
  if v_user is null then raise exception 'auth_required'; end if;
  if p_action not in ('feed','play','pet','toy','rest','explore') then raise exception 'invalid_action'; end if;
  select * into v_pet from public.pets where id=p_pet_id and owner_id=v_user for update;
  if not found then raise exception 'pet_not_found'; end if;
  select * into v_stats from public.pet_stats where pet_id=p_pet_id for update;
  if not found then
    insert into public.pet_stats(pet_id) values(p_pet_id) on conflict(pet_id) do nothing;
  end if;
  if exists(select 1 from public.pet_interactions where pet_id=p_pet_id and created_at>now()-interval '8 seconds') then return v_pet; end if;

  if p_action='feed' then
    update public.pet_stats set hunger=least(100,hunger+25),energy=least(100,energy+5),happiness=least(100,happiness+3),xp=xp+4,updated_at=now() where pet_id=p_pet_id; v_xp:=4;
  elsif p_action='play' then
    update public.pet_stats set happiness=least(100,happiness+20),energy=greatest(0,energy-15),hunger=greatest(0,hunger-10),xp=xp+8,updated_at=now() where pet_id=p_pet_id; v_xp:=8;
  elsif p_action='pet' then
    update public.pet_stats set happiness=least(100,happiness+8),xp=xp+2,updated_at=now() where pet_id=p_pet_id; v_xp:=2;
  elsif p_action='toy' then
    update public.pet_stats set happiness=least(100,happiness+14),energy=greatest(0,energy-8),xp=xp+5,updated_at=now() where pet_id=p_pet_id; v_xp:=5;
  elsif p_action='rest' then
    update public.pet_stats set energy=least(100,energy+30),xp=xp+2,updated_at=now() where pet_id=p_pet_id; v_xp:=2;
  elsif p_action='explore' then
    update public.pet_stats set happiness=least(100,happiness+10),energy=greatest(0,energy-12),friendship_xp=friendship_xp+2,xp=xp+6,updated_at=now() where pet_id=p_pet_id; v_xp:=6;
  end if;
  update public.pet_stats set level=greatest(1,1+floor(xp/100.0)::integer) where pet_id=p_pet_id;
  insert into public.pet_interactions(pet_id,user_id,action,xp_awarded) values(p_pet_id,v_user,p_action,v_xp);
  select * into v_pet from public.pets where id=p_pet_id;
  return v_pet;
end; $$;
revoke execute on function public.pet_action(uuid,text) from public,anon;
grant execute on function public.pet_action(uuid,text) to authenticated;
