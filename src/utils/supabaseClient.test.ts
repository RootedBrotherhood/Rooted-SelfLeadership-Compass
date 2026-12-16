import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { baseState } from '../test/fixtures';
import type { RootedState } from '../types';
import { listLocalBackups, readLocalBackup } from './storage';

const db = vi.hoisted(() => ({
  row: null as null | { state_data: unknown; updated_at: string },
  afterRead: null as null | (() => void),
  writes: 0,
}));

vi.mock('@supabase/supabase-js', () => ({
  createClient: () => ({
    auth: { getSession: async () => ({ data: { session: { user: { id: 'test-user' } } }, error: null }) },
    from: () => ({
      select: () => ({
        eq: () => ({
          maybeSingle: async () => {
            const data = db.row ? structuredClone(db.row) : null;
            db.afterRead?.();
            return { data, error: null };
          },
        }),
      }),
      update: (payload: { state_data: unknown; updated_at: string }) => {
        const conditions: Record<string, string> = {};
        const query = {
          eq: (key: string, value: string) => { conditions[key] = value; return query; },
          select: async () => {
            if (!db.row || db.row.updated_at !== conditions.updated_at) return { data: [], error: null };
            db.row = structuredClone(payload);
            db.writes++;
            return { data: [{ id: 'user_test-user' }], error: null };
          },
        };
        return query;
      },
      insert: (payload: { state_data: unknown; updated_at: string }) => ({
        select: async () => {
          if (db.row) return { data: null, error: { code: '23505', message: 'duplicate' } };
          db.row = structuredClone(payload);
          db.writes++;
          return { data: [{ id: 'user_test-user' }], error: null };
        },
      }),
    }),
  }),
}));

import { mergeDownloadedStatePreservingLocalSecrets, uploadStateToSupabase } from './supabaseClient';

function state(title?: string, updatedAt?: string): RootedState {
  return baseState({
    supabaseSettings: { connected: true, userId: 'test-user' },
    lastModifiedAt: updatedAt,
    items: title ? [{
      id: 'shared', title, type: 'task', date: '2026-05-01', isCompleted: false,
      createdAt: '2026-05-01T00:00:00Z', updatedAt,
    }] : [],
  });
}

it('retains the chosen interface language when a newer cloud copy arrives', () => {
  for (const [chosen, incoming] of [['de', 'en'], ['en', 'de']] as const) {
    const remote = baseState({ language: incoming, lastModifiedAt: '2026-03-05T05:30:00Z' });
    const local = baseState({ language: chosen, lastModifiedAt: '2026-03-04T05:30:00Z' });
    expect(mergeDownloadedStatePreservingLocalSecrets(remote, local).language).toBe(chosen);
  }
});

describe('guarded cloud upload', () => {
  beforeEach(() => {
    db.row = null;
    db.afterRead = null;
    db.writes = 0;
    const storage: Record<string, string> = {};
    Object.defineProperties(storage, {
      getItem: { value: (key: string) => storage[key] ?? null },
      setItem: { value: (key: string, value: string) => { storage[key] = value; } },
      removeItem: { value: (key: string) => { delete storage[key]; } },
    });
    vi.stubGlobal('localStorage', storage);
  });
  afterEach(() => vi.unstubAllGlobals());

  it('backs up the overwritten local version and uploads the newer entry', async () => {
    const local = state('Lokal', '2026-05-02T00:00:00Z');
    const remote = state('Server', '2026-05-03T00:00:00Z');
    db.row = { state_data: remote, updated_at: '2026-05-03T00:00:00Z' };
    const result = await uploadStateToSupabase(local);
    expect(result.success).toBe(true);
    expect(((db.row as { state_data: RootedState } | null)?.state_data)?.items[0].title).toBe('Server');
    expect(listLocalBackups().map((key) => readLocalBackup(key)?.items[0].title)).toEqual(['Lokal']);
  });

  it('backs up the older server version when the local entry is newer', async () => {
    const local = state('Lokal', '2026-05-04T00:00:00Z');
    const remote = state('Server', '2026-05-03T00:00:00Z');
    db.row = { state_data: remote, updated_at: '2026-05-03T00:00:00Z' };
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    expect((db.row?.state_data as RootedState).items[0].title).toBe('Lokal');
    expect(listLocalBackups().map((key) => readLocalBackup(key)?.items[0].title)).toEqual(['Server']);
  });

  it('does not send local API keys to the server', async () => {
    const local = state('Lokal', '2026-05-04T00:00:00Z');
    local.aiSettings.apiKey = 'test-key';
    local.aiSettings.whisperApiKey = 'test-whisper-key';
    local.supabaseSettings!.anonKey = 'test-anon-key';
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    const cloud = (db.row as { state_data: RootedState } | null)?.state_data;
    expect(cloud?.aiSettings).not.toHaveProperty('apiKey');
    expect(cloud?.aiSettings).not.toHaveProperty('whisperApiKey');
    expect(cloud?.supabaseSettings?.anonKey).toBeUndefined();
  });

  it('removes legacy cloud secrets and consent without restoring revoked consent', async () => {
    const local = state('Lokal', '2026-05-04T00:00:00Z');
    const remote = state('Server', '2026-05-03T00:00:00Z');
    remote.aiSettings = {
      provider: 'openrouter',
      apiKey: 'old-key',
      whisperApiKey: 'old-whisper-key',
      consentGivenProvider: 'openrouter',
    };
    remote.aiConsent = { provider: 'openrouter', consentedAt: '2026-05-03T00:00:00Z' };
    remote.supabaseSettings!.anonKey = 'old-anon-key';
    db.row = { state_data: remote, updated_at: '2026-05-03T00:00:00Z' };

    expect((await uploadStateToSupabase(local)).success).toBe(true);
    const cloud = db.row?.state_data as RootedState;
    expect(cloud.aiSettings).not.toHaveProperty('apiKey');
    expect(cloud.aiSettings).not.toHaveProperty('whisperApiKey');
    expect(cloud.aiSettings.consentGivenProvider).toBeUndefined();
    expect(cloud.aiConsent).toBeUndefined();
    expect(cloud.supabaseSettings?.anonKey).toBeUndefined();
  });

  it('keeps a remotely deleted entry without removing other data', async () => {
    const local = state('Noch hier', '2026-05-02T00:00:00Z');
    const remote = state(undefined, '2026-05-03T00:00:00Z');
    remote.todayFocusStep = 'Server-Fokus';
    db.row = { state_data: remote, updated_at: '2026-05-03T00:00:00Z' };
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    expect((db.row?.state_data as RootedState).items[0].title).toBe('Noch hier');
    expect((db.row?.state_data as RootedState).todayFocusStep).toBe('Server-Fokus');
  });

  it('does not shrink a populated server and can populate an empty server', async () => {
    const local = state(undefined, '2026-05-04T00:00:00Z');
    const remote = state('Server', '2026-05-03T00:00:00Z');
    remote.todayFocusStep = 'Server-Fokus';
    db.row = { state_data: remote, updated_at: '2026-05-03T00:00:00Z' };
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    expect((db.row?.state_data as RootedState).items[0].title).toBe('Server');
    expect((db.row?.state_data as RootedState).todayFocusStep).toBe('Server-Fokus');
    db.row = null;
    expect((await uploadStateToSupabase(remote)).success).toBe(true);
    expect(((db.row as { state_data: RootedState } | null)?.state_data)?.items[0].title).toBe('Server');
  });

  it('fails closed if the server changes after the read', async () => {
    db.row = { state_data: state('Alt', '2026-05-01T00:00:00Z'), updated_at: '2026-05-01T00:00:00Z' };
    db.afterRead = () => {
      db.row = { state_data: state('Andere Änderung', '2026-05-03T00:00:00Z'), updated_at: '2026-05-03T00:00:00Z' };
    };
    expect((await uploadStateToSupabase(state('Lokal', '2026-05-02T00:00:00Z'))).success).toBe(false);
    expect(db.writes).toBe(0);
    expect((db.row?.state_data as RootedState).items[0].title).toBe('Andere Änderung');
  });

  it('does not write when backup storage fails', async () => {
    db.row = { state_data: state('Server', '2026-05-03T00:00:00Z'), updated_at: '2026-05-03T00:00:00Z' };
    vi.stubGlobal('localStorage', { getItem: () => null, setItem: () => { throw new Error('quota'); } });
    expect((await uploadStateToSupabase(state('Lokal', '2026-05-02T00:00:00Z'))).success).toBe(false);
    expect(db.writes).toBe(0);
  });

  it('does not create snapshots for unchanged or additive syncs', async () => {
    const local = state('Lokal', '2026-05-02T00:00:00Z');
    db.row = { state_data: structuredClone(local), updated_at: '2026-05-02T00:00:00Z' };
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    expect(listLocalBackups()).toEqual([]);
    db.row = null;
    expect((await uploadStateToSupabase(local)).success).toBe(true);
    expect(listLocalBackups()).toEqual([]);
  });
});
