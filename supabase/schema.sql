-- ==============================================================================
-- ROOTED — GAME OF LIFE: SUPABASE SCHEMA FÜR CLOUD-SYNCHRONISATION
-- ==============================================================================
-- Anleitung für Lasse:
-- 1. Öffne dein Projekt auf https://app.supabase.com
-- 2. Klicke links im Menü auf das Symbol "SQL Editor"
-- 3. Klicke auf "New query", füge diesen gesamten Code ein und klicke auf "Run".
-- ==============================================================================

CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Row Level Security (RLS) aktivieren
ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

-- Zugriffsrichtlinie für anon (Client-seitige Synchronisation)
DROP POLICY IF EXISTS "Allow anon sync operations" ON public.rooted_sync;

CREATE POLICY "Allow anon sync operations" 
ON public.rooted_sync 
FOR ALL 
TO anon 
USING (true) 
WITH CHECK (true);

-- Index für Zeitstempel
CREATE INDEX IF NOT EXISTS idx_rooted_sync_updated_at ON public.rooted_sync (updated_at);

-- Bestätigungsabfrage
SELECT 'Rooted Sync Tabelle erfolgreich eingerichtet!' AS status;
