/**
 * ROOTED | Feature Flagging & Pilot Mode System
 * 
 * Provides a lightweight, reversible feature flag mechanism for the pilot release.
 * Supports:
 * - Ultra-calm Pilot Mode (?pilot=true or localStorage: rooted_pilot_mode)
 * - Safe defaults for core release features
 * - Reversible toggles for experimental / noise-heavy components (e.g. AI Chat Drawer, Community)
 * - Individual flag overrides via localStorage and URL query params
 */

export interface FeatureFlags {
  /**
   * Ultra-calm Pilot Mode: when true, prioritizes a quiet, distraction-free
   * personal compass experience and mutes experimental modules like AI Chat.
   */
  pilotMode: boolean;

  /**
   * Audiobook player with dual engine (ElevenLabs audio track + WebSpeech fallback).
   */
  enableAudiobook: boolean;

  /**
   * Dedicated in-app Book Reader view for the Rooted curriculum chapters.
   */
  enableBookReader: boolean;

  /**
   * AI Reflection & Mentor drawer. Muted (false) in Pilot Mode to keep UI quiet.
   */
  enableAiChat: boolean;

  /**
   * Dedicated Community Tab (pending deep Brotherhood Skool / circle integration).
   */
  enableCommunityTab: boolean;

  /**
   * Visual Vision Board gallery view.
   */
  enableVisionBoard: boolean;

  /**
   * Self-Leadership Tree & Identity profile view.
   */
  enableTreeIdentity: boolean;

  /**
   * 1-Click Notion Markdown export & Notion architecture info card.
   */
  enableNotionExport: boolean;

  /**
   * Developer / Custom Supabase Database & SQL Setup accordion in Settings.
   */
  enableDeveloperSettings: boolean;
}

export type FeatureKey = keyof FeatureFlags;

/**
 * Base default configuration (Calm Pilot Release).
 */
export const DEFAULT_FEATURES: FeatureFlags = {
  pilotMode: false,
  enableAudiobook: true,
  enableBookReader: true,
  enableAiChat: false, // hidden until AI companion is fully polished
  enableCommunityTab: false, // pending deeper community integration
  enableVisionBoard: true,
  enableTreeIdentity: true,
  enableNotionExport: false, // hidden for calm pilot release
  enableDeveloperSettings: false, // hidden for calm pilot release
};

const STORAGE_PREFIX = 'rooted_feature_';
const PILOT_STORAGE_KEY = 'rooted_pilot_mode';

/**
 * Determines whether Pilot Mode is currently active.
 * Checks URL query param (?pilot=true|1), then localStorage, then default (false).
 */
export const isPilotMode = (): boolean => {
  if (typeof window === 'undefined') return DEFAULT_FEATURES.pilotMode;

  try {
    const params = new URLSearchParams(window.location.search);
    const pilotParam = params.get('pilot');
    if (pilotParam !== null) {
      return pilotParam === 'true' || pilotParam === '1';
    }

    const storedPilot = localStorage.getItem(PILOT_STORAGE_KEY);
    if (storedPilot !== null) {
      return storedPilot === 'true';
    }

    const legacyStored = localStorage.getItem(`${STORAGE_PREFIX}pilotMode`);
    if (legacyStored !== null) {
      return legacyStored === 'true';
    }
  } catch {
    // Fall back to default if localStorage/URL parsing fails (e.g. SSR or restricted context)
  }

  return DEFAULT_FEATURES.pilotMode;
};

/**
 * Explicitly sets or unsets Pilot Mode in localStorage.
 */
export const setPilotMode = (enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.setItem(PILOT_STORAGE_KEY, String(enabled));
    localStorage.setItem(`${STORAGE_PREFIX}pilotMode`, String(enabled));
  } catch {
    // Ignore storage errors
  }
};

/**
 * Checks whether a specific feature flag is enabled.
 * Takes into account:
 * 1. URL search params (e.g. ?feature_enableAiChat=true)
 * 2. Explicit localStorage overrides (rooted_feature_<key>)
 * 3. Pilot Mode context (e.g. enableAiChat is false in pilot mode by default)
 * 4. Default configuration
 */
export const isFeatureEnabled = (featureName: FeatureKey): boolean => {
  if (featureName === 'pilotMode') {
    return isPilotMode();
  }

  if (typeof window !== 'undefined') {
    try {
      // 1. Query parameter override (e.g. ?enableAiChat=false or ?feature_enableAiChat=true)
      const params = new URLSearchParams(window.location.search);
      const queryParam = params.get(featureName) ?? params.get(`feature_${featureName}`);
      if (queryParam !== null) {
        return queryParam === 'true' || queryParam === '1';
      }

      // 2. LocalStorage override
      const stored = localStorage.getItem(`${STORAGE_PREFIX}${featureName}`);
      if (stored !== null) {
        return stored === 'true';
      }
    } catch {
      // Fall through to contextual default
    }
  }

  // 3. Pilot Mode contextual adjustments
  const pilot = isPilotMode();
  if (pilot) {
    if (featureName === 'enableAiChat') {
      return false; // AI Chat is muted in pilot mode to keep experience ultra-calm
    }
    if (featureName === 'enableCommunityTab') {
      return false;
    }
  }

  // 4. Default flag value
  return DEFAULT_FEATURES[featureName];
};

/**
 * Sets an explicit feature flag override in localStorage.
 */
export const setFeatureFlag = (featureName: FeatureKey, enabled: boolean): void => {
  if (typeof window === 'undefined') return;
  try {
    if (featureName === 'pilotMode') {
      setPilotMode(enabled);
      return;
    }
    localStorage.setItem(`${STORAGE_PREFIX}${featureName}`, String(enabled));
  } catch {
    // Ignore storage errors
  }
};

/**
 * Removes an explicit feature flag override from localStorage, reverting to defaults.
 */
export const resetFeatureFlag = (featureName: FeatureKey): void => {
  if (typeof window === 'undefined') return;
  try {
    if (featureName === 'pilotMode') {
      localStorage.removeItem(PILOT_STORAGE_KEY);
    }
    localStorage.removeItem(`${STORAGE_PREFIX}${featureName}`);
  } catch {
    // Ignore storage errors
  }
};

/**
 * Resets all feature flag overrides back to pristine defaults.
 * Note: Client-side feature flags control UI visibility only and do NOT replace server-side access control.
 */
export const resetAllFeatureFlags = (): void => {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem(PILOT_STORAGE_KEY);
    const keys = Object.keys(DEFAULT_FEATURES) as FeatureKey[];
    keys.forEach((k) => localStorage.removeItem(`${STORAGE_PREFIX}${k}`));
  } catch {
    // Ignore storage errors
  }
};

/**
 * Returns a snapshot of all resolved feature flags.
 * Note: Client-side flags can be overridden via localStorage/URL params and are not a security boundary.
 */
export const getFeatureFlags = (): FeatureFlags => {
  return {
    pilotMode: isPilotMode(),
    enableAudiobook: isFeatureEnabled('enableAudiobook'),
    enableBookReader: isFeatureEnabled('enableBookReader'),
    enableAiChat: isFeatureEnabled('enableAiChat'),
    enableCommunityTab: isFeatureEnabled('enableCommunityTab'),
    enableVisionBoard: isFeatureEnabled('enableVisionBoard'),
    enableTreeIdentity: isFeatureEnabled('enableTreeIdentity'),
    enableNotionExport: isFeatureEnabled('enableNotionExport'),
    enableDeveloperSettings: isFeatureEnabled('enableDeveloperSettings'),
  };
};
