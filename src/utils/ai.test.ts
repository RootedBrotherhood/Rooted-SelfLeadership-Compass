import { afterEach, describe, expect, it, vi } from 'vitest';
import { IdentityProfile } from '../types';
import { fetchPersonalizedAiAdvice } from './ai';

const privateProfile: IdentityProfile = {
  name: 'PRIVATE_NAME_SENTINEL',
  values: ['PRIVATE_VALUE_SENTINEL'],
  targetIdentity: 'PRIVATE_IDENTITY_SENTINEL',
  currentIdentity: 'PRIVATE_CURRENT_SENTINEL',
  empoweringBeliefs: 'PRIVATE_EMPOWERING_SENTINEL',
  limitingBeliefs: 'PRIVATE_LIMITING_SENTINEL',
  longTermVision: 'PRIVATE_VISION_SENTINEL',
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('fetchPersonalizedAiAdvice data minimization', () => {
  it('sends only energy, today state, and key step to the configured provider', async () => {
    let requestBody: { messages: Array<{ content: string }> } | undefined;
    const fetchMock = vi.fn(async (_input: RequestInfo | URL, init?: RequestInit) => {
      requestBody = JSON.parse(String(init?.body));
      return new Response(
        JSON.stringify({ choices: [{ message: { content: 'A gentle next step.' } }] }),
        { status: 200, headers: { 'Content-Type': 'application/json' } }
      );
    });
    vi.stubGlobal('fetch', fetchMock);

    await fetchPersonalizedAiAdvice({
      aiSettings: { provider: 'openai', apiKey: 'test-placeholder-key' },
      identity: privateProfile,
      energyLevel: 'low',
      presentAndNeeded: 'I need a quiet morning',
      keyStep: 'Walk for ten minutes',
      language: 'en',
    });

    expect(fetchMock).toHaveBeenCalledOnce();
    const payload = JSON.stringify(requestBody);
    expect(payload).toContain('Low (restorative)');
    expect(payload).toContain('I need a quiet morning');
    expect(payload).toContain('Walk for ten minutes');
    expect(payload).not.toContain('PRIVATE_');
  });

  it('keeps the local fallback independent of profile details', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const advice = await fetchPersonalizedAiAdvice({
      aiSettings: { provider: 'openai' },
      identity: privateProfile,
      energyLevel: 'medium',
      presentAndNeeded: 'I feel steady',
      keyStep: 'Finish one task',
      language: 'en',
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(advice).toContain('Finish one task');
    expect(advice).not.toContain('PRIVATE_');
  });
});
