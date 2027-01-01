-- Imposter accounts and friends.
--
-- This Supabase project is shared with Safarpolis and Saap Seedhi, so one Google login can hold an
-- account in each. An Imposter account is only a row in imposter_profiles. Deleting it must never
-- delete the login, because Safarpolis rows are removed together with the login.
-- If the login is deleted from Safarpolis, user_id becomes null here and the row waits for
-- imposter_reclaim, which gives it back to the same Google account at the next sign-in.

create table public.imposter_profiles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique references auth.users (id) on delete set null,
  google_id text not null unique,
  handle text not null unique check (handle ~ '^[a-z0-9][a-z0-9._]{2,15}$'),
  name text not null check (name = btrim(name) and char_length(name) between 1 and 20),
  created_at timestamptz not null default now()
);

create table public.imposter_friends (
  asker uuid not null references public.imposter_profiles (id) on delete cascade,
  asked uuid not null references public.imposter_profiles (id) on delete cascade,
  accepted boolean not null default false,
  created_at timestamptz not null default now(),
  primary key (asker, asked),
  check (asker <> asked)
);
-- One link per pair, whoever asked first.
create unique index imposter_friends_pair on public.imposter_friends (least(asker, asked), greatest(asker, asked));
create index imposter_friends_asked on public.imposter_friends (asked);

alter table public.imposter_profiles enable row level security;
alter table public.imposter_friends enable row level security;

-- People reach only their own row, and only these columns. Friends are reached through the functions below.
revoke all on public.imposter_profiles, public.imposter_friends from anon, authenticated;
grant select (user_id, handle, name, created_at), insert (user_id, handle, name), update (handle, name), delete
  on public.imposter_profiles to authenticated;

create policy "imposter: read own account" on public.imposter_profiles
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "imposter: create own account" on public.imposter_profiles
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "imposter: edit own account" on public.imposter_profiles
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "imposter: delete own account" on public.imposter_profiles
  for delete to authenticated using ((select auth.uid()) = user_id);

-- The Google account comes from the login server, never from the player.
create function public.imposter_set_google_id() returns trigger
language plpgsql security definer set search_path to '' as $$
begin
  new.google_id := (select i.provider_id from auth.identities i
    where i.user_id = new.user_id and i.provider = 'google' limit 1);
  if new.google_id is null then raise exception 'sign_in'; end if;
  return new;
end $$;
create trigger imposter_set_google_id before insert on public.imposter_profiles
  for each row execute function public.imposter_set_google_id();

create function public.imposter_reclaim() returns boolean
language plpgsql security definer set search_path to '' as $$
begin
  if auth.uid() is null or exists (select 1 from public.imposter_profiles where user_id = auth.uid()) then
    return false;
  end if;
  update public.imposter_profiles p set user_id = auth.uid()
  from auth.identities i
  where p.user_id is null and i.user_id = auth.uid() and i.provider = 'google' and i.provider_id = p.google_id;
  return found;
end $$;

create function public.imposter_handle_free(wanted text) returns boolean
language sql stable security definer set search_path to '' as $$
  select (select auth.uid()) is not null and not exists (
    select 1 from public.imposter_profiles
    where handle = lower(wanted) and user_id is distinct from (select auth.uid())
  );
$$;

create function public.imposter_add_friend(friend_handle text) returns text
language plpgsql security definer set search_path to '' as $$
declare
  me uuid;
  other uuid;
  done boolean;
begin
  select id into me from public.imposter_profiles where user_id = auth.uid();
  if me is null then raise exception 'sign_in'; end if;
  select id into other from public.imposter_profiles where handle = lower(ltrim(btrim(friend_handle), '@'));
  if other is null then raise exception 'not_found'; end if;
  if other = me then raise exception 'own_handle'; end if;
  if (select count(*) from public.imposter_friends where asker = me and not accepted) >= 50 then
    raise exception 'too_many';
  end if;
  insert into public.imposter_friends (asker, asked) values (me, other) on conflict do nothing;
  if found then return 'waiting'; end if;
  -- They had already asked me, so this is a yes.
  update public.imposter_friends set accepted = true where asker = other and asked = me;
  select f.accepted into done from public.imposter_friends f
    where (f.asker = me and f.asked = other) or (f.asker = other and f.asked = me);
  return case when done then 'friend' else 'waiting' end;
end $$;

create function public.imposter_friend_list() returns table (handle text, name text, state text)
language sql stable security definer set search_path to '' as $$
  select p.handle, p.name,
    case when f.accepted then 'friend' when f.asked = me.id then 'asked_me' else 'waiting' end
  from public.imposter_profiles me
  join public.imposter_friends f on me.id in (f.asker, f.asked)
  join public.imposter_profiles p on p.id = case when f.asker = me.id then f.asked else f.asker end
  where me.user_id = (select auth.uid())
  order by f.created_at;
$$;

-- Removes a friend, turns down a request, or takes back your own.
create function public.imposter_remove_friend(friend_handle text) returns void
language sql security definer set search_path to '' as $$
  delete from public.imposter_friends f
  using public.imposter_profiles me, public.imposter_profiles p
  where me.user_id = (select auth.uid()) and p.handle = friend_handle
    and ((f.asker = me.id and f.asked = p.id) or (f.asker = p.id and f.asked = me.id));
$$;

revoke execute on function
  public.imposter_set_google_id(), public.imposter_reclaim(), public.imposter_handle_free(text),
  public.imposter_add_friend(text), public.imposter_friend_list(), public.imposter_remove_friend(text)
  from public, anon, authenticated;
grant execute on function
  public.imposter_reclaim(), public.imposter_handle_free(text), public.imposter_add_friend(text),
  public.imposter_friend_list(), public.imposter_remove_friend(text)
  to authenticated;
