-- The character travels with the account. Empty until someone picks one.
-- The game decides which names exist, and shows the plain hoodie for any it does not know.
alter table public.imposter_profiles
  add column outfit text check (outfit ~ '^[a-z]{1,20}$'),
  add column hood text check (hood ~ '^[a-z]{1,20}$');
grant select (outfit, hood), insert (outfit, hood), update (outfit, hood) on public.imposter_profiles to authenticated;
