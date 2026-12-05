import { AiSettings, RootedState } from '../types';

export type AiProvider = AiSettings['provider'];

export function hasAiProviderConsent(
  provider: AiProvider,
  aiSettings?: AiSettings,
  aiConsent?: RootedState['aiConsent']
): boolean {
  if (aiConsent?.provider === provider || aiSettings?.consentGivenProvider === provider) {
    return true;
  }
  try {
    return localStorage.getItem(`rooted_ai_consent_${provider}`) === 'true';
  } catch {
    return false;
  }
}

export function setAiProviderConsent(provider: AiProvider, consented: boolean): void {
  try {
    if (consented) {
      localStorage.setItem(`rooted_ai_consent_${provider}`, 'true');
    } else {
      localStorage.removeItem(`rooted_ai_consent_${provider}`);
    }
  } catch {
    // Ignore storage access errors
  }
}

export function clearAiConsentFromState(state: RootedState): RootedState {
  return {
    ...state,
    aiSettings: {
      ...(state.aiSettings || { provider: 'openrouter' }),
      consentGivenProvider: undefined,
    },
    aiConsent: undefined,
  };
}
