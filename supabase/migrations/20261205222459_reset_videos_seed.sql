-- public.reset_videos: nur Schema, RLS und Policy. Keine Daten.
CREATE TABLE IF NOT EXISTS public.reset_videos (
  day smallint PRIMARY KEY CHECK (day BETWEEN 1 AND 10),
  title text NOT NULL,
  url text NOT NULL CHECK (url LIKE 'https://%')
);

ALTER TABLE public.reset_videos ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE public.reset_videos FROM anon, authenticated;
GRANT SELECT ON TABLE public.reset_videos TO authenticated;

DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE schemaname = 'public' AND tablename = 'reset_videos'
      AND policyname = 'reset_videos_select_authenticated'
  ) THEN
    CREATE POLICY reset_videos_select_authenticated
    ON public.reset_videos FOR SELECT TO authenticated
    USING (true);
  END IF;
END
$$;
