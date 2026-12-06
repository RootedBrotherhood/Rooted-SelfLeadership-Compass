import { describe, expect, it } from 'vitest';
import type { ResetSettings } from '../types';
import { isWorkoutRequired, updateMorningCheckIn } from './morningCheckIn';

const reset: ResetSettings = { enabled: true, currentDay: 1, startDate: '2026-12-07', level: 1, completedDays: [] };

describe('morning check-in', () => {
  it('requires the workout on active weekdays in both weeks only', () => {
    for (const date of ['2026-12-07', '2026-12-08', '2026-12-09', '2026-12-10', '2026-12-11', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17', '2026-12-18']) {
      expect(isWorkoutRequired(date, reset)).toBe(true);
    }
    for (const date of ['2026-12-12', '2026-12-13', '2026-12-19', '2026-12-20', '2026-12-04']) {
      expect(isWorkoutRequired(date, reset)).toBe(false);
    }
    expect(isWorkoutRequired('2026-12-07', { ...reset, enabled: false })).toBe(false);
    expect(isWorkoutRequired('2026-12-07', { ...reset, currentDay: 0 })).toBe(false);
    expect(isWorkoutRequired('2026-12-07')).toBe(false);
  });

  it('preserves legacy answers and existing optional fields when marking a task', () => {
    const old = { date: '2026-12-07', presentAndNeeded: 'A', keyStep: 'B', gratitude: 'C', feeling: 'D', aiAdvice: 'E', updatedAt: '2026-12-07' };
    expect(updateMorningCheckIn(old.date, old, { workoutDone: true })).toMatchObject({ ...old, workoutDone: true, updatedAt: expect.any(String) });
  });

  it('updates the present-and-needed answer without losing other check-in fields', () => {
    const old = { date: '2026-12-07', presentAndNeeded: 'A', keyStep: 'B', feeling: 'C', workoutDone: true, updatedAt: '' };
    expect(updateMorningCheckIn(old.date, old, { presentAndNeeded: 'Neue Antwort' })).toMatchObject({
      ...old, presentAndNeeded: 'Neue Antwort', updatedAt: expect.any(String),
    });
  });
});
