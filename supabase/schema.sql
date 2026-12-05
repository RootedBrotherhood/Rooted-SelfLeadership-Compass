-- Rooted account sync. Run manually in Supabase; the app never applies this SQL.

CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.rooted_sync FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rooted_sync TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rooted_sync TO service_role;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname
    FROM pg_policies
    WHERE schemaname = 'public'
      AND tablename = 'rooted_sync'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.rooted_sync', pol.policyname);
  END LOOP;
END
$$;

CREATE POLICY "rooted_sync_authenticated_select"
ON public.rooted_sync
FOR SELECT
TO authenticated
USING (id = ('user_' || (SELECT auth.uid())::text));

CREATE POLICY "rooted_sync_authenticated_insert"
ON public.rooted_sync
FOR INSERT
TO authenticated
WITH CHECK (id = ('user_' || (SELECT auth.uid())::text));

CREATE POLICY "rooted_sync_authenticated_update"
ON public.rooted_sync
FOR UPDATE
TO authenticated
USING (id = ('user_' || (SELECT auth.uid())::text))
WITH CHECK (id = ('user_' || (SELECT auth.uid())::text));

DO $$
BEGIN
  IF to_regprocedure('private.rooted_sync_request_key()') IS NOT NULL THEN
    EXECUTE 'DROP FUNCTION private.rooted_sync_request_key()';
  END IF;
END
$$;

CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);
