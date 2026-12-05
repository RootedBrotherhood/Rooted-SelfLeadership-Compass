import { describe, expect, it, vi } from 'vitest';
import type { RootedState } from '../types';
import { baseState, commitment, habit } from '../test/fixtures';
import { getLocalDateString } from './date';
import { getResetStreakStatus } from './resetGame';
import {
  downloadJsonBackup,
  loadRootedState,
  saveRootedState,
  validateAndParseBackup,
} from './storage';
import {
  stripSecretsForCloudSync,
  mergeDownloadedStatePreservingLocalSecrets,
  shouldPreferLocalStateOverRemote,
} from './supabaseClient';
import { buildAiImpulseExplanation } from './ai';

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

describe('JSON backup', () => {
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
      expect(loaded.resetSettings?.selectedChallengeIds).toBeUndefined();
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
    expect(scrubbed.aiSettings.apiKey).toBe('');
    expect(scrubbed.aiSettings.whisperApiKey).toBe('');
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
