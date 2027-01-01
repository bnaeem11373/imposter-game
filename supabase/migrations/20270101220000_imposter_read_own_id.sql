-- The API reads a new row's primary key back after saving it, so without this nobody can create an account.
-- People still only see their own row, and google_id stays hidden.
grant select (id) on public.imposter_profiles to authenticated;
