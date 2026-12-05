-- ==============================================================================
-- ROOTED — public.rooted_sync
-- Soll-Schema: angemeldete Konten erreichen nur ihre eigene Zeile.
-- Keine automatische Migration; vor einer manuellen Anwendung prüfen.
-- ==============================================================================

-- 1. Tabelle
CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. RLS an, bevor die Data API die Tabelle nutzen kann
ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

-- 3. GRANTs
-- GitHub Issue #1: Postgres loggte "permission denied for table rooted_sync"
-- (SQLSTATE 42501). Das passiert, bevor eine Policy läuft, wenn der Rolle
-- das Tabellenrecht fehlt. Zuerst alle Client-Rechte entziehen (inkl. TRUNCATE,
-- das RLS nicht zeilenweise prüft), dann nur SELECT, INSERT und UPDATE
-- zurückgeben. DELETE braucht der Client nicht.
REVOKE ALL ON TABLE public.rooted_sync FROM PUBLIC, anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rooted_sync TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rooted_sync TO service_role;

-- 5. Alle bisherigen Policies entfernen, auch unbekannte Namen.
-- Bekannte Altlasten: "Allow individual user sync",
-- "Users can only access own sync data", "Anon sync for guest tokens",
-- "Allow anon sync operations", "Allow sync operations".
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

-- 6. Angemeldete Konten: nur die eigene Zeile id = 'user_' || auth.uid().
-- (SELECT auth.uid()) wird einmal pro Statement ausgewertet.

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

-- 8. Index für Abfragen nach dem letzten Schreibzeitpunkt
CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);

-- 9. Bestätigung
SELECT 'Rooted Sync: GRANTs und isolierte RLS-Policies sind eingerichtet.' AS status;
