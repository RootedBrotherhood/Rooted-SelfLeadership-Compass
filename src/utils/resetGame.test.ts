import { describe, expect, it } from 'vitest';
import {
  getResetGameProgress,
  getResetGameSummary,
  getResetLevel,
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
    const progress = toggleResetMission(undefined, 'morning-routine', '2026-04-01');
    const before = getResetGameSummary(progress);
    const afterMissedDay = getResetGameSummary(getResetGameProgress(progress));

    expect(getResetStreak([1, 2], 4)).toBe(0);
    expect(afterMissedDay.xp).toEqual(before.xp);
    expect(afterMissedDay.level).toEqual(before.level);
  });
});
