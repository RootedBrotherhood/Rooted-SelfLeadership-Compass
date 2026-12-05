import { describe, expect, it } from 'vitest';
import { ResetGameProgress } from '../types';
import { habit } from '../test/fixtures';
import {
  awardHabitGameXp,
  getHabitGameStat,
  isHabitFullyCompletedOnDate,
  toggleHabitFullOnDate,
  toggleHabitStepToFull,
} from './habitGameXp';
import { toggleHabitMiniOnDate } from './habitSteps';

describe('getHabitGameStat', () => {
  it.each([
    ['wellbeing', 'body'],
    ['grounding', 'body'],
    ['personal', 'mind'],
    ['clarity', 'mind'],
    ['work', 'discipline'],
    ['business', 'discipline'],
    ['abstinence', 'discipline'],
    ['connection', 'connection'],
    [undefined, 'discipline'],
    ['unknown', 'discipline'],
  ] as const)('maps %s to %s', (routineType, stat) => {
    expect(getHabitGameStat(routineType)).toBe(stat);
  });
});

describe('awardHabitGameXp', () => {
  it('tops mini XP up through the full-completion toggle without unchecking first', () => {
    const date = '2026-12-05';
    const routine = habit({ id: 'walk', routineType: 'wellbeing' });
    const miniRoutine = toggleHabitMiniOnDate(routine, date);
    const miniAward = awardHabitGameXp(
      undefined,
      undefined,
      routine.id,
      routine.routineType,
      date,
      'mini'
    );
    const fullRoutine = toggleHabitFullOnDate(miniRoutine, date);
    const fullAward = awardHabitGameXp(
      miniAward.gameProgress,
      miniAward.awardedHabitXp,
      routine.id,
      routine.routineType,
      date,
      'full'
    );

    expect(isHabitFullyCompletedOnDate(fullRoutine, date)).toBe(true);
    expect(fullRoutine.miniCompletedDates).not.toContain(date);
    expect(fullAward.gameProgress.xp.body).toBe(5);
    expect(fullAward.awardedHabitXp[`${date}:${routine.id}`]).toBe(5);
  });

  it('tops mini XP up when the last routine step completes', () => {
    const date = '2026-12-05';
    const routine = habit({
      id: 'walk',
      routineType: 'wellbeing',
      steps: [
        { id: 'first', title: 'First step', order: 0 },
        { id: 'last', title: 'Last step', order: 1 },
      ],
    });
    const miniRoutine = toggleHabitMiniOnDate(routine, date);
    const miniAward = awardHabitGameXp(
      undefined,
      undefined,
      routine.id,
      routine.routineType,
      date,
      'mini'
    );
    const firstStep = toggleHabitStepToFull(miniRoutine, date, 'first');
    const fullRoutine = toggleHabitStepToFull(firstStep, date, 'last');
    const fullAward = awardHabitGameXp(
      miniAward.gameProgress,
      miniAward.awardedHabitXp,
      routine.id,
      routine.routineType,
      date,
      'full'
    );

    expect(isHabitFullyCompletedOnDate(fullRoutine, date)).toBe(true);
    expect(fullAward.gameProgress.xp.body).toBe(5);
    expect(fullAward.awardedHabitXp[`${date}:${routine.id}`]).toBe(5);
  });

  it('awards five XP for full completion and two for the mini version', () => {
    const full = awardHabitGameXp(undefined, undefined, 'walk', 'wellbeing', '2026-12-05', 'full');
    const mini = awardHabitGameXp(undefined, undefined, 'walk', 'wellbeing', '2026-12-05', 'mini');

    expect(full.gameProgress.xp.body).toBe(5);
    expect(mini.gameProgress.xp.body).toBe(2);
  });

  it('tops a mini award up to five XP when later completed in full', () => {
    const mini = awardHabitGameXp(undefined, undefined, 'walk', 'wellbeing', '2026-12-05', 'mini');
    const full = awardHabitGameXp(
      mini.gameProgress,
      mini.awardedHabitXp,
      'walk',
      'wellbeing',
      '2026-12-05',
      'full'
    );

    expect(full.gameProgress.xp.body).toBe(5);
    expect(full.awardedHabitXp['2026-12-05:walk']).toBe(5);
  });

  it('caps routine awards at 25 XP for each date', () => {
    let result = awardHabitGameXp(undefined, undefined, 'one', 'wellbeing', '2026-12-05', 'full');
    for (const id of ['two', 'three', 'four', 'five', 'six']) {
      result = awardHabitGameXp(
        result.gameProgress,
        result.awardedHabitXp,
        id,
        'wellbeing',
        '2026-12-05',
        'full'
      );
    }

    expect(result.gameProgress.xp.body).toBe(25);
    expect(Object.values(result.awardedHabitXp).reduce((sum, amount) => sum + amount, 0)).toBe(25);
  });

  it('does not award routine XP for standard or custom reset missions', () => {
    const standard = awardHabitGameXp(
      undefined,
      undefined,
      'reset-habit-stillness',
      'wellbeing',
      '2026-12-05',
      'full'
    );
    const custom = awardHabitGameXp(
      undefined,
      undefined,
      'custom-reset',
      'wellbeing',
      '2026-12-05',
      'full',
      [{ id: 'custom-reset', title: 'Challenge', stat: 'body' }]
    );

    expect(Object.values(standard.gameProgress.xp).reduce((sum, amount) => sum + amount, 0)).toBe(0);
    expect(Object.values(custom.gameProgress.xp).reduce((sum, amount) => sum + amount, 0)).toBe(0);
  });

  it('never removes an earlier award when completion is repeated or withdrawn', () => {
    const awarded = awardHabitGameXp(undefined, undefined, 'walk', 'wellbeing', '2026-12-05', 'full');
    const repeated = awardHabitGameXp(
      awarded.gameProgress,
      awarded.awardedHabitXp,
      'walk',
      'wellbeing',
      '2026-12-05',
      'full'
    );

    expect(repeated.gameProgress.xp.body).toBe(5);
    expect(repeated.awardedHabitXp).toEqual(awarded.awardedHabitXp);
  });

  it('awards XP when no reset is active and preserves existing game progress', () => {
    const existingProgress: ResetGameProgress = {
      xp: { body: 1, mind: 2, discipline: 3, connection: 4 },
      awardedMissions: ['2026-12-04:mission'],
      completedMissionsByDate: { '2026-12-04': ['mission'] },
    };
    const result = awardHabitGameXp(
      existingProgress,
      undefined,
      'walk',
      'wellbeing',
      '2026-12-05',
      'full'
    );

    expect(result.gameProgress.xp).toEqual({ body: 6, mind: 2, discipline: 3, connection: 4 });
    expect(result.gameProgress.awardedMissions).toEqual(['2026-12-04:mission']);
  });
});
