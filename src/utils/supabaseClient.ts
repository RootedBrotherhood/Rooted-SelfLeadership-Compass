import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { RootedState, SupabaseSettings } from '../types';

let cachedClient: SupabaseClient | null = null;
let cachedKey = '';

/**
 * Ermittelt die effektiven Supabase-Zugangsdaten (priorisiert Benutzereinstellungen, Fallback auf VITE_*-Umgebungsvariablen)
 */
export const DEFAULT_SUPABASE_URL = 'https://axkpfryqauxuxxtdzrxa.supabase.co';
export const DEFAULT_SUPABASE_ANON_KEY = 'sb_publishable_S0XvNKP7iQu70ec5wNev_Q_cEv9eqeg';

export function getEffectiveSupabaseConfig(settings?: SupabaseSettings): {
  url: string;
  anonKey: string;
} {
  const envUrl = (import.meta.env.VITE_SUPABASE_URL as string) || DEFAULT_SUPABASE_URL;
  const envAnonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY as string) || DEFAULT_SUPABASE_ANON_KEY;

  const url = (settings?.url || envUrl || DEFAULT_SUPABASE_URL).trim();
  const anonKey = (settings?.anonKey || envAnonKey || DEFAULT_SUPABASE_ANON_KEY).trim();

  return { url, anonKey };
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

type SyncAccess =
  | { ok: true; client: SupabaseClient; rowId: string }
  | { ok: false; message: string };

/**
 * Sync ist ausschließlich an die authentifizierte Supabase-Session gebunden.
 */
async function resolveSyncAccess(settings?: SupabaseSettings): Promise<SyncAccess> {
  const { url, anonKey } = getEffectiveSupabaseConfig(settings);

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
  if (!userId) {
    return { ok: false, message: 'Bitte melde dich an, um mit Supabase zu synchronisieren.' };
  }

  return { ok: true, client, rowId: `user_${userId}` };
}

function describeTableError(error: { code?: string; message: string }, fallbackPrefix = 'Supabase meldet'): string {
  if (error.code === '42P01') {
    return 'Tabelle "rooted_sync" fehlt in Supabase. Bitte das SQL aus supabase/schema.sql im SQL Editor ausführen.';
  }
  if (error.code === '42501') {
    return 'Berechtigung fehlt (42501): Zugriff durch RLS verweigert. Bitte melde dich an und prüfe die Policies für `rooted_sync`.';
  }
  return `${fallbackPrefix}: ${error.message}${error.code ? ` (Code: ${error.code})` : ''}`;
}

/**
 * Testet die Verbindung zur Supabase-Tabelle `rooted_sync`
 */
export async function testSupabaseConnection(
  url: string,
  anonKey: string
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
      connected: false,
    };
    const access = await resolveSyncAccess(settings);

    if (!access.ok) {
      return { success: false, message: access.message };
    }

    const { data, error } = await access.client
      .from('rooted_sync')
      .select('id')
      .eq('id', access.rowId)
      .limit(1);

    if (error) {
      return { success: false, message: describeTableError(error) };
    }

    const foundText = data && data.length > 0 ? ' Bestehender Spielstand gefunden.' : ' Bereit für den ersten Sync.';
    return {
      success: true,
      message: `Verbindung erfolgreich.${foundText} Nur deine Konto-Zeile wird geprüft.`,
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
 * Entfernt sensible API-Schlüssel (AI & Whisper) vor dem Cloud-Sync,
 * damit diese niemals in `rooted_sync.state_data` gespeichert werden (#38).
 */
export function stripSecretsForCloudSync(state: RootedState): RootedState {
  return {
    ...state,
    aiSettings: {
      ...(state.aiSettings || { provider: 'openrouter' }),
      apiKey: '',
      whisperApiKey: '',
    },
  };
}

/**
 * Bewahrt beim Herunterladen eines Cloud-Standes die lokalen API-Schlüssel
 * (`apiKey`, `whisperApiKey`, `consentGivenProvider`) auf diesem Gerät (#38).
 */
export function mergeDownloadedStatePreservingLocalSecrets(
  remoteState: RootedState,
  localState: RootedState
): RootedState {
  const localTimestamp = localState.lastModifiedAt ? Date.parse(localState.lastModifiedAt) : NaN;
  const remoteTimestamp = remoteState.lastModifiedAt ? Date.parse(remoteState.lastModifiedAt) : NaN;
  const preferLocal =
    Number.isNaN(remoteTimestamp) ||
    (!Number.isNaN(localTimestamp) && localTimestamp >= remoteTimestamp);

  const mergeValue = (remote: unknown, local: unknown): unknown => {
    if (Array.isArray(remote) && Array.isArray(local)) {
      const merged: unknown[] = [];
      const indexes = new Map<string, number>();
      const add = (value: unknown) => {
        const key =
          value && typeof value === 'object'
            ? ('id' in value && typeof value.id === 'string'
                ? `id:${value.id}`
                : 'date' in value && typeof value.date === 'string'
                  ? `date:${value.date}`
                  : `value:${JSON.stringify(value)}`)
            : `value:${JSON.stringify(value)}`;
        const existingIndex = indexes.get(key);
        if (existingIndex === undefined) {
          indexes.set(key, merged.length);
          merged.push(value);
        } else {
          merged[existingIndex] = mergeValue(merged[existingIndex], value);
        }
      };
      remote.forEach(add);
      local.forEach(add);
      return merged;
    }

    if (
      remote !== null &&
      local !== null &&
      typeof remote === 'object' &&
      typeof local === 'object' &&
      !Array.isArray(remote) &&
      !Array.isArray(local)
    ) {
      const remoteRecord = remote as Record<string, unknown>;
      const localRecord = local as Record<string, unknown>;
      const result: Record<string, unknown> = {};
      for (const key of new Set([...Object.keys(remoteRecord), ...Object.keys(localRecord)])) {
        result[key] =
          key in remoteRecord && key in localRecord
            ? mergeValue(remoteRecord[key], localRecord[key])
            : key in localRecord
              ? localRecord[key]
              : remoteRecord[key];
      }
      return result;
    }

    return preferLocal ? (local === undefined ? remote : local) : (remote === undefined ? local : remote);
  };

  const merged = mergeValue(remoteState, localState) as RootedState;
  const timestamps = [localState.lastModifiedAt, remoteState.lastModifiedAt]
    .filter((timestamp): timestamp is string => Boolean(timestamp))
    .sort((a, b) => Date.parse(b) - Date.parse(a));

  return {
    ...merged,
    version: 1,
    aiSettings: {
      ...merged.aiSettings,
      apiKey: localState.aiSettings?.apiKey || '',
      whisperApiKey: localState.aiSettings?.whisperApiKey || '',
    },
    lastModifiedAt: timestamps[0] || merged.lastModifiedAt,
  };
}

/**
 * Prüft vor dem Überschreiben durch Cloud-Daten, ob der lokale Stand relevante
 * Nutzerdaten enthält UND neuer ist als der Cloud-Stand (#39).
 */
export function shouldPreferLocalStateOverRemote(
  localState: RootedState,
  remoteState: RootedState,
  remoteUpdatedAt?: string
): boolean {
  if (!localState) return false;

  const hasHabitCompletions = Boolean(
    localState.habits?.some(
      (h) => (h.completedDates?.length || 0) > 0 || (h.miniCompletedDates?.length || 0) > 0
    )
  );
  const hasCheckIns = Object.keys(localState.checkIns || {}).length > 0;
  const hasReviews = Object.keys(localState.reviews || {}).length > 0;
  const hasGoals = (localState.goals?.length || 0) > 0;
  const hasItems = (localState.items?.length || 0) > 0;

  const hasMeaningfulLocalData =
    hasHabitCompletions || hasCheckIns || hasReviews || hasGoals || hasItems;

  if (!hasMeaningfulLocalData) {
    return false;
  }

  const localTs = localState.lastModifiedAt ? Date.parse(localState.lastModifiedAt) : NaN;
  const remoteRef =
    remoteUpdatedAt ||
    remoteState?.lastModifiedAt ||
    remoteState?.supabaseSettings?.lastSyncedAt;
  const remoteTs = remoteRef ? Date.parse(remoteRef) : NaN;

  if (!Number.isNaN(localTs) && !Number.isNaN(remoteTs)) {
    return localTs > remoteTs;
  }

  return false;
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
    const scrubbedState = stripSecretsForCloudSync(state);
    const stateForCloud: RootedState = {
      ...scrubbedState,
      lastModifiedAt: scrubbedState.lastModifiedAt || nowIso,
      supabaseSettings: {
        ...(scrubbedState.supabaseSettings || { connected: true }),
        syncKey: access.rowId,
      },
    };

    const payload = {
      id: access.rowId,
      state_data: stateForCloud,
      updated_at: nowIso,
    };

    const { error } = await access.client
      .from('rooted_sync')
      .upsert(payload, { onConflict: 'id' });

    if (error) {
      return { success: false, message: describeTableError(error, 'Upload fehlgeschlagen') };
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
  settings?: SupabaseSettings
): Promise<{ success: boolean; state?: RootedState; message: string; updatedAt?: string }> {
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
      return { success: false, message: describeTableError(error, 'Download fehlgeschlagen') };
    }

    if (!data || !data.state_data) {
      return {
        success: true,
        message: 'In Supabase ist noch kein Konto-Spielstand gespeichert.',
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
 * Löscht die eigene Zeile (`id = user_<uid>`) aus `public.rooted_sync`
 * und deaktiviert `autoSync`, damit sie nicht stillschweigend erneut hochgeladen wird (#36).
 */
export async function deleteCloudSyncRow(
  settings?: SupabaseSettings
): Promise<{ success: boolean; message: string }> {
  const access = await resolveSyncAccess(settings);
  if (!access.ok) {
    return { success: false, message: access.message };
  }

  try {
    const { error } = await access.client
      .from('rooted_sync')
      .delete()
      .eq('id', access.rowId);

    if (error) {
      return {
        success: false,
        message: describeTableError(error, 'Löschen der Server-Kopie fehlgeschlagen'),
      };
    }

    if (settings) {
      settings.autoSync = false;
    }

    try {
      if (typeof localStorage !== 'undefined') {
        const raw = localStorage.getItem('rooted_state_v1');
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed && typeof parsed === 'object') {
            parsed.supabaseSettings = {
              ...(parsed.supabaseSettings || {}),
              autoSync: false,
            };
            localStorage.setItem('rooted_state_v1', JSON.stringify(parsed));
          }
        }
      }
    } catch {
      // Ignore localStorage update errors
    }

    return {
      success: true,
      message: 'Server-Kopie in rooted_sync wurde gelöscht und Auto-Sync deaktiviert.',
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: `Lösch-Fehler: ${error.message || 'Netzwerkfehler'}`,
    };
  }
}

/**
 * Löscht zuerst den eigenen Cloud-Spielstand in `rooted_sync`, ruft anschließend
 * `client.rpc('delete_own_user')` (falls eingerichtet) auf und beendet die Sitzung (#36).
 */
export async function deleteSupabaseUserAccount(
  settings?: SupabaseSettings
): Promise<{ success: boolean; message: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase ist nicht konfiguriert.' };
  }

  try {
    const rowResult = await deleteCloudSyncRow(settings);
    let rpcDeleted = false;

    try {
      const { error: rpcError } = await client.rpc('delete_own_user');
      if (!rpcError) {
        rpcDeleted = true;
      }
    } catch {
      rpcDeleted = false;
    }

    await client.auth.signOut();

    if (rpcDeleted) {
      return {
        success: true,
        message:
          'Dein Cloud-Spielstand (rooted_sync) und dein Benutzerkonto wurden gelöscht und die Sitzung wurde beendet.',
      };
    }

    return {
      success: rowResult.success,
      message: rowResult.success
        ? 'Dein Cloud-Spielstand (rooted_sync) wurde gelöscht und die Sitzung beendet. (Hinweis: Für die endgültige Auth-Kontolöschung ist die Datenbank-Funktion delete_own_user erforderlich.)'
        : `Sitzung beendet, aber Cloud-Spielstand konnte nicht bestätigt gelöscht werden: ${rowResult.message}`,
    };
  } catch (err: unknown) {
    const error = err as Error;
    return {
      success: false,
      message: `Konto-Löschung fehlgeschlagen: ${error.message || 'Unbekannter Fehler'}`,
    };
  }
}

/** Sendet einen Anmelde-Link per E-Mail; unbekannte Adressen dürfen ein Konto anlegen. */
export async function signInWithEmailLink(
  email: string,
  settings?: SupabaseSettings
): Promise<{ success: boolean; message?: string }> {
  const client = getSupabaseClient(settings);
  if (!client) {
    return { success: false, message: 'Supabase ist nicht konfiguriert.' };
  }
  try {
    const origin = typeof window !== 'undefined' ? window.location.origin : undefined;
    const { error } = await client.auth.signInWithOtp({
      email: email.trim(),
      options: {
        shouldCreateUser: true,
        ...(origin ? { emailRedirectTo: `${origin}/` } : {}),
      },
    });
    if (error) {
      return { success: false, message: error.message };
    }
    return { success: true };
  } catch (err: any) {
    return { success: false, message: err.message || 'E-Mail-Link konnte nicht gesendet werden.' };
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
