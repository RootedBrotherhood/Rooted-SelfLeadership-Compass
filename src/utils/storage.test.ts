import { describe, expect, it, vi } from 'vitest';
import type { RootedState } from '../types';
import { baseState, commitment, habit } from '../test/fixtures';
import { getLocalDateString } from './date';
import {
  downloadJsonBackup,
  loadRootedState,
  saveRootedState,
  validateAndParseBackup,
} from './storage';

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
});
