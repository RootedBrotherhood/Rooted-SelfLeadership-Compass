import { describe, expect, it } from 'vitest';
import { SportLog } from '../types';
import { toggleResetMission } from './resetGame';
import { addSportLog, deleteSportLog } from './sportLog';

const entry = (id: string, date = '2026-12-05'): SportLog => ({
  id,
  date,
  type: 'walking',
  durationMinutes: 20,
});

describe('sport log XP', () => {
  it('awards at most five body XP per calendar date', () => {
    const first = addSportLog([], entry('first'));
    const second = addSportLog(first.sportLogs, entry('second'), first.gameProgress);

    expect(first.gameProgress.xp.body).toBe(5);
    expect(second.gameProgress.xp.body).toBe(5);
    expect(second.gameProgress.xp.mind).toBe(0);
    expect(second.gameProgress.xp.discipline).toBe(0);
    expect(second.gameProgress.xp.connection).toBe(0);
  });

  it('does not award duplicate XP when a sport log documents an awarded body mission', () => {
    const progress = {
      xp: { body: 10, mind: 0, discipline: 0, connection: 0 },
      awardedMissions: ['2026-12-05:yoga'],
      completedMissionsByDate: { '2026-12-05': ['yoga'] },
    };

    const result = addSportLog([], { ...entry('yoga'), resetMissionId: 'yoga' }, progress);

    expect(result.gameProgress.xp.body).toBe(10);
    expect(result.gameProgress.sportXpAwardedDates).toBeUndefined();
  });

  it('keeps the sport XP date marker when a Reset mission is awarded', () => {
    const first = addSportLog([], entry('first'));
    const afterMission = toggleResetMission(first.gameProgress, 'morning-routine', '2026-12-05');
    const second = addSportLog(first.sportLogs, entry('second'), afterMission);

    expect(second.gameProgress.xp.body).toBe(5);
    expect(second.gameProgress.sportXpAwardedDates).toEqual(['2026-12-05']);
  });

  it('keeps already-awarded XP after deleting a sport log', () => {
    const saved = addSportLog([], entry('first'));
    const remaining = deleteSportLog(saved.sportLogs, 'first');

    expect(remaining).toEqual([]);
    expect(saved.gameProgress.xp.body).toBe(5);
  });
});
