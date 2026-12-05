-- Remove anonymous guest-token access. Apply manually; never run from the app.
REVOKE ALL ON TABLE public.rooted_sync FROM anon;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rooted_sync TO authenticated;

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
