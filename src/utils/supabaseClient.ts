import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RootedState, SupabaseSettings } from '../types';
import { isGuestSyncKey } from './storage';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

/**
 * Ermittelt die effektiven Supabase-Zugangsdaten (priorisiert Benutzereinstellungen, Fallback auf VITE_*-Umgebungsvariablen)
 */
export const DEFAULT_SUPABASE_URL = 'https://axkpfryqauxuxxtdzrxa.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_S0XvNKP7iQu70ec5wNev_Q_cEv9eqeg';
export const DEFAULT_SUPABASE_SYNC_KEY = '';

export function getEffectiveSupabaseConfig(settings?: SupabaseSettings): {
  url: string;
  anonKey: string;
  syncKey: string;
} {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string) || DEFAULT_SUPABASE_URL;
  const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || DEFAULT_SUPABASE_ANON_KEY;
  const envSyncKey = (import.meta.env.VITE_SUPABASE_SYNC_KEY as string) || DEFAULT_SUPABASE_SYNC_KEY;

  const url = (settings?.url || envUrl || DEFAULT_SUPABASE_URL).trim();
  const anonKey = (settings?.anonKey || envAnonKey || DEFAULT_SUPABASE_ANON_KEY).trim();
  const syncKey = (settings?.syncKey || envSyncKey || DEFAULT_SUPABASE_SYNC_KEY).trim();

  return { url, anonKey, syncKey };
}

/**
 * Gibt einen initialisierten Supabase-Client zurück oder null, falls Konfiguration fehlt.
 */
export function getSupabaseClient(settings?: SupabaseSettings): SupabaseClient | null {
  const { url, anonKey } = getEffectiveSupabaseConfig(settings);

  if (!url || !anonKey) {
    return null;
  }

  const clientIdentifier = `${url}:::${anonKey}`;
  if (cachedClient && cachedKey === clientIdentifier) {
    return cachedClient;
  }

  try {
    cachedClient = createClient(url, anonKey, {
      auth: {
        persistSession: true,
        autoRefreshToken: true,
      },
    });
    cachedKey = clientIdentifier;
    return cachedClient;
  } catch (err) {
    console.error('Fehler beim Initialisieren des Supabase-Clients:', err);
    return null;
  }
}

/** Muss exakt dem Header in supabase/schema.sql entsprechen (PostgREST schreibt Header klein). */
const ROOTED_SYNC_KEY_HEADER = 'x-rooted-sync-key';

let guestClient: SupabaseClient | null = null;
let guestClientKey = '';

function getGuestSyncClient(url: string, anonKey: string, guestKey: string): SupabaseClient {
  const cacheKey = `${url}:::${anonKey}:::${guestKey}`;
  if (guestClient && guestClientKey === cacheKey) {
    return guestClient;
  }

  guestClient = createClient(url, anonKey, {
    global: {
      headers: { [ROOTED_SYNC_KEY_HEADER]: guestKey },
    },
    auth: {
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  });
  guestClientKey = cacheKey;
  return guestClient;
}

type SyncAccess =
  | { ok: true; client: SupabaseClient; rowId: string; mode: 'user' | 'guest' }
  | { ok: false; message: string };

/**
 * Angemeldete Konten schreiben immer `user_<auth.uid>`, auch wenn im State noch
 * ein alter Gast-Schlüssel steht. Gäste müssen eine unguessable guest_-ID mitschicken.
 * getSession() vor dem ersten Request, damit das User-JWT an der Data API ankommt
 * (ohne JWT läuft der Request als anon und user_-Zeilen bleiben gesperrt).
 */
async function resolveSyncAccess(settings?: SupabaseSettings): Promise<SyncAccess> {
  const { url, anonKey, syncKey } = getEffectiveSupabaseConfig(settings);

  if (!url || !anonKey) {
    return { ok: false, message: 'Supabase URL oder Anon Key fehlen.' };
  }

  const client = getSupabaseClient(settings);
  if (!client) {
    return { ok: false, message: 'Supabase Client konnte nicht erstellt werden.' };
  }

  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError) {
    return { ok: false, message: `Sitzung konnte nicht gelesen werden: ${sessionError.message}` };
  }

  const userId = sessionData.session?.user?.id;
  if (userId) {
    return { ok: true, client, rowId: `user_${userId}`, mode: 'user' };
  }

  const key = syncKey.trim();
  if (!key) {
    return { ok: false, message: 'Kein Sync-Schlüssel vorhanden. Bitte anmelden oder eine Gast-ID würfeln.' };
  }

  if (!isGuestSyncKey(key)) {
    return {
      ok: false,
      message:
        'Gast-Sync braucht eine neu gewürfelte Gast-ID (guest_ und 43 Zeichen). Bitte in den Einstellungen „Neue Gast-ID würfeln“ oder mit einem Konto anmelden.',
    };
  }

  return {
    ok: true,
    client: getGuestSyncClient(url, anonKey, key),
    rowId: key,
    mode: 'guest',
  };
}

function describeTableError(
  error: { code?: string; message: string },
  mode: 'user' | 'guest',
  fallbackPrefix = 'Supabase meldet'
): string {
  if (error.code === '42P01') {
    return 'Tabelle "rooted_sync" fehlt in Supabase. Bitte das SQL aus supabase/schema.sql im SQL Editor ausführen.';
  }
  if (error.code === '42501') {
    return permissionDeniedMessage(mode);
  }
  return `${fallbackPrefix}: ${error.message}${error.code ? ` (Code: ${error.code})` : ''}`;
}

function permissionDeniedMessage(mode: 'user' | 'guest'): string {
  if (mode === 'guest') {
    return 'Berechtigung fehlt (42501): Diese Gast-ID darf die Zeile nicht schreiben. Bitte dieselbe gewürfelte Gast-ID verwenden oder eine neue würfeln.';
  }
  return 'Berechtigung fehlt (42501): Zugriff durch RLS verweigert. Bitte melde dich an, damit der Sync auf user_<deine User-ID> schreibt. Falls die Meldung bleibt, das SQL aus supabase/schema.sql im SQL Editor ausführen.';
}

/**
 * Testet die Verbindung zur Supabase-Tabelle `rooted_sync`
 */
export async function testSupabaseConnection(
  url: string,
  anonKey: string,
  syncKey: string = ''
): Promise<{ success: boolean; message: string }> {
  try {
    const cleanUrl = url.trim();
    const cleanKey = anonKey.trim();

    if (!cleanUrl.startsWith('https://')) {
      return { success: false, message: 'Die Supabase URL muss mit https:// beginnen.' };
    }
    if (!cleanKey) {
      return { success: false, message: 'Der Supabase Anon Key darf nicht leer sein.' };
    }

    const settings: SupabaseSettings = {
      url: cleanUrl,
      anonKey: cleanKey,
      syncKey: syncKey.trim(),
      connected: false,
    };
    const access = await resolveSyncAccess(settings);

    if (!access.ok) {
      const key = syncKey.trim();
      if (!key) {
        const client = getSupabaseClient(settings);
        if (!client) {
          return { success: false, message: access.message };
        }
        const { error } = await client.from('rooted_sync').select('id').limit(1);
        if (error) {
          return { success: false, message: describeTableError(error, 'user') };
        }
        return {
          success: true,
          message: 'Verbindung erfolgreich. Tabelle erreichbar. Zum Sync anmelden oder eine Gast-ID würfeln.',
        };
      }
      return { success: false, message: access.message };
    }

    const { data, error } = await access.client
      .from('rooted_sync')
      .select('id')
      .eq('id', access.rowId)
      .limit(1);

    if (error) {
      return { success: false, message: describeTableError(error, access.mode) };
    }

    const foundText = data && data.length > 0 ? ' Bestehender Spielstand gefunden.' : ' Bereit für den ersten Sync.';
    const who =
      access.mode === 'user'
        ? 'Konto-Sync prüft nur die eigene Zeile.'
        : 'Gast-Sync prüft nur diese eine Gast-ID.';
    return {
      success: true,
      message: `Verbindung erfolgreich.${foundText} ${who}`,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: `Verbindungsfehler: ${error.message || 'Unbekannter Fehler'}`,
    };
  }
}

/**
 * Lädt den aktuellen Rooted-Zustand in Supabase hoch (Upsert in `rooted_sync`)
 */
export async function uploadStateToSupabase(
  state: RootedState
): Promise<{ success: boolean; message: string; timestamp?: string }> {
  const access = await resolveSyncAccess(state.supabaseSettings);
  if (!access.ok) {
    return { success: false, message: access.message };
  }

  try {
    const nowIso = new Date().toISOString();
    const stateForCloud: RootedState =
      access.mode === 'user'
        ? {
            ...state,
            supabaseSettings: {
              ...(state.supabaseSettings || { connected: true }),
              syncKey: access.rowId,
            },
          }
        : state;

    const payload = {
      id: access.rowId,
      state_data: stateForCloud,
      updated_at: nowIso,
    };

    const { error } = await access.client
      .from('rooted_sync')
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      return { success: false, message: describeTableError(error, access.mode, 'Upload fehlgeschlagen') };
    }

    return {
      success: true,
      message: 'Erfolgreich in Supabase Cloud gesichert.',
      timestamp: nowIso,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: `Upload-Fehler: ${error.message || 'Netzwerkfehler'}`,
    };
  }
}

/**
 * Lädt den gespeicherten Rooted-Zustand aus Supabase herunter
 */
export async function fetchStateFromSupabase(
  syncKeyOrSettings?: string | SupabaseSettings,
  optionalSettings?: SupabaseSettings
): Promise<{ success: boolean; state?: RootedState; message: string; updatedAt?: string }> {
  let settings: SupabaseSettings | undefined;
  if (typeof syncKeyOrSettings === 'string') {
    settings = optionalSettings
      ? { ...optionalSettings, syncKey: syncKeyOrSettings }
      : { connected: true, syncKey: syncKeyOrSettings };
  } else {
    settings = syncKeyOrSettings;
  }

  const access = await resolveSyncAccess(settings);
  if (!access.ok) {
    return { success: false, message: access.message };
  }

  try {
    const { data, error } = await access.client
      .from('rooted_sync')
      .select('state_data, updated_at')
      .eq('id', access.rowId)
      .maybeSingle();

    if (error) {
      return { success: false, message: describeTableError(error, access.mode, 'Download fehlgeschlagen') };
    }

    if (!data || !data.state_data) {
      return {
        success: false,
        message: 'In Supabase wurde noch kein Datensatz für diesen Sync-Schlüssel gefunden.',
      };
    }

    const fetchedState = data.state_data as RootedState;
    return {
      success: true,
      state: fetchedState,
      updatedAt: data.updated_at,
      message: 'Daten erfolgreich aus Supabase Cloud geladen.',
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: `Download-Fehler: ${error.message || 'Netzwerkfehler'}`,
    };
  }
}

/**
 * Registriert einen neuen Nutzer per E-Mail & Passwort
 */
export async function signUpWithEmail(
  email: string,
  password: string,
  settings?: SupabaseSettings
): Promise<{ success: boolean; user?: any; session?: any; message?: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase ist nicht konfiguriert.' };
  }
  try {
    const { data, error } = await client.auth.signUp({
      email: email.trim(),
      password,
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, user: data.user, session: data.session };
  } catch (err: any) {
    return { success: false, message: err.message || 'Registrierung fehlgeschlagen.' };
  }
}

/**
 * Meldet einen bestehenden Nutzer per E-Mail & Passwort an
 */
export async function signInWithEmail(
  email: string,
  password: string,
  settings?: SupabaseSettings
): Promise<{ success: boolean; user?: any; session?: any; message?: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase ist nicht konfiguriert.' };
  }
  try {
    const { data, error } = await client.auth.signInWithPassword({
      email: email.trim(),
      password,
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, user: data.user, session: data.session };
  } catch (err: any) {
    return { success: false, message: err.message || 'Anmeldung fehlgeschlagen.' };
  }
}

/**
 * Meldet den aktuellen Nutzer ab
 */
export async function signOutSupabase(settings?: SupabaseSettings): Promise<{ success: boolean }> {
  const client = getSupabaseClient(settings);
  if (!client) return { success: true };
  try {
    await client.auth.signOut();
    return { success: true };
  } catch (err) {
    console.error('Fehler beim Abmelden:', err);
    return { success: false };
  }
}

/**
 * Holt den aktuellen Supabase-Nutzer (falls eingeloggt)
 */
export async function getSupabaseUser(settings?: SupabaseSettings): Promise<any | null> {
  const client = getSupabaseClient(settings);
  if (!client) return null;
  try {
    const { data } = await client.auth.getUser();
    return data.user || null;
  } catch {
    return null;
  }
}

/**
 * Startet den Google SSO Login via Supabase OAuth
 */
export async function signInWithGoogle(
  settings?: SupabaseSettings,
  redirectTo?: string
): Promise<{ success: boolean; url?: string | null; message?: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase ist nicht konfiguriert.' };
  }
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
    const targetRedirect = redirectTo || (origin ? `${origin}/` : undefined);

    const { data, error } = await client.auth.signInWithOAuth({
      provider: 'google',
      options: {
        redirectTo: targetRedirect,
      },
    });

    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true, url: data.url };
  } catch (err: any) {
    return { success: false, message: err?.message || 'Google SSO fehlgeschlagen.' };
  }
}

/**
 * Registriert einen Listener für Authentifizierungs-Änderungen (z. B. nach OAuth-Redirect)
 */
export function onSupabaseAuthStateChange(
  callback: (event: string, session: any) => void,
  settings?: SupabaseSettings
) {
  const client = getSupabaseClient(settings);
  if (!client) return { unsubscribe: () => {} };
  const {
    data: { subscription },
  } = client.auth.onAuthStateChange((event, session) => {
    callback(event, session);
  });
  return subscription;
}

/**
 * Alias für fetchStateFromSupabase
 */
export const downloadStateFromSupabase = fetchStateFromSupabase;



