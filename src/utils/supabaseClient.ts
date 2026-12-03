import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RootedState, SupabaseSettings } from '../types';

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

    const testClient = createClient(cleanUrl, cleanKey, {
      auth: { persistSession: false },
    });

    // Testabfrage auf die Tabelle rooted_sync
    const query = testClient.from('rooted_sync').select('id, updated_at');
    const { data, error } = syncKey.trim()
      ? await query.eq('id', syncKey.trim()).limit(1)
      : await query.limit(1);

    if (error) {
      if (error.code === '42P01') {
        return {
          success: false,
          message:
            'Tabelle "rooted_sync" wurde noch nicht erstellt. Bitte führe das SQL-Skript im Supabase SQL Editor aus.',
        };
      }
      if (error.code === '42501') {
        return {
          success: false,
          message:
            'Berechtigungsfehler (42501): Zugriff durch Row-Level Security (RLS) verweigert. Bitte melde dich mit deinem Konto an oder prüfe die RLS-Richtlinien in Supabase.',
        };
      }
      return {
        success: false,
        message: `Supabase meldet: ${error.message} (Code: ${error.code})`,
      };
    }

    const foundText = data && data.length > 0 ? ' (Bestehender Spielstand gefunden)' : ' (Bereit für ersten Sync)';
    return {
      success: true,
      message: `Verbindung erfolgreich hergestellt!${foundText}`,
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
  const { url, anonKey, syncKey } = getEffectiveSupabaseConfig(state.supabaseSettings);

  if (!url || !anonKey) {
    return { success: false, message: 'Supabase URL oder Anon Key fehlen.' };
  }

  if (!syncKey || !syncKey.trim()) {
    return { success: false, message: 'Kein Sync-Schlüssel vorhanden. Bitte anmelden oder Schlüssel festlegen.' };
  }

  const client = getSupabaseClient(state.supabaseSettings);
  if (!client) {
    return { success: false, message: 'Supabase Client konnte nicht erstellt werden.' };
  }

  try {
    // Falls ein persönlicher user_<id>-Schlüssel genutzt wird, sicherstellen, dass eine aktive Auth-Session (JWT) vorliegt
    if (syncKey.startsWith('user_')) {
      const { data: sessionData } = await client.auth.getSession();
      if (!sessionData?.session?.access_token) {
        return {
          success: false,
          message:
            'Sitzung abgelaufen oder nicht angemeldet. Bitte melde dich erneut an, um deinen Cloud-Speicher zu synchronisieren.',
        };
      }
    }

    const nowIso = new Date().toISOString();

    // Bereinigter State für die Cloud (ohne redundante Riesen-Caches)
    const payload = {
      id: syncKey,
      state_data: state,
      updated_at: nowIso,
    };

    const { error } = await client
      .from('rooted_sync')
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      if (error.code === '42501') {
        return {
          success: false,
          message:
            'Berechtigung fehlt (42501): Zugriff durch PostgreSQL/RLS verweigert. Bitte führe das aktualisierte SQL-Skript (supabase/schema.sql) im Supabase SQL-Editor aus.',
        };
      }
      if (error.code === '42P01') {
        return {
          success: false,
          message:
            'Tabelle "rooted_sync" fehlt in Supabase. Bitte SQL-Skript im Supabase SQL-Editor ausführen.',
        };
      }
      return { success: false, message: `Upload fehlgeschlagen: ${error.message}` };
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

  const { url, anonKey, syncKey } = getEffectiveSupabaseConfig(settings);

  if (!url || !anonKey) {
    return { success: false, message: 'Supabase URL oder Anon Key fehlen.' };
  }

  if (!syncKey || !syncKey.trim()) {
    return { success: false, message: 'Kein Sync-Schlüssel angegeben.' };
  }

  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase Client nicht verfügbar.' };
  }

  try {
    if (syncKey.startsWith('user_')) {
      const { data: sessionData } = await client.auth.getSession();
      if (!sessionData?.session?.access_token) {
        return {
          success: false,
          message: 'Keine aktive Anmeldung gefunden. Bitte melde dich an, um deine Cloud-Daten zu laden.',
        };
      }
    }

    const { data, error } = await client
      .from('rooted_sync')
      .select('state_data, updated_at')
      .eq('id', syncKey)
      .maybeSingle();

    if (error) {
      return { success: false, message: `Download fehlgeschlagen: ${error.message}` };
    }

    if (!data || !data.state_data) {
      return {
        success: false,
        message: `In Supabase wurde noch kein Datensatz mit dem Schlüssel "${syncKey}" gefunden.`,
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



