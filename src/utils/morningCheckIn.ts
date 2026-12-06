import type { DailyCheckIn, ResetSettings } from '../types';
import { parseLocalDate } from './date';

export function isWorkoutRequired(date: string, reset?: ResetSettings): boolean {
  const weekday = parseLocalDate(date).getDay();
  return Boolean(reset?.enabled && reset.currentDay >= 1 && reset.currentDay <= 10 &&
    (!reset.startDate || date >= reset.startDate) && weekday >= 1 && weekday <= 5);
}

export function updateMorningCheckIn(date: string, previous: DailyCheckIn | undefined, changes: Partial<DailyCheckIn>): DailyCheckIn {
  return {
    date,
    presentAndNeeded: '',
    keyStep: '',
    ...previous,
    ...changes,
    updatedAt: new Date().toISOString(),
  };
}
