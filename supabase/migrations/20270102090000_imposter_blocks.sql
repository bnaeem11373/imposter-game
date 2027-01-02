-- Blocking a player. Reached only through the functions below. Reports go to report_player, which all three
-- apps share (server/supabase/migrations/0006_safety.sql in the wayfarer repository).
create table public.imposter_blocks (
  blocker uuid not null references public.imposter_profiles (id) on delete cascade,
  blocked uuid not null references public.imposter_profiles (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker, blocked),
  check (blocker <> blocked)
);
create index imposter_blocks_blocked on public.imposter_blocks (blocked);
alter table public.imposter_blocks enable row level security;
revoke all on public.imposter_blocks from public, anon, authenticated;

-- Blocking also ends the friendship, a request either way, and room invites.
create function public.imposter_block(friend_handle text) returns void
language plpgsql security definer set search_path = '' as $$
declare
  me uuid := (select id from public.imposter_profiles where user_id = auth.uid());
  them uuid := (select id from public.imposter_profiles where handle = friend_handle);
begin
  if me is null or them is null or me = them then return; end if;
  insert into public.imposter_blocks (blocker, blocked) values (me, them) on conflict do nothing;
  delete from public.imposter_invites where (sender = me and receiver = them) or (sender = them and receiver = me);
  delete from public.imposter_friends where (asker = me and asked = them) or (asker = them and asked = me);
end $$;

create function public.imposter_unblock(friend_handle text) returns void
language sql security definer set search_path = '' as $$
  delete from public.imposter_blocks b using public.imposter_profiles me, public.imposter_profiles p
  where me.user_id = auth.uid() and b.blocker = me.id and p.handle = friend_handle and b.blocked = p.id;
$$;

create function public.imposter_blocked() returns table (handle text, name text)
language sql stable security definer set search_path = '' as $$
  select p.handle, p.name from public.imposter_profiles me
  join public.imposter_blocks b on b.blocker = me.id join public.imposter_profiles p on p.id = b.blocked
  where me.user_id = auth.uid() order by b.created_at;
$$;

-- Someone who blocked you looks the same as someone who isn't there.
create function public.imposter_refuse_blocked() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  if exists (select 1 from public.imposter_blocks where blocker = new.asker and blocked = new.asked) then
    raise exception 'you_blocked';
  end if;
  if exists (select 1 from public.imposter_blocks where blocker = new.asked and blocked = new.asker) then
    raise exception 'not_found';
  end if;
  return new;
end $$;
create trigger imposter_refuse_blocked before insert or update on public.imposter_friends
  for each row execute function public.imposter_refuse_blocked();

revoke execute on function public.imposter_block(text), public.imposter_unblock(text), public.imposter_blocked(), public.imposter_refuse_blocked()
  from public, anon, authenticated;
grant execute on function public.imposter_block(text), public.imposter_unblock(text), public.imposter_blocked() to authenticated;
