-- ==========================================================================================
-- FASHR — Lock the public anon key out of the application tables
--
-- Only needed on Supabase. Run it in the Supabase SQL editor once the deployed site uses
-- either DATABASE_URL (frontend/lib/db.ts) or, in older versions, the service-role key.
-- Running it while the site still uses the anon key will break history and ratings.
--
-- WHY THIS WORKS
-- NEXT_PUBLIC_SUPABASE_ANON_KEY is public by construction: the NEXT_PUBLIC_ prefix ships
-- it to every browser. Until now these tables had RLS disabled, so anyone holding that key
-- could read, insert and delete every user's rows straight against the Supabase REST API,
-- completely bypassing the Next.js routes and their user_id filters.
--
-- Enabling RLS with NO policies denies all access to the anon and authenticated roles.
-- The `postgres` role used by DATABASE_URL owns the tables, and service_role bypasses RLS, so
-- the API routes keep working unchanged.
-- Authorization now lives exclusively in those routes: verify the Clerk session, then
-- filter by that user's id on every query.
--
-- Covers the three tables the application uses. `users` holds emails, body types and sizes.
-- It was protected in the original schema, but this script does not assume the live table
-- still is; enabling RLS where it is already on is a no-op.
--
-- For a fresh database use scripts/schema.sql instead, which includes this step.
-- ==========================================================================================

alter table public.users            enable row level security;
alter table public.wardrobe_history enable row level security;
alter table public.product_ratings  enable row level security;

-- No CREATE POLICY statements. That is the point: default-deny for every role except the
-- owner and service_role. If you later add direct browser access to Supabase, add scoped policies
-- here rather than turning RLS back off.

-- ==========================================================================================
-- VERIFY
-- rowsecurity should be true for all three tables. The second query lists any policies:
--   * wardrobe_history and product_ratings should have none.
--   * users may still have the original schema's three "Users can ... own profile" policies.
--     They compare auth.uid(), which is NULL for the anon key, so they grant it nothing.
-- Any other policy listed here may be granting access and needs a look.
-- ==========================================================================================

select tablename, rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in ('users', 'wardrobe_history', 'product_ratings');

select tablename, policyname, roles, cmd, qual, with_check
from pg_policies
where schemaname = 'public'
  and tablename in ('users', 'wardrobe_history', 'product_ratings')
order by tablename, policyname;

-- ==========================================================================================
-- AFTER RUNNING
-- Rotate the anon key in the Supabase dashboard (Settings -> API). It has been readable by
-- every visitor and was, until this change, effectively an admin credential.
-- ==========================================================================================
