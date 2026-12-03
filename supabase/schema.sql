-- ==============================================================================
-- ROOTED — public.rooted_sync
-- Idempotentes Schema: Tabelle, minimale GRANTs, eine Policy pro Aktion.
-- Im Supabase SQL Editor als Ganzes ausführen. Erzeugt dieselbe Endlage
-- auf einer leeren Datenbank und auf dem bestehenden Projekt.
--
-- Gast-Sync bleibt möglich, weil der Client ihn als Alternative ohne Konto
-- anbietet (Einstellungen → Gast-ID). Jeder Gast erreicht nur die eine Zeile,
-- deren id exakt dem Header x-rooted-sync-key entspricht. Der Header muss
-- eine vom Client gewürfelte ID sein: guest_ + 43 Zeichen Base64url (256 Bit).
--
-- Bewusst nicht mehr verwendet: LIKE / NOT LIKE 'user_%'.
-- In LIKE ist '_' ein Einzelzeichen-Joker, also trifft 'user_%' sowohl
-- 'user_<uuid>' als auch 'user-<kurz>' . NOT LIKE gibt außerdem jede andere
-- id für jeden anonymen Client frei.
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
REVOKE ALL ON TABLE public.rooted_sync FROM anon, authenticated;
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE ON TABLE public.rooted_sync TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rooted_sync TO service_role;

-- 4. Header-Helfer außerhalb des exponierten API-Schemas.
-- Liefert nur den eigenen Request-Header, keine Tabellenzeile.
CREATE SCHEMA IF NOT EXISTS private;
REVOKE ALL ON SCHEMA private FROM PUBLIC;
GRANT USAGE ON SCHEMA private TO anon, authenticated, service_role;

CREATE OR REPLACE FUNCTION private.rooted_sync_request_key()
RETURNS text
LANGUAGE sql
STABLE
SET search_path = ''
AS $$
  SELECT CASE
    WHEN coalesce(current_setting('request.headers', true), '') = '' THEN ''
    ELSE coalesce(
      btrim(current_setting('request.headers', true)::json ->> 'x-rooted-sync-key'),
      ''
    )
  END;
$$;

REVOKE ALL ON FUNCTION private.rooted_sync_request_key() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION private.rooted_sync_request_key() TO anon, authenticated, service_role;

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

-- 7. Gäste (Rolle anon): nur die Zeile, deren id exakt dem mitgeschickten
-- Token entspricht und die das guest_-Muster hat. Ohne Header oder mit
-- einem user_-Schlüssel sieht anon keine Zeile und kann keine schreiben.

CREATE POLICY "rooted_sync_anon_select"
ON public.rooted_sync
FOR SELECT
TO anon
USING (
  id = (SELECT private.rooted_sync_request_key())
  AND id ~ '^guest_[A-Za-z0-9_-]{43}$'
);

CREATE POLICY "rooted_sync_anon_insert"
ON public.rooted_sync
FOR INSERT
TO anon
WITH CHECK (
  id = (SELECT private.rooted_sync_request_key())
  AND id ~ '^guest_[A-Za-z0-9_-]{43}$'
);

CREATE POLICY "rooted_sync_anon_update"
ON public.rooted_sync
FOR UPDATE
TO anon
USING (
  id = (SELECT private.rooted_sync_request_key())
  AND id ~ '^guest_[A-Za-z0-9_-]{43}$'
)
WITH CHECK (
  id = (SELECT private.rooted_sync_request_key())
  AND id ~ '^guest_[A-Za-z0-9_-]{43}$'
);

-- 8. Index für Abfragen nach dem letzten Schreibzeitpunkt
CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);

-- 9. Bestätigung
SELECT 'Rooted Sync: GRANTs und isolierte RLS-Policies sind eingerichtet.' AS status;
