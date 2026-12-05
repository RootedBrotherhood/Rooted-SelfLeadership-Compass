import { afterEach, describe, expect, it, vi } from 'vitest';
import { detectInitialLandingLanguage } from './landingCopy';

describe('detectInitialLandingLanguage', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('uses the saved app language before a landing preference or browser language', () => {
    vi.stubGlobal('window', {
      localStorage: { getItem: () => 'en' },
    });
    vi.stubGlobal('navigator', {
      languages: ['de-DE'],
      language: 'de-DE',
    });

    expect(detectInitialLandingLanguage('de')).toBe('de');
  });

  it('shows English for Latvian app state without changing the app language', () => {
    vi.stubGlobal('navigator', {
      languages: ['de-DE'],
      language: 'de-DE',
    });

    expect(detectInitialLandingLanguage('lv')).toBe('en');
  });

  it('detects German from any preferred browser language', () => {
    vi.stubGlobal('navigator', {
      languages: ['fr-FR', 'de-CH'],
      language: 'fr-FR',
    });

    expect(detectInitialLandingLanguage()).toBe('de');
  });

  it('falls back to English for other browser languages', () => {
    vi.stubGlobal('navigator', {
      languages: ['fr-FR'],
      language: 'fr-FR',
    });

    expect(detectInitialLandingLanguage()).toBe('en');
  });
});
