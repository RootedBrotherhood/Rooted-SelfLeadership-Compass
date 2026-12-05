import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_EMPTY_STATE } from './storage';
import { clearAiConsentFromState, hasAiProviderConsent, setAiProviderConsent } from './aiConsent';

describe('AI provider consent', () => {
  let values: Map<string, string>;

  beforeEach(() => {
    values = new Map();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => values.get(key) ?? null,
      setItem: (key: string, value: string) => values.set(key, value),
      removeItem: (key: string) => values.delete(key),
    });

    afterEach(() => {
      vi.unstubAllGlobals();
    });
  });

  it('keeps consent provider-specific and allows it to be revoked', () => {
    setAiProviderConsent('openrouter', true);

    expect(hasAiProviderConsent('openrouter')).toBe(true);
    expect(hasAiProviderConsent('openai')).toBe(false);

    setAiProviderConsent('openrouter', false);
    expect(hasAiProviderConsent('openrouter')).toBe(false);
  });

  it('clears persisted consent state without changing the original state', () => {
    const state = {
      ...INITIAL_EMPTY_STATE,
      aiSettings: { provider: 'openrouter' as const, consentGivenProvider: 'openrouter' },
      aiConsent: { provider: 'openrouter', consentedAt: '2026-12-04T00:00:00.000Z' },
    };

    const revoked = clearAiConsentFromState(state);

    expect(revoked.aiConsent).toBeUndefined();
    expect(revoked.aiSettings.consentGivenProvider).toBeUndefined();
    expect(state.aiConsent?.provider).toBe('openrouter');
    expect(state.aiSettings.consentGivenProvider).toBe('openrouter');
  });
});
