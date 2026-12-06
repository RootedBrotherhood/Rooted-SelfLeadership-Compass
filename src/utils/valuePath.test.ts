import { describe, expect, it, vi } from 'vitest';
import { VALUE_PATH_CATALOG, type ValuePathEntry } from '../data/valuePathCatalog';
import { baseState, completionDates, habit } from '../test/fixtures';
import type { SkillNode } from '../types';
import { calculateSkillTree } from './skillTree';
import { loadRootedState, saveRootedState, validateAndParseBackup } from './storage';
import {
  adoptValuePath,
  canAdoptValue,
  deferValuePath,
  isLessonUnlocked,
  offerForCompletedLesson,
  spiegelungModel,
  VALUE_PATH_START_LEVEL,
} from './valuePath';

const layers = {
  physiologie: [1, 2, 3],
  psychologie: [4, 5, 6, 7],
  philosophie: [8, 9, 10],
} as const;

function extraDay(): ValuePathEntry {
  const last = VALUE_PATH_CATALOG[VALUE_PATH_CATALOG.length - 1];
  return {
    lessonId: 'value-day-11',
    order: last.order + 1,
    layer: 'philosophie',
    value: { id: 'weiter', name: { de: 'Weiter', en: 'Onward', lv: 'Tālāk' } },
    skill: {
      id: 'weiter-skill',
      name: { de: 'Dranbleiben', en: 'Stay with it', lv: 'Palikt pie tā' },
      practice: { de: 'Ein ruhiger nächster Schritt.', en: 'One quiet next step.', lv: 'Viens mierīgs nākamais solis.' },
      shadow: { de: 'Abbruch', en: 'Stopping', lv: 'Apstāties' },
      light: { de: 'Bleiben', en: 'Staying', lv: 'Palikt' },
      lifeArea: 'philosophie',
    },
  };
}

describe('value path catalogue', () => {
  it('lists the ten approved days in order, with a light skill and both poles', () => {
    expect(VALUE_PATH_CATALOG.map((entry) => entry.order)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
    expect(new Set(VALUE_PATH_CATALOG.map((entry) => entry.lessonId)).size).toBe(10);
    expect(VALUE_PATH_CATALOG.map((entry) => entry.value.name.de)).toEqual([
      'Wahrheit',
      'Präsenz',
      'Fürsorge',
      'Freiheit',
      'Authentizität',
      'Verantwortung',
      'Klarheit',
      'Mut',
      'Integrität',
      'Verbundenheit',
    ]);
    for (const [layer, orders] of Object.entries(layers)) {
      expect(
        VALUE_PATH_CATALOG.filter((entry) => entry.layer === layer).map((entry) => entry.order)
      ).toEqual([...orders]);
    }
    for (const entry of VALUE_PATH_CATALOG) {
      expect(entry.skill.shadow.de.length).toBeGreaterThan(0);
      expect(entry.skill.light.de.length).toBeGreaterThan(0);
      expect(entry.skill.lifeArea).toBe(entry.layer);
      expect(entry.icon).toBeTruthy();
    }
  });

  it('keeps a later day by appending a catalogue entry, without a fixed length', () => {
    const entries = [...VALUE_PATH_CATALOG, extraDay()];
    const model = spiegelungModel(entries, undefined, false);
    expect(model.seeds).toHaveLength(3);
    expect(model.seeds.map((seed) => seed.order)).toEqual([1, 2, 3]);
    expect(model.hiddenSeedCount).toBe(8);
    const open = spiegelungModel(entries, undefined, true);
    const lessonIds = open.seeds.map((seed) => seed.lessonId);
    expect(lessonIds[lessonIds.length - 1]).toBe('value-day-11');
    expect(open.hiddenSeedCount).toBe(0);
  });
});

describe('value path unlock', () => {
  const first = VALUE_PATH_CATALOG[0];

  it('unlocks by lesson completion, not by the calendar', () => {
    expect(isLessonUnlocked(undefined, first.lessonId)).toBe(false);
    expect(isLessonUnlocked({ lessonProgress: {} }, first.lessonId)).toBe(false);
    expect(
      canAdoptValue(undefined, { lessonProgress: { [first.lessonId]: { isCompleted: false } } }, first.lessonId)
    ).toBe(false);
    expect(
      canAdoptValue(undefined, { lessonProgress: { [first.lessonId]: { isCompleted: true } } }, first.lessonId)
    ).toBe(true);
    expect(
      canAdoptValue(undefined, { videoProgress: { [first.lessonId]: { isCompleted: true } } }, first.lessonId)
    ).toBe(true);
  });

  it('starts value and skill at level 1 and does not adopt a locked lesson', () => {
    const adopted = adoptValuePath(undefined, first, '2026-12-06T12:00:00.000Z');
    expect(adopted.adopted[0]).toMatchObject({
      lessonId: first.lessonId,
      valueId: 'wahrheit',
      skillId: 'ehrlicher-ist-check',
      valueLevel: VALUE_PATH_START_LEVEL,
      skillLevel: VALUE_PATH_START_LEVEL,
    });
    expect(canAdoptValue(adopted, { lessonProgress: { [first.lessonId]: { isCompleted: true } } }, first.lessonId)).toBe(
      false
    );
    expect(adoptValuePath(adopted, first, '2026-12-07T12:00:00.000Z').adopted).toHaveLength(1);
  });

  it('lets a postponed card wait without adopting it', () => {
    const waiting = deferValuePath(undefined, first.lessonId);
    expect(waiting.adopted).toEqual([]);
    expect(waiting.deferredLessonIds).toEqual([first.lessonId]);
    const model = spiegelungModel(VALUE_PATH_CATALOG, waiting, false);
    expect(model.seeds[0]?.lessonId).toBe(first.lessonId);
    expect(model.follows).toBe(false);
  });

  it('shows adopted roots and the next three seeds, then a calm follow line', () => {
    let path = adoptValuePath(undefined, VALUE_PATH_CATALOG[0], '2026-12-06T12:00:00.000Z');
    const preview = spiegelungModel(VALUE_PATH_CATALOG, path, false);
    expect(preview.adopted.map((item) => item.entry.value.name.de)).toEqual(['Wahrheit']);
    expect(preview.seeds.map((seed) => seed.value.name.de)).toEqual(['Präsenz', 'Fürsorge', 'Freiheit']);
    expect(preview.hiddenSeedCount).toBe(6);
    expect(preview.follows).toBe(false);

    for (const entry of VALUE_PATH_CATALOG.slice(1)) {
      path = adoptValuePath(path, entry, '2026-12-06T12:00:00.000Z');
    }
    const done = spiegelungModel(VALUE_PATH_CATALOG, path, false);
    expect(done.seeds).toEqual([]);
    expect(done.follows).toBe(true);
    expect(done.adopted.every((item) => item.valueLevel === 1 && item.skillLevel === 1)).toBe(true);
  });

  it('offers the day’s card, stays quiet for other lessons, and follows an unknown later day', () => {
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, undefined, 'reset-video-day-1')).toEqual({
      kind: 'card',
      lessonId: 'reset-video-day-1',
    });
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, undefined, 'lesson-meditation-1')).toEqual({ kind: 'none' });
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, undefined, 'reset-video-day-11')).toEqual({ kind: 'follows' });
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, undefined, 'value-day-12')).toEqual({ kind: 'follows' });

    const deferred = deferValuePath(undefined, 'reset-video-day-1');
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, deferred, 'reset-video-day-1')).toEqual({ kind: 'none' });

    const adopted = adoptValuePath(undefined, VALUE_PATH_CATALOG[0], '2026-12-06T12:00:00.000Z');
    expect(offerForCompletedLesson(VALUE_PATH_CATALOG, adopted, 'reset-video-day-1')).toEqual({ kind: 'none' });
  });
});

describe('value path storage', () => {
  it('round-trips valuePath through load and import and leaves it out when absent', () => {
    const state = baseState({
      valuePath: {
        adopted: [
          {
            lessonId: 'reset-video-day-1',
            valueId: 'wahrheit',
            skillId: 'ehrlicher-ist-check',
            adoptedAt: '2026-12-06T12:00:00.000Z',
            valueLevel: 1,
            skillLevel: 1,
          },
        ],
        deferredLessonIds: ['reset-video-day-2'],
      },
    });
    const store = new Map<string, string>();
    vi.stubGlobal('localStorage', {
      getItem: (key: string) => store.get(key) ?? null,
      setItem: (key: string, value: string) => store.set(key, value),
    });

    try {
      expect(saveRootedState(state)).toBe(true);
      const loaded = loadRootedState();
      expect(loaded.version).toBe(1);
      expect(loaded.valuePath).toEqual(state.valuePath);

      const imported = validateAndParseBackup(JSON.stringify(state));
      expect(imported?.version).toBe(1);
      expect(imported?.valuePath).toEqual(state.valuePath);

      const plain = loadRootedState();
      store.set('rooted_state_v1', JSON.stringify(baseState()));
      const without = loadRootedState();
      expect(without.valuePath).toBeUndefined();
      expect(plain.valuePath).toEqual(state.valuePath);
    } finally {
      vi.unstubAllGlobals();
    }
  });
});

describe('custom skill scoring', () => {
  it('stays the same when a value path is stored beside custom skills', () => {
    const custom: SkillNode = {
      id: 'skill-custom-breath',
      zone: 'trunk',
      title: 'Atemraum',
      category: 'Persönlich',
      description: 'Eigener Übungsraum',
      level: 1,
      progress: 0,
      unlocked: true,
      scope: 'personal',
    };
    const state = baseState({
      customSkills: [custom],
      habits: [habit({ id: 'breath', linkedSkillId: custom.id, completedDates: completionDates(3) })],
    });
    const withPath = {
      ...state,
      valuePath: adoptValuePath(undefined, VALUE_PATH_CATALOG[0], '2026-12-06T12:00:00.000Z'),
    };
    expect(calculateSkillTree(withPath)).toEqual(calculateSkillTree(state));
  });
});
