-- ==============================================================================
-- ROOTED — SUPABASE SCHEMA & SECURE ROW-LEVEL SECURITY (RLS)
-- ==============================================================================
-- Anleitung für Lasse / Pilot-Launch:
-- 1. Öffne dein Supabase Dashboard: https://app.supabase.com
-- 2. Klicke links im Menü auf "SQL Editor"
-- 3. Klicke auf "New query", füge dieses Skript ein und klicke auf "Run".
-- ==============================================================================

-- 1. Tabelle für den App-Zustand (Multi-Device Sync)
CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Berechtigungen vergeben (damit PostgreSQL Zugriffe an RLS delegiert)
GRANT ALL ON TABLE public.rooted_sync TO authenticated, anon, service_role;

-- 3. Row Level Security (RLS) sicherstellen
ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

-- 3. Vorherige Richtlinien entfernen
DROP POLICY IF EXISTS "Allow anon sync operations" ON public.rooted_sync;
DROP POLICY IF EXISTS "Users can only access own sync data" ON public.rooted_sync;
DROP POLICY IF EXISTS "Anon sync for guest tokens" ON public.rooted_sync;

-- 4. Strikte Nutzer-Isolation für authentifizierte Konten (Google SSO & E-Mail)
-- Verhindert, dass User A den Zustand von User B lesen oder überschreiben kann.
CREATE POLICY "Users can only access own sync data"
ON public.rooted_sync
FOR ALL
TO authenticated
USING (id = ('user_' || auth.uid()::text))
WITH CHECK (id = ('user_' || auth.uid()::text));

-- 5. Eingeschränkte Richtlinie für unauthentifizierte Gäste mit manuellem Token:
-- Anonyme Zugriffe dürfen NIEMALS auf Nutzerkonten ('user_%') zugreifen!
CREATE POLICY "Anon sync for guest tokens"
ON public.rooted_sync
FOR ALL
TO anon
USING (id NOT LIKE 'user_%')
WITH CHECK (id NOT LIKE 'user_%');

-- 6. Index für Performance
CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);

-- 7. Bestätigungsabfrage
SELECT 'Rooted Sync Tabelle & sichere RLS-Richtlinien erfolgreich eingerichtet!' AS status;

