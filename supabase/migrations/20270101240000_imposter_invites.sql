-- Room invites between friends, and the friend's character in the friend list.

-- One row per pair, so asking again only refreshes it. Reached through the functions below.
create table public.imposter_invites (
  sender uuid not null references public.imposter_profiles (id) on delete cascade,
  receiver uuid not null references public.imposter_profiles (id) on delete cascade,
  room text not null check (room ~ '^[a-z0-9]{4}$'),
  created_at timestamptz not null default now(),
  primary key (sender, receiver)
);
create index imposter_invites_receiver on public.imposter_invites (receiver);
alter table public.imposter_invites enable row level security;
revoke all on public.imposter_invites from anon, authenticated;

-- A new set of columns needs a new function. Older copies of the game ignore the extra ones.
drop function public.imposter_friend_list();
create function public.imposter_friend_list()
returns table (handle text, name text, state text, outfit text, hood text, room text)
language sql stable security definer set search_path to '' as $$
  select p.handle, p.name,
    case when f.accepted then 'friend' when f.asked = me.id then 'asked_me' else 'waiting' end,
    p.outfit, p.hood, i.room
  from public.imposter_profiles me
  join public.imposter_friends f on me.id in (f.asker, f.asked)
  join public.imposter_profiles p on p.id = case when f.asker = me.id then f.asked else f.asker end
  left join public.imposter_invites i on f.accepted and i.sender = p.id and i.receiver = me.id
    and i.created_at > now() - interval '15 minutes'
  where me.user_id = (select auth.uid())
  order by f.created_at;
$$;

-- Only people who are already friends get it. Says how many that was.
create function public.imposter_invite(friend_handles text[], room_code text) returns integer
language sql security definer set search_path to '' as $$
  with sent as (
    insert into public.imposter_invites (sender, receiver, room)
    select me.id, p.id, lower(room_code)
    from public.imposter_profiles me
    join public.imposter_friends f on f.accepted and me.id in (f.asker, f.asked)
    join public.imposter_profiles p on p.id = case when f.asker = me.id then f.asked else f.asker end
    where me.user_id = (select auth.uid()) and p.handle = any (friend_handles)
    on conflict (sender, receiver) do update set room = excluded.room, created_at = now()
    returning 1
  )
  select count(*)::integer from sent;
$$;

-- The friend joined or said no.
create function public.imposter_close_invite(friend_handle text) returns void
language sql security definer set search_path to '' as $$
  delete from public.imposter_invites i
  using public.imposter_profiles me, public.imposter_profiles p
  where me.user_id = (select auth.uid()) and p.handle = friend_handle and i.sender = p.id and i.receiver = me.id;
$$;

-- The game started or the sender left, so the room can no longer be joined.
create function public.imposter_end_invites() returns void
language sql security definer set search_path to '' as $$
  delete from public.imposter_invites i using public.imposter_profiles me
  where me.user_id = (select auth.uid()) and i.sender = me.id;
$$;

revoke execute on function
  public.imposter_friend_list(), public.imposter_invite(text[], text),
  public.imposter_close_invite(text), public.imposter_end_invites()
  from public, anon, authenticated;
grant execute on function
  public.imposter_friend_list(), public.imposter_invite(text[], text),
  public.imposter_close_invite(text), public.imposter_end_invites()
  to authenticated;
