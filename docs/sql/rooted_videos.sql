CREATE TABLE IF NOT EXISTS public.rooted_videos (
  id text PRIMARY KEY,
  kind text NOT NULL CHECK (kind IN ('start', 'practice')),
  slot text NOT NULL CHECK (slot IN ('start', 'morning-meditation', 'morning-movement', 'evening-bodyscan', 'day')),
  position smallint NOT NULL DEFAULT 0,
  day smallint CHECK (day BETWEEN 0 AND 10),
  title text NOT NULL,
  url text NOT NULL CHECK (url LIKE 'https://%'),
  CHECK ((slot = 'day' AND day IS NOT NULL) OR (slot <> 'day' AND day IS NULL))
);

ALTER TABLE public.rooted_videos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.rooted_videos FROM anon, authenticated;
GRANT SELECT ON TABLE public.rooted_videos TO authenticated;

DO $$
DECLARE
  pol record;
BEGIN
  FOR pol IN
    SELECT policyname FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'rooted_videos'
  LOOP
    EXECUTE format('DROP POLICY IF EXISTS %I ON public.rooted_videos', pol.policyname);
  END LOOP;
END
$$;

CREATE POLICY rooted_videos_authenticated_select
ON public.rooted_videos FOR SELECT TO authenticated
USING (true);
