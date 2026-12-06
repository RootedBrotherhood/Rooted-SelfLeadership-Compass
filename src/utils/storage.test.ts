import { describe, expect, it, vi } from 'vitest';
import type { RootedState } from '../types';
import { baseState, commitment, habit } from '../test/fixtures';
import { getLocalDateString } from './date';
import { getResetStreakStatus } from './resetGame';
import {
  hasStoredRootedState,
  downloadJsonBackup,
  loadRootedState,
  saveRootedState,
  validateAndParseBackup,
  backupRootedState,
  backupIfOverwritten,
  listLocalBackups,
  readLocalBackup,
  stampChangedEntries,
} from './storage';
import {
  stripSecretsForCloudSync,
  mergeDownloadedStatePreservingLocalSecrets,
  shouldPreferLocalStateOverRemote,
} from './supabaseClient';
import { buildAiImpulseExplanation } from './ai';
import { resolveBrowserLanguage } from './i18n';

function exportBackup(state: RootedState): { json: string; filename: string } {
  const attrs: Record<string, string> = {};
  const anchor = {
    setAttribute(name: string, value: string) {
      attrs[name] = value;
    },
    click() {},
    remove() {},
  };
  vi.stubGlobal('document', {
    createElement() {
      return anchor;
    },
    body: {
      appendChild() {
        return anchor;
      },
    },
  });

  try {
    downloadJsonBackup(state);
  } finally {
    vi.unstubAllGlobals();
  }

  const href = attrs.href ?? '';
  const prefix = 'data:text/json;charset=utf-8,';
  if (!href.startsWith(prefix)) {
    throw new Error('Backup download did not produce a JSON data URL');
  }

  return {
    json: decodeURIComponent(href.slice(prefix.length)),
    filename: attrs.download ?? '',
  };
}

function userState(): RootedState {
  return baseState({
    language: 'de',
    theme: 'dark',
    items: [
      {
        id: 'item-1',
        title: 'Fokusblock',
        type: 'task',
        date: '2026-05-02',
        isCompleted: false,
        createdAt: '2026-05-01T00:00:00.000Z',
      },
    ],
    goals: [
      {
        id: 'goal-1',
        title: 'Innere Ruhe',
        whyItMatters: 'Klar entscheiden',
        createdAt: '2026-05-01T00:00:00.000Z',
      },
    ],
    habits: [
      habit({
        id: 'my-walk',
        title: 'Schamfreie Rückkehr',
        completedDates: ['2026-05-01', '2026-05-02'],
      }),
    ],
    commitments: [
      commitment({
        id: 'weekly-letter',
        title: 'Wochenbrief',
        logs: {
          '2026-05-02': { date: '2026-05-02', completed: true, notes: 'geschickt' },
        },
      }),
    ],
    visionItems: [
      {
        id: 'vision-1',
        title: 'Eiche im Sturm',
        imageUrl: 'https://example.test/oak.jpg',
        category: 'vision',
        order: 0,
        createdAt: '2026-05-01T00:00:00.000Z',
      },
    ],
    identity: {
      name: 'Lasse',
      values: ['Präsenz', 'Mut'],
      targetIdentity: 'Ruhig und klar',
      currentIdentity: 'Unterwegs',
      empoweringBeliefs: 'Ein Schritt reicht',
      limitingBeliefs: '',
      longTermVision: 'Verwurzelt leben',
    },
    checkIns: {
      '2026-05-02': {
        date: '2026-05-02',
        presentAndNeeded: 'Ruhe',
        keyStep: 'Spazieren',
        updatedAt: '2026-05-02T20:00:00.000Z',
      },
    },
    reviews: {
      '2026-05-02': {
        date: '2026-05-02',
        whatHelped: 'Der Spaziergang',
        whatObserved: 'Weniger Eile',
        whatCouldBeEasier: 'Früher aufhören',
        updatedAt: '2026-05-02T21:00:00.000Z',
      },
    },
    activeDays: ['2026-05-01', '2026-05-02'],
    supabaseSettings: {
      url: 'https://example.test',
      anonKey: 'public-test-key',
      syncKey: 'user-backuptest',
      connected: false,
      autoSync: false,
    },
  });
}

describe('Landing bootstrap storage', () => {
  it('loads legacy check-ins and preserves optional morning completion fields', () => {
    const legacy = { date: '2026-12-07', presentAndNeeded: 'A', keyStep: 'B', gratitude: 'C', aiAdvice: 'D', updatedAt: '2026-12-07' };
    const store = new Map<string, string>([['rooted_state_v1', JSON.stringify(baseState({
      checkIns: { [legacy.date]: legacy },
    }))]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    try {
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.checkIns[legacy.date]).toEqual(legacy);
      loaded.checkIns[legacy.date] = { ...legacy, morningPagesDone: true, workoutDone: true };
      saveRootedState(loaded);
      expect(loadRootedState().checkIns[legacy.date]).toMatchObject({ ...legacy, morningPagesDone: true, workoutDone: true });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('does not persist an empty default state before the app is entered', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      expect(hasStoredRootedState()).toBe(false);
      expect(loadRootedState().hasCompletedOnboarding).toBe(false);
      expect(hasStoredRootedState()).toBe(false);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('JSON backup', () => {
  it('keeps the three latest backups and the oldest login backup', () => {
    const storage: Record<string, string> = {};
    Object.defineProperties(storage, {
      getItem: { value: (key: string) => storage[key] ?? null },
      setItem: { value: (key: string, value: string) => { storage[key] = value; } },
      removeItem: { value: (key: string) => { delete storage[key]; } },
    });
    vi.stubGlobal('localStorage', storage);
    vi.useFakeTimers();
    try {
      const state = userState();
      const keys: string[] = [];
      for (let i = 1; i <= 6; i++) {
        vi.setSystemTime(new Date(`2026-05-0${i}T00:00:00.000Z`));
        keys.push(backupRootedState({ ...state, todayFocusStep: `${i}` }, i === 1 || i === 2));
      }
      expect(listLocalBackups()).toEqual([keys[5], keys[4], keys[3], keys[0]]);
    } finally {
      vi.useRealTimers();
      vi.unstubAllGlobals();
    }
  });

  it('prunes excess backups even when reusing an existing snapshot', () => {
    const storage: Record<string, string> = {};
    Object.defineProperties(storage, {
      getItem: { value: (key: string) => storage[key] ?? null },
      setItem: { value: (key: string, value: string) => { storage[key] = value; } },
      removeItem: { value: (key: string) => { delete storage[key]; } },
    });
    vi.stubGlobal('localStorage', storage);
    try {
      const state = userState();
      const existing = backupRootedState(state);
      storage['rooted_backup_2026-01-06T00:00:00.000Z'] = storage[existing];
      delete storage[existing];
      const login = 'rooted_backup_2026-01-01T00:00:00.000Z_login';
      storage[login] = JSON.stringify({ ...state, todayFocusStep: 'login' });
      for (let i = 2; i <= 5; i++) {
        storage[`rooted_backup_2026-01-0${i}T00:00:00.000Z`] = JSON.stringify({ ...state, todayFocusStep: `${i}` });
      }
      expect(backupRootedState(state)).toBe('rooted_backup_2026-01-06T00:00:00.000Z');
      expect(listLocalBackups()).toEqual([
        'rooted_backup_2026-01-06T00:00:00.000Z',
        'rooted_backup_2026-01-05T00:00:00.000Z',
        'rooted_backup_2026-01-04T00:00:00.000Z',
        login,
      ]);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('only backs up when existing content is overwritten', () => {
    const storage: Record<string, string> = {};
    Object.defineProperties(storage, {
      getItem: { value: (key: string) => storage[key] ?? null },
      setItem: { value: (key: string, value: string) => { storage[key] = value; } },
      removeItem: { value: (key: string) => { delete storage[key]; } },
    });
    vi.stubGlobal('localStorage', storage);
    try {
      const original = userState();
      backupIfOverwritten(original, { ...original, items: [...original.items, { ...original.items[0], id: 'new' }] }, true);
      expect(listLocalBackups()).toEqual([]);
      backupIfOverwritten(original, { ...original, items: [{ ...original.items[0], title: 'Geändert' }] }, true);
      expect(listLocalBackups()).toHaveLength(1);
      expect(listLocalBackups()[0]).toMatch(/_login$/);
      expect(readLocalBackup(listLocalBackups()[0])?.items[0].title).toBe(original.items[0].title);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('reports a storage quota failure to the caller', () => {
    vi.stubGlobal('localStorage', { setItem: () => { throw new DOMException('quota', 'QuotaExceededError'); } });
    const error = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      expect(saveRootedState(userState())).toBe(false);
    } finally {
      error.mockRestore();
      vi.unstubAllGlobals();
    }
  });
  it('stores dated snapshots without keys and restores the remaining state', () => {
    const storage: Record<string, string> = {};
    Object.defineProperties(storage, {
      getItem: { value: (key: string) => storage[key] ?? null },
      setItem: { value: (key: string, value: string) => { storage[key] = value; } },
    });
    vi.stubGlobal('localStorage', storage);
    try {
      const state = userState();
      state.todayFocusStep = 'Ein Schritt';
      state.aiSettings.apiKey = 'test-key';
      state.aiSettings.whisperApiKey = 'test-whisper-key';
      const key = backupRootedState(state);
      expect(key).toMatch(/^rooted_backup_\d{4}-\d\d-\d\d/);
      expect(backupRootedState(state)).toBe(key);
      expect(listLocalBackups()).toEqual([key]);
      const restored = readLocalBackup(key);
      expect(restored?.todayFocusStep).toBe(state.todayFocusStep);
      expect(restored?.items).toEqual(state.items);
      expect(restored?.aiSettings.provider).toBe(state.aiSettings.provider);
      expect(restored?.aiSettings.apiKey).toBeUndefined();
      expect(restored?.aiSettings.whisperApiKey).toBeUndefined();
      expect(restored?.supabaseSettings?.anonKey).toBeUndefined();
      storage.rooted_backup_legacy = JSON.stringify({ version: 1, items: [], goals: [], todayFocusStep: 'Alt' });
      expect(readLocalBackup('rooted_backup_legacy')).toMatchObject({
        version: 1, items: [], goals: [], habits: [], todayFocusStep: 'Alt',
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('uses entry timestamps first and state timestamps only for legacy entries', () => {
    const local = userState();
    const remote = userState();
    local.lastModifiedAt = '2026-05-04T00:00:00Z';
    remote.lastModifiedAt = '2026-05-03T00:00:00Z';
    local.items[0] = { ...local.items[0], title: 'Lokal', updatedAt: '2026-05-01T00:00:00Z' };
    remote.items[0] = { ...remote.items[0], title: 'Server', updatedAt: '2026-05-02T00:00:00Z' };
    expect(mergeDownloadedStatePreservingLocalSecrets(remote, local).items[0].title).toBe('Server');
    delete local.items[0].updatedAt;
    delete remote.items[0].updatedAt;
    expect(mergeDownloadedStatePreservingLocalSecrets(remote, local).items[0].title).toBe('Lokal');
    delete local.lastModifiedAt;
    expect(mergeDownloadedStatePreservingLocalSecrets(remote, local).items[0].title).toBe('Server');
  });

  it('stamps only changed entries', () => {
    const previous = userState();
    const next = { ...previous, items: previous.items.map((item) => ({ ...item, title: 'Neu' })) };
    const stamped = stampChangedEntries(previous, next, '2026-05-04T00:00:00Z');
    expect(stamped.items[0].updatedAt).toBe('2026-05-04T00:00:00.000Z');
    expect(stamped.goals[0].updatedAt).toBeUndefined();
  });

  it('resolves independent scalar edits by their own timestamps', () => {
    const original = userState();
    const local = stampChangedEntries(original, {
      ...original, identity: { ...original.identity, name: 'Lokal' },
    }, '2026-05-04T00:00:00Z');
    const remote = stampChangedEntries(original, {
      ...original, identity: { ...original.identity, longTermVision: 'Server-Vision' },
    }, '2026-05-05T00:00:00Z');
    const merged = mergeDownloadedStatePreservingLocalSecrets(remote, local);
    expect(merged.identity.name).toBe('Lokal');
    expect(merged.identity.longTermVision).toBe('Server-Vision');
    expect(merged.fieldModifiedAt?.['/identity/name']).toBe(local.fieldModifiedAt?.['/identity/name']);
  });

  it('stamps nested entry changes even within the same millisecond', () => {
    const previous = userState();
    previous.habits[0].steps = [{ id: 'step', title: 'Alt', order: 0, updatedAt: '2026-05-04T00:00:00.000Z' }];
    const next = {
      ...previous,
      habits: [{ ...previous.habits[0], steps: [{ ...previous.habits[0].steps[0], title: 'Neu' }] }],
    };
    const stamped = stampChangedEntries(previous, next, '2026-05-04T00:00:00.000Z');
    expect(stamped.habits[0].steps?.[0].updatedAt).toBe('2026-05-04T00:00:00.001Z');
  });
  it('detects the initial language from browser language preferences', () => {
    expect(resolveBrowserLanguage(['fr-FR', 'de-AT'])).toBe('de');
    expect(resolveBrowserLanguage(['en-GB', 'de-DE'])).toBe('en');
    expect(resolveBrowserLanguage(['lv-LV'])).toBe('lv');
    expect(resolveBrowserLanguage(['fr-FR', 'es-ES'])).toBe('de');
  });

  it('round-trips personal data through export and import', () => {
    const state = userState();
    const { json, filename } = exportBackup(state);
    const restored = validateAndParseBackup(json);

    expect(filename).toBe(`rooted-backup-${getLocalDateString()}.json`);
    expect(JSON.parse(json)).toEqual(state);
    expect(restored).not.toBeNull();
    expect(restored).toMatchObject({
      version: 1,
      theme: state.theme,
      language: state.language,
      items: state.items,
      goals: state.goals,
      habits: state.habits,
      commitments: state.commitments,
      visionItems: state.visionItems,
      identity: state.identity,
      checkIns: state.checkIns,
      reviews: state.reviews,
      activeDays: state.activeDays,
    });
    expect(restored?.habits[0].completedDates).toEqual(['2026-05-01', '2026-05-02']);
    expect(restored?.supabaseSettings?.syncKey).toBe('user-backuptest');
  });

  it('round-trips Atomic Habits fields (#9, #10, #11, #12) through backup and localStorage', () => {
    const state = userState();
    state.resetSettings = {
      ...state.resetSettings!,
      enabled: false,
      gameProgress: {
        xp: { body: 2, mind: 0, discipline: 0, connection: 0 },
        awardedMissions: [],
        completedMissionsByDate: {},
      },
      awardedHabitXp: { '2026-05-02:morning-routine': 2 },
    };
    state.habits = [
      habit({
        id: 'morning-routine',
        title: 'Morgenroutine',
        routineType: 'personal',
        completedDates: ['2026-05-01', '2026-05-02'],
        miniCompletedDates: ['2026-05-02'],
        steps: [
          { id: 'step-1', title: 'Glas Wasser trinken', order: 0 },
          { id: 'step-2', title: '3 tiefe Atemzüge', order: 1 },
        ],
        stepCompletions: {
          '2026-05-01': ['step-1', 'step-2'],
          '2026-05-02': ['step-1'],
        },
        anchorHabitId: 'wake-up',
        anchorMoment: 'Nach dem Aufstehen',
        plannedTime: '07:30',
        plannedPlace: 'Küche',
        smallVersion: 'Nur 1 Glas Wasser',
      }),
    ];

    const { json } = exportBackup(state);
    const restoredFromBackup = validateAndParseBackup(json);
    expect(restoredFromBackup?.habits[0]).toEqual(state.habits[0]);

    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
    });

    try {
      saveRootedState(state);
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.habits[0]).toEqual(state.habits[0]);
      expect(loaded.resetSettings?.enabled).toBe(false);
      expect(loaded.resetSettings?.awardedHabitXp).toEqual({
        '2026-05-02:morning-routine': 2,
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps an explicit empty habit list instead of inserting sample habits', () => {
    const state = userState();
    state.habits = [];
    const { json } = exportBackup(state);
    const restored = validateAndParseBackup(json);

    expect(restored?.habits).toEqual([]);
  });

  it('rejects backups that are not a version-1 Rooted state', () => {
    expect(validateAndParseBackup('not json')).toBeNull();
    expect(validateAndParseBackup('[]')).toBeNull();
    expect(
      validateAndParseBackup(
        JSON.stringify({ version: 1, goals: [], checkIns: {}, reviews: {} })
      )
    ).toBeNull();
    expect(
      validateAndParseBackup(
        JSON.stringify({
          version: 2,
          items: [],
          goals: [],
          checkIns: {},
          reviews: {},
        })
      )
    ).toBeNull();
  });

  it('loads legacy version-1 state without lernwelt while keeping habits, reset, and bookProgress intact', () => {
    const legacyState = userState();
    delete legacyState.lernwelt;
    legacyState.resetSettings = {
      enabled: true,
      currentDay: 4,
      level: 1,
      completedDays: [1, 2, 3],
      lastActiveDate: '2026-05-02',
    };
    legacyState.bookProgress = {
      'chapter-1': {
        chapterId: 'chapter-1',
        readProgressPercent: 100,
        isCompleted: true,
        completedAt: '2026-05-02T10:00:00.000Z',
        questCompleted: true,
        userNotes: 'Ruhiger Atem als Anker.',
      },
    };

    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
    });

    try {
      saveRootedState(legacyState);
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.habits).toMatchObject(legacyState.habits);
      expect(loaded.resetSettings?.currentDay).toBe(4);
      expect(loaded.resetSettings?.completedDays).toEqual([1, 2, 3]);
      expect(loaded.resetSettings?.gameProgress).toBeUndefined();
      expect(loaded.resetSettings?.awardedHabitXp).toBeUndefined();
      expect(loaded.resetSettings?.selectedChallengeIds).toBeUndefined();
      expect(loaded.sportLogs).toBeUndefined();
      expect(loaded.bodyPhotos).toBeUndefined();
      expect(loaded.habits[0].completedDates).toEqual(['2026-05-01', '2026-05-02']);
      expect(loaded.bookProgress).toEqual(legacyState.bookProgress);
      expect(loaded.lernwelt).toEqual({
        lessonProgress: {},
        collectedTopicIds: [],
        videoProgress: {},
      });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('round-trips private photo storage paths without storing URLs', () => {
    const state = baseState({
      sportLogs: [
        {
          id: 'walk-1',
          date: '2026-05-02',
          type: 'walking',
          durationMinutes: 20,
        },
      ],
      bodyPhotos: [
        {
          id: 'photo-1',
          date: '2026-05-02',
          storagePath: 'owner-id/photo-1.jpg',
        },
      ],
    });
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      saveRootedState(state);
      const loaded = loadRootedState();
      expect(loaded.sportLogs).toEqual(state.sportLogs);
      expect(loaded.bodyPhotos).toEqual(state.bodyPhotos);
      expect(loaded.bodyPhotos?.[0]).not.toHaveProperty('url');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('loads version-1 reset game progress without saved protection fields', () => {
    const state = baseState({
      habits: [habit({ id: 'routine', completedDates: ['2026-03-30'] })],
      resetSettings: {
        enabled: true,
        currentDay: 4,
        startDate: '2026-03-30',
        level: 1,
        completedDays: [1, 2],
        gameProgress: {
          xp: { body: 10, mind: 0, discipline: 100, connection: 0 },
          awardedMissions: ['2026-03-30:morning-routine'],
          completedMissionsByDate: { '2026-03-30': ['morning-routine'] },
        },
      },
    });
    const store = new Map<string, string>([['rooted_state_v1', JSON.stringify(state)]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.resetSettings).toMatchObject(state.resetSettings!);
      expect(loaded.habits).toMatchObject(state.habits);
      expect(getResetStreakStatus(
        loaded.resetSettings!.completedDays,
        loaded.resetSettings!.currentDay,
        loaded.resetSettings!.startDate,
        '2026-04-02'
      )).toEqual({ streak: 2, protectionUsed: true });
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps an optional solo reset and still loads an older reset', () => {
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });
    try {
      saveRootedState(baseState({
        resetSettings: {
          enabled: true,
          currentDay: 2,
          startDate: '2026-12-01',
          level: 1,
          completedDays: [],
        },
      }));
      const older = loadRootedState();
      expect(older.version).toBe(1);
      expect(older.resetSettings?.currentDay).toBe(2);
      expect(older.resetSettings?.mode).toBeUndefined();

      saveRootedState(baseState({
        resetSettings: {
          enabled: true,
          currentDay: 1,
          startDate: '2026-12-06',
          level: 1,
          completedDays: [],
          mode: 'solo',
        },
      }));
      const solo = loadRootedState();
      expect(solo.version).toBe(1);
      expect(solo.resetSettings?.mode).toBe('solo');
      expect(solo.resetSettings?.startDate).toBe('2026-12-06');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('persists optional onboarding and marketing consent fields without changing the state version', () => {
    const state = userState();
    state.hasSeenAccountPrompt = true;
    state.marketingConsent = { granted: false, at: '2026-05-03T12:00:00.000Z' };
    const store = new Map<string, string>([['rooted_state_v1', JSON.stringify(state)]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.hasSeenAccountPrompt).toBe(true);
      expect(loaded.marketingConsent).toEqual(state.marketingConsent);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps existing compass data when loading a version-1 state', () => {
    const state = baseState({
      appMode: 'dashboard',
      habits: [habit({ id: 'legacy-routine', title: 'Morning practice' })],
      goals: [
        {
          id: 'legacy-goal',
          title: 'A steady direction',
          whyItMatters: 'A sample reason',
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      visionItems: [
        {
          id: 'legacy-vision',
          title: 'A calm place',
          imageUrl: 'https://example.test/vision.jpg',
          category: 'vision',
          order: 0,
          createdAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      shadowPatterns: [
        {
          id: 'legacy-pattern',
          title: 'A recurring response',
          createdAt: '2026-01-01T00:00:00.000Z',
          updatedAt: '2026-01-01T00:00:00.000Z',
        },
      ],
      customSkills: [
        {
          id: 'legacy-skill',
          zone: 'roots',
          title: 'Grounding',
          category: 'presence',
          description: 'A sample skill',
          level: 1,
          progress: 0,
          unlocked: true,
          valueIds: ['Presence', 'Integrity'],
        },
        {
          id: 'legacy-unassigned-skill',
          zone: 'trunk',
          title: 'Daily rhythm',
          category: 'practice',
          description: 'An older skill without value assignments',
          level: 2,
          progress: 25,
          unlocked: true,
        },
      ],
    });
    const store = new Map<string, string>([['rooted_state_v1', JSON.stringify(state)]]);
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.appMode).toBe('dashboard');
      expect(loaded.habits).toMatchObject(state.habits);
      expect(loaded.goals).toEqual(state.goals);
      expect(loaded.visionItems).toEqual(state.visionItems);
      expect(loaded.shadowPatterns).toEqual(state.shadowPatterns);
      expect(loaded.customSkills).toEqual(state.customSkills);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('preserves bookProgress and lernwelt across saveRootedState -> loadRootedState and JSON backup roundtrip', () => {
    const state = userState();
    state.bookProgress = {
      'chapter-5': {
        chapterId: 'chapter-5',
        readProgressPercent: 85,
        isCompleted: true,
        completedAt: '2026-05-02T12:00:00.000Z',
        questCompleted: false,
        userNotes: 'Meditation im Alltag.',
      },
    };
    state.lernwelt = {
      lessonProgress: {
        'meditation-lesson-1': {
          lessonId: 'meditation-lesson-1',
          isCompleted: true,
          completedAt: '2026-05-02T09:00:00.000Z',
          lastAudioPositionSeconds: 185,
          resonanceNote: 'Drei Atemzüge vor dem Öffnen des Laptops.',
          challengeAdoptedAs: 'experiment',
          experimentCompletedDates: ['2026-05-02'],
        },
      },
      collectedTopicIds: ['topic-ankerpunkt', 'topic-nervensystem-regulation'],
      videoProgress: {
        'reset-video-day-1': {
          videoId: 'reset-video-day-1',
          resetDay: 1,
          lastPositionSeconds: 142,
          isCompleted: true,
          updatedAt: '2026-05-02T08:30:00.000Z',
        },
      },
      lastActiveWorldId: 'world-meditation',
      lastActiveLessonId: 'meditation-lesson-1',
      dismissedTodayHint: false,
    };

    const { json } = exportBackup(state);
    const restoredFromBackup = validateAndParseBackup(json);
    expect(restoredFromBackup?.bookProgress).toEqual(state.bookProgress);
    expect(restoredFromBackup?.lernwelt).toEqual(state.lernwelt);

    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, val: string) => {
        store.set(key, val);
      },
    });

    try {
      saveRootedState(state);
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.bookProgress).toEqual(state.bookProgress);
      expect(loaded.lernwelt).toEqual(state.lernwelt);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps AI consent local while stripping keys from sync and preserving local values (#35, #38)', () => {
    const local = userState();
    local.aiSettings = {
      provider: 'openrouter',
      model: 'google/gemini-2.0-flash-001',
      apiKey: 'sk-or-v1-secret-ai-key',
      whisperApiKey: 'gsk_secret_whisper_key',
      whisperProvider: 'groq',
      consentGivenProvider: 'openrouter',
    };
    local.aiConsent = {
      provider: 'openrouter',
      consentedAt: '2026-05-02T10:00:00.000Z',
      whisperConsented: true,
    };

    const scrubbed = stripSecretsForCloudSync(local);
    expect(scrubbed.aiSettings).not.toHaveProperty('apiKey');
    expect(scrubbed.aiSettings).not.toHaveProperty('whisperApiKey');
    expect(scrubbed.aiSettings.consentGivenProvider).toBeUndefined();
    expect(scrubbed.aiConsent).toBeUndefined();
    expect(scrubbed.aiSettings.provider).toBe('openrouter');
    // Original state must not be mutated
    expect(local.aiSettings.apiKey).toBe('sk-or-v1-secret-ai-key');
    expect(local.aiSettings.whisperApiKey).toBe('gsk_secret_whisper_key');

    const merged = mergeDownloadedStatePreservingLocalSecrets(scrubbed, local);
    expect(merged.aiSettings.apiKey).toBe('sk-or-v1-secret-ai-key');
    expect(merged.aiSettings.whisperApiKey).toBe('gsk_secret_whisper_key');
    expect(merged.aiSettings.consentGivenProvider).toBe('openrouter');
    expect(merged.aiConsent).toEqual(local.aiConsent);
  });

  it('strips AI and Whisper API keys before cloud sync and preserves local keys on download (#38)', () => {
    const local = userState();
    local.aiSettings = {
      provider: 'openrouter',
      model: 'google/gemini-2.0-flash-001',
      apiKey: 'sk-or-v1-secret-ai-key',
      whisperApiKey: 'gsk_secret_whisper_key',
      whisperProvider: 'groq',
      consentGivenProvider: 'openrouter',
    };
    local.aiConsent = {
      provider: 'openrouter',
      consentedAt: '2026-05-02T10:00:00.000Z',
      whisperConsented: true,
    };

    const scrubbed = stripSecretsForCloudSync(local);
    expect(scrubbed.aiSettings).not.toHaveProperty('apiKey');
    expect(scrubbed.aiSettings).not.toHaveProperty('whisperApiKey');
    expect(scrubbed.aiSettings.provider).toBe('openrouter');
    expect(local.aiSettings.apiKey).toBe('sk-or-v1-secret-ai-key');
    expect(local.aiSettings.whisperApiKey).toBe('gsk_secret_whisper_key');

    const merged = mergeDownloadedStatePreservingLocalSecrets(scrubbed, local);
    expect(merged.aiSettings.apiKey).toBe('sk-or-v1-secret-ai-key');
    expect(merged.aiSettings.whisperApiKey).toBe('gsk_secret_whisper_key');
    expect(merged.aiSettings.consentGivenProvider).toBe('openrouter');
    expect(merged.aiConsent).toEqual(local.aiConsent);
  });

  it('does not restore legacy API keys or AI consent from remote state', () => {
    const remote = {
      ...userState(),
      aiConsent: {
        provider: 'openrouter',
        consentedAt: '2026-05-02T10:00:00.000Z',
      },
    };
    remote.aiSettings = {
      provider: 'openrouter',
      apiKey: 'legacy-remote-key',
      whisperApiKey: 'legacy-remote-whisper-key',
      consentGivenProvider: 'openrouter',
    };

    const merged = mergeDownloadedStatePreservingLocalSecrets(remote, userState());

    expect(merged.aiSettings).not.toHaveProperty('apiKey');
    expect(merged.aiSettings).not.toHaveProperty('whisperApiKey');
    expect(merged.aiSettings.consentGivenProvider).toBeUndefined();
    expect(merged.aiConsent).toBeUndefined();
  });

  it('merges local and cloud entries additively without dropping either copy', () => {
    const local = userState();
    local.lastModifiedAt = '2026-05-03T12:00:00.000Z';
    local.items.push({
      id: 'item-local',
      title: 'Lokaler Schritt',
      type: 'task',
      date: '2026-05-03',
      isCompleted: false,
      createdAt: '2026-05-03T08:00:00.000Z',
    });
    local.habits[0].completedDates = ['2026-05-01', '2026-05-03'];

    const remote = userState();
    remote.lastModifiedAt = '2026-05-02T12:00:00.000Z';
    remote.items.push({
      id: 'item-cloud',
      title: 'Cloud-Schritt',
      type: 'task',
      date: '2026-05-02',
      isCompleted: true,
      createdAt: '2026-05-02T08:00:00.000Z',
    });
    remote.habits[0].completedDates = ['2026-05-01', '2026-05-02'];

    const merged = mergeDownloadedStatePreservingLocalSecrets(remote, local);

    expect(merged.version).toBe(1);
    expect(merged.items.map((item) => item.id)).toEqual(
      expect.arrayContaining(['item-1', 'item-local', 'item-cloud'])
    );
    expect(merged.habits[0].completedDates).toEqual(
      expect.arrayContaining(['2026-05-01', '2026-05-02', '2026-05-03'])
    );
    expect(merged.lastModifiedAt).toBe(local.lastModifiedAt);
  });

  it('detects when local state has meaningful data and is newer than remote (#39)', () => {
    const local = userState();
    local.lastModifiedAt = '2026-05-03T12:00:00.000Z';

    const olderRemote = userState();
    olderRemote.lastModifiedAt = '2026-05-02T12:00:00.000Z';

    expect(
      shouldPreferLocalStateOverRemote(local, olderRemote, '2026-05-02T12:00:00.000Z')
    ).toBe(true);
    expect(
      shouldPreferLocalStateOverRemote(local, olderRemote, '2026-05-04T12:00:00.000Z')
    ).toBe(false);
  });

  it('keeps version 1, legacy mini days and sport logs, and migrates a key focus into todos', () => {
    const today = getLocalDateString();
    const state = baseState({
      todayFocusStep: 'Schreiben',
      habits: [
        habit({
          id: 'yoga',
          frequency: 'custom',
          customDays: [1, 3, 5],
          timeSlot: 'evening',
          plannedTime: '18:30',
          miniCompletedDates: ['2026-05-02'],
          completedDates: ['2026-05-02'],
          smallVersion: 'Nur 1 Atemzug',
        }),
      ],
      checkIns: {
        '2026-05-02': {
          date: '2026-05-02',
          presentAndNeeded: '',
          keyStep: 'Atmen',
          updatedAt: '2026-05-02T08:00:00.000Z',
        },
      },
      items: [
        {
          id: 'focus-1',
          title: 'Atmen',
          type: 'task',
          date: '2026-05-02',
          isCompleted: true,
          isKeyFocus: true,
          createdAt: '2026-05-02T08:00:00.000Z',
        },
      ],
      sportLogs: [{ id: 'walk-1', date: '2026-05-02', type: 'walking', durationMinutes: 20 }],
      bodyPhotos: [{ id: 'photo-1', date: '2026-05-02', storagePath: 'owner/photo-1.jpg' }],
    });
    delete state.todos;

    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => {
        store.set(key, value);
      },
    });

    try {
      saveRootedState(state);
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.habits[0].miniCompletedDates).toEqual(['2026-05-02']);
      expect(loaded.habits[0].smallVersion).toBe('Nur 1 Atemzug');
      expect(loaded.habits[0].customDays).toEqual([1, 3, 5]);
      expect(loaded.habits[0].plannedTime).toBe('18:30');
      expect(loaded.sportLogs).toEqual(state.sportLogs);
      expect(loaded.bodyPhotos).toEqual(state.bodyPhotos);
      expect(loaded.todos?.[0]).toMatchObject({ createdOn: '2026-05-02', text: 'Atmen', done: true });
      expect(loaded.todos?.some((todo) => todo.createdOn === today && todo.text === 'Schreiben')).toBe(true);

      const again = loadRootedState();
      expect(again.todos).toEqual(loaded.todos);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('labels AI vs local compass impulses and lists only check-in inputs in Why text (#41, #44)', () => {
    const checkIn = {
      date: '2026-05-02',
      energyLevel: 'medium' as const,
      presentAndNeeded: 'Ruhiger Fokus',
      keyStep: '15 Min Schreiben',
      updatedAt: '2026-05-02T08:00:00.000Z',
    };

    const cloudExp = buildAiImpulseExplanation(checkIn, true, 'OpenRouter', 'de');
    expect(cloudExp.badgeLabel).toBe('KI-Impuls (OpenRouter)');
    expect(cloudExp.whyText).toContain('Mittel (6/10)');
    expect(cloudExp.whyText).toContain('Ruhiger Fokus');
    expect(cloudExp.whyText).toContain('15 Min Schreiben');

    const localExp = buildAiImpulseExplanation(checkIn, false, '', 'de');
    expect(localExp.badgeLabel).toBe('Lokaler Kompass-Impuls (auf diesem Gerät)');
  });
});
