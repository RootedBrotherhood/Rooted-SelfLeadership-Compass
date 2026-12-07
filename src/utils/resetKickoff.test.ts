import { describe, expect, it } from 'vitest';
import { commitment, habit } from '../test/fixtures';
import {
  canStartReset,
  getResetChallengeHabits,
  getResetCommitments,
  getResetHabitsForLevel,
  hasGivenCorePromise,
  mergeResetHabitsAndCommitments,
  resolveResetChallengeId,
  shouldOpenOnboardingKickoff,
} from './resetKickoff';
import { getSelectedResetChallengeIds } from './resetGame';

describe('reset kickoff', () => {
  it('recognizes only the saved core promise', () => {
    expect(hasGivenCorePromise(undefined)).toBe(false);
    expect(hasGivenCorePromise([])).toBe(false);
    expect(hasGivenCorePromise([commitment({ id: 'other' })])).toBe(false);
    expect(hasGivenCorePromise([commitment({ id: 'other' }), ...getResetCommitments('de')])).toBe(true);
  });

  it('requires the core promise and safety acknowledgement before starting', () => {
    const accepted = getResetCommitments('de');
    expect(canStartReset(4, false, [])).toBe(false);
    expect(canStartReset(4, true, [])).toBe(false);
    expect(canStartReset(4, false, accepted)).toBe(false);
    expect(canStartReset(3, true, accepted)).toBe(false);
    expect(canStartReset(4, true, [commitment({ id: 'other' })])).toBe(false);
    expect(canStartReset(4, true, accepted)).toBe(true);
    expect(mergeResetHabitsAndCommitments([], [], [], accepted).commitments[0].id).toBe('reset-commitment-core');
  });

  it('opens the kickoff for a new onboarding reset without disturbing an active reset', () => {
    expect(shouldOpenOnboardingKickoff(true, false)).toBe(true);
    expect(shouldOpenOnboardingKickoff(true, undefined)).toBe(true);
    expect(shouldOpenOnboardingKickoff(true, true)).toBe(false);
    expect(shouldOpenOnboardingKickoff(false, false)).toBe(false);
  });

  it('keeps the shared minimum required and personal modules optional in every language', () => {
    const sharedMinimumIds = [
      'reset-habit-stillness',
      'reset-habit-reflection',
      'reset-habit-abstinence',
      'reset-habit-morningpages',
    ];
    const optionalModuleIds = ['reset-habit-coldwater', 'reset-habit-digitalsunset'];

    for (const language of ['de', 'en', 'lv'] as const) {
      const minimumIds = getResetHabitsForLevel(1, language).map((item) => item.id);
      const expandedIds = getResetHabitsForLevel(2, language).map((item) => item.id);

      expect(minimumIds).toEqual(expect.arrayContaining(sharedMinimumIds));
      expect(minimumIds).not.toEqual(expect.arrayContaining(optionalModuleIds));
      expect(expandedIds).toEqual(expect.arrayContaining([...sharedMinimumIds, ...optionalModuleIds]));
    }
  });

  it('adds missing reset routines without replacing an existing habit or its history', () => {
    const existing = habit({
      id: 'my-walk',
      title: 'Abendspaziergang',
      completedDates: ['2026-02-01', '2026-02-02'],
      smallVersion: 'Einmal um den Block',
    });
    const templates = getResetHabitsForLevel(1, 'de');

    const { habits } = mergeResetHabitsAndCommitments([existing], [], templates, []);

    expect(habits.find((item) => item.id === 'my-walk')).toEqual(existing);
    expect(habits.filter((item) => item.id === 'my-walk')).toHaveLength(1);
    for (const template of templates) {
      expect(habits.some((item) => item.id === template.id)).toBe(true);
    }
  });

  it('keeps a reset habit the user already customized instead of overwriting it with the template', () => {
    const templates = getResetHabitsForLevel(2, 'de');
    const template = templates[0];
    const customized = {
      ...template,
      title: 'Meine Stille',
      completedDates: ['2026-03-01'],
      smallVersion: 'Drei Atemzüge',
    };

    const { habits } = mergeResetHabitsAndCommitments([customized], [], templates, []);

    expect(habits.filter((item) => item.id === customized.id)).toHaveLength(1);
    expect(habits.find((item) => item.id === customized.id)).toEqual(customized);
    expect(habits).toHaveLength(templates.length);
  });

  it('preserves habits outside the chosen level and does not duplicate a second kickoff', () => {
    const level1 = getResetHabitsForLevel(1, 'de');
    const sunset = habit({
      id: 'reset-habit-digitalsunset',
      title: 'Mein Digital Sunset',
      completedDates: ['2026-04-01'],
    });
    expect(level1.some((item) => item.id === sunset.id)).toBe(false);

    const first = mergeResetHabitsAndCommitments(
      [sunset],
      [],
      level1,
      getResetCommitments('de')
    );
    const second = mergeResetHabitsAndCommitments(
      first.habits,
      first.commitments,
      level1,
      getResetCommitments('de')
    );

    expect(first.habits.find((item) => item.id === sunset.id)).toEqual(sunset);
    expect(second.habits.map((item) => item.id).sort()).toEqual(
      first.habits.map((item) => item.id).sort()
    );
    expect(second.commitments).toHaveLength(first.commitments.length);
    expect(second.commitments[0]).toEqual(first.commitments[0]);
  });

  it('keeps an existing commitment and its logs when the reset commitment is added', () => {
    const mine = commitment({
      id: 'weekly-letter',
      title: 'Wochenbrief',
      logs: {
        '2026-01-05': { date: '2026-01-05', completed: true, notes: 'geschrieben' },
      },
    });
    const resetCommitments = getResetCommitments('en');
    const customizedReset = {
      ...resetCommitments[0],
      title: 'My own reset promise',
      logs: {
        '2026-01-06': { date: '2026-01-06', completed: true, notes: 'showed up' },
      },
    };

    const added = mergeResetHabitsAndCommitments([], [mine], [], resetCommitments);
    const kept = mergeResetHabitsAndCommitments([], [customizedReset], [], resetCommitments);

    expect(added.commitments.map((item) => item.id)).toEqual([
      resetCommitments[0].id,
      mine.id,
    ]);
    expect(added.commitments.find((item) => item.id === mine.id)).toEqual(mine);
    expect(kept.commitments).toEqual([customizedReset]);
  });

  it('maps legacy mandatory habit titles without replacing saved habits or their history', () => {
    const legacy = habit({
      id: 'reset-habit-stillness',
      title: 'Morgenstille & Meditation (15 Min)',
      completedDates: ['2026-03-01'],
    });
    const selected = getSelectedResetChallengeIds();
    const challengeHabits = getResetChallengeHabits(selected, [], 'de');
    const { habits } = mergeResetHabitsAndCommitments([legacy], [], challengeHabits, []);

    expect(resolveResetChallengeId(legacy)).toBe('morning-routine');
    expect(habits.find((item) => item.id === legacy.id)).toEqual(legacy);
    expect(habits.find((item) => item.id === legacy.id)?.completedDates).toEqual(['2026-03-01']);
    expect(challengeHabits.map((item) => item.id)).toEqual([
      'reset-habit-stillness',
      'reset-habit-reflection',
      'reset-habit-abstinence',
    ]);
  });

  it('keeps optional challenges off until selected and includes custom points', () => {
    const custom = { id: 'reset-custom-own', title: 'Eigener Punkt', stat: 'discipline' as const };
    const selected = getSelectedResetChallengeIds(['cold-shower']);
    const habits = getResetChallengeHabits(selected, [custom], 'de');

    expect(selected).not.toContain('reading');
    expect(habits.map((item) => item.id)).toContain('reset-challenge-cold-shower');
    expect(habits.map((item) => item.id)).not.toContain('reset-challenge-reading');
    expect(habits.map((item) => item.id)).toContain(custom.id);
  });

  it('does not duplicate a habit when an existing habit already has the same title', () => {
    const existing = habit({ id: 'custom-cold', title: 'Kalt duschen', completedDates: ['2026-12-06'] });
    const challengeHabits = getResetChallengeHabits(['cold-shower'], [], 'de');
    const { habits } = mergeResetHabitsAndCommitments([existing], [], challengeHabits, []);

    expect(habits.filter((item) => item.title.toLowerCase() === 'kalt duschen')).toHaveLength(1);
    expect(habits.find((item) => item.id === 'custom-cold')).toEqual(existing);
  });
});
