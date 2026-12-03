-- ==============================================================================
-- ROOTED — SUPABASE SCHEMA, GRANTS & OPTIMIZED ROW-LEVEL SECURITY (RLS)
-- Resolves GitHub Issues #1 and #4:
-- 1) Explicit GRANTs on public schema & public.rooted_sync for anon/authenticated (fixes 42501 permission denied)
-- 2) Consolidates duplicate permissive policies ("Allow individual user sync" + "Users can only access own sync data")
-- 3) Wraps auth.uid() in (select auth.uid()) to resolve Supabase auth_rls_initplan advisor warning
-- 4) Drops unused idx_rooted_sync_updated_at index
-- 5) Ensures supabase_migrations.schema_migrations exists for Supabase GitHub Preview branching
-- ==============================================================================

-- 0. Ensure supabase_migrations tracking table exists (prevents 42P01 on Supabase Preview checks)
CREATE SCHEMA IF NOT EXISTS supabase_migrations;
CREATE TABLE IF NOT EXISTS supabase_migrations.schema_migrations (
    version TEXT PRIMARY KEY,
    statements TEXT[],
    name TEXT
);

-- 1. Tabelle für den App-Zustand (Multi-Device Sync)
CREATE TABLE IF NOT EXISTS public.rooted_sync (
    id TEXT PRIMARY KEY,
    state_data JSONB NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Explizite Schema- und Tabellen-Berechtigungen (behebt Postgres ERROR 42501 permission denied)
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.rooted_sync TO anon, authenticated, service_role;

-- 3. Row Level Security (RLS) aktivieren
ALTER TABLE public.rooted_sync ENABLE ROW LEVEL SECURITY;

-- 4. Alle bisherigen / doppelten Richtlinien entfernen (behebt multiple_permissive_policies Advisor-Warnung)
DROP POLICY IF EXISTS "Allow individual user sync" ON public.rooted_sync;
DROP POLICY IF EXISTS "Allow anon sync operations" ON public.rooted_sync;
DROP POLICY IF EXISTS "Users can only access own sync data" ON public.rooted_sync;
DROP POLICY IF EXISTS "Anon sync for guest tokens" ON public.rooted_sync;

-- 5. Konsolidierte, performante Richtlinie für authentifizierte Nutzer:
-- Nutzt (select auth.uid()), damit Postgres die Funktion nur 1x pro Query statt pro Zeile auswertet (behebt auth_rls_initplan).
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

-- 6. Richtlinie für unauthentifizierte Gäste mit manuellem Sync-Token:
-- Anonyme Zugriffe dürfen niemals auf authentifizierte Nutzerkonten ('user_%') zugreifen.
CREATE POLICY "Anon sync for guest tokens"
ON public.rooted_sync
FOR ALL
TO anon
USING (id NOT LIKE 'user_%')
WITH CHECK (id NOT LIKE 'user_%');

-- 7. Ungenutzten Index entfernen (behebt unused_index Advisor-Warnung für idx_rooted_sync_updated_at)
DROP INDEX IF EXISTS public.idx_rooted_sync_updated_at;

-- 8. Bestätigungsabfrage
SELECT 'Rooted Sync: GRANTs, konsolidierte (select auth.uid()) RLS-Policies & Migrations-Schema erfolgreich eingerichtet!' AS status;
