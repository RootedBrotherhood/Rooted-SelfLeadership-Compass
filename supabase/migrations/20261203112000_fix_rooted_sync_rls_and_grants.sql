-- Migration: Fix rooted_sync permissions (42501), consolidate RLS policies, and optimize auth_rls_initplan
CREATE SCHEMA IF NOT EXISTS supabase_migrations;
CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
    version TEXT PRIMARY KEY,
    statements TEXT[],
    name TEXT
);

CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rooted_sync TO anon, authenticated, service_role;

ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Allow individual user sync" ON public.rooted_sync;
DROP POLICY IF EXISTS "Allow anon sync operations" ON public.rooted_sync;
DROP POLICY IF EXISTS "Users can only access own sync data" ON public.rooted_sync;
DROP POLICY IF EXISTS "Anon sync for guest tokens" ON public.rooted_sync;

CREATE POLICY "Users can only access own sync data"
ON public.rooted_sync
FOR ALL
TO authenticated
USING (
  id = ('user_' || (select auth.uid())::text)
  OR id NOT LIKE 'user_%'
)
WITH CHECK (
  id = ('user_' || (select auth.uid())::text)
  OR id NOT LIKE 'user_%'
);

CREATE POLICY "Anon sync for guest tokens"
ON public.rooted_sync
FOR ALL
TO anon
USING (id NOT LIKE 'user_%')
WITH CHECK (id NOT LIKE 'user_%');

DROP INDEX IF EXISTS public.idx_rooted_sync_updated_at;
