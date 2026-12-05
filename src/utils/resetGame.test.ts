import { describe, expect, it, vi } from 'vitest';
import {
  getResetGameProgress,
  getResetGameSummary,
  getResetLevel,
  getResetStreakStatus,
  getResetStreak,
  RESET_LEVEL_THRESHOLDS,
  toggleResetMission,
} from './resetGame';

describe('reset game progression', () => {
  it('awards mission XP to the intended stats and keeps required missions highest', () => {
    let progress = getResetGameProgress();
    progress = toggleResetMission(progress, 'morning-routine', '2026-04-01');
    progress = toggleResetMission(progress, 'evening-checkin', '2026-04-01');
    progress = toggleResetMission(progress, 'clean-shield', '2026-04-01');
    progress = toggleResetMission(progress, 'cold-shower', '2026-04-01');

    expect(progress.xp).toEqual({ body: 10, mind: 12, discipline: 54, connection: 12 });
    expect(getResetGameSummary(progress).totalXp).toBe(88);
    expect(progress.xp.discipline).toBeGreaterThan(progress.xp.body);
  });

  it('uses fixed, display-only level thresholds', () => {
    expect(RESET_LEVEL_THRESHOLDS.map(({ minXp }) => minXp)).toEqual([0, 100, 300, 600]);
    expect(getResetLevel(99).title).toBe('Seedling');
    expect(getResetLevel(100).title).toBe('Wurzel');
    expect(getResetLevel(300).title).toBe('Stamm');
    expect(getResetLevel(600).title).toBe('Krone');
  });

  it('does not remove XP when a mission is unchecked or checked again', () => {
    const checked = toggleResetMission(undefined, 'morning-routine', '2026-04-01');
    const unchecked = toggleResetMission(checked, 'morning-routine', '2026-04-01');
    const checkedAgain = toggleResetMission(unchecked, 'morning-routine', '2026-04-01');

    expect(checkedAgain.xp).toEqual(checked.xp);
    expect(checkedAgain.awardedMissions).toEqual(['2026-04-01:morning-routine']);
  });

  it('does not change XP or level when a day is missed', () => {
    let progress = getResetGameProgress();
    for (const date of ['2026-04-01', '2026-04-02', '2026-04-03', '2026-04-04']) {
      progress = toggleResetMission(progress, 'morning-routine', date);
    }
    const before = getResetGameSummary(progress);
    const afterMissedDay = getResetGameSummary(getResetGameProgress(progress));

    expect(getResetStreak([1, 2], 5, '2026-03-30')).toBe(0);
    expect(afterMissedDay.xp).toEqual(before.xp);
    expect(afterMissedDay.level).toEqual(before.level);
  });
});

describe('weekly reset protection', () => {
  const monday = '2026-03-30';

  it('bridges the first missed day without counting it, including when today is completed', () => {
    expect(getResetStreakStatus([1, 2], 4, monday, '2026-04-02')).toEqual({
      streak: 2, protectionUsed: true,
    });
    expect(getResetStreak([1, 2, 4], 4, monday)).toBe(3);
    expect(getResetStreak([1, 2], 3, monday)).toBe(2);
  });

  it('resets on the second missed day of a week and allows a new streak afterward', () => {
    expect(getResetStreak([1, 2], 5, monday)).toBe(0);
    expect(getResetStreak([1, 2, 5, 6], 6, monday)).toBe(2);
  });

  it('counts Sunday in the old week and Monday in the new week', () => {
    expect(getResetStreakStatus([1, 2, 3, 4, 5, 6], 8, monday, '2026-04-05'))
      .toEqual({ streak: 6, protectionUsed: true });
    expect(getResetStreakStatus([1, 2, 3, 4, 5, 6], 9, monday, '2026-04-06'))
      .toEqual({ streak: 6, protectionUsed: true });
    expect(getResetStreakStatus([1, 2, 3, 4, 5, 6], 8, monday, '2026-04-06'))
      .toEqual({ streak: 6, protectionUsed: false });
  });

  it('does not carry an unused protection day into the next week', () => {
    expect(getResetStreakStatus([1, 2, 3, 4, 5, 6, 7], 10, monday, '2026-04-08'))
      .toEqual({ streak: 0, protectionUsed: true });
  });

  it('uses the local date near midnight and when startDate is missing', () => {
    vi.stubEnv('TZ', 'America/Los_Angeles');
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-04-06T06:30:00Z'));
      expect(getResetStreakStatus([1, 2, 3, 4, 5, 6], 8, monday))
        .toEqual({ streak: 6, protectionUsed: true });
      expect(getResetStreakStatus([2], 2))
        .toEqual({ streak: 1, protectionUsed: true });
      vi.setSystemTime(new Date('2026-04-06T07:30:00Z'));
      expect(getResetStreakStatus([1, 2, 3, 4, 5, 6], 8, monday))
        .toEqual({ streak: 6, protectionUsed: false });
    } finally {
      vi.useRealTimers();
      vi.unstubAllEnvs();
    }
  });
});
