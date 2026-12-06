import { Habit, ResetSettings } from '../types';
import { getLocalDateString, parseLocalDate, shiftDateString } from './date';
import { getResetStreakStatus } from './resetGame';
import { isHabitDueOnDate } from './habitConsistency';
import { isHabitDoneOnDate } from './habitSteps';

export type HabitCalendarStatus =
  | 'completed'
  | 'missed'
  | 'protected'
  | 'weekend'
  | 'future'
  | 'notDue';

export interface HabitCalendarDay {
  date: string;
  status: HabitCalendarStatus;
  isToday: boolean;
  isWeekend: boolean;
}

function getProtectedResetDates(
  resetSettings: ResetSettings | undefined,
  today: string
): Set<string> {
  const protectedDates = new Set<string>();
  if (!resetSettings?.enabled) return protectedDates;

  const completedDays = new Set(resetSettings.completedDays);
  const endDay = Math.min(10, Math.max(0, Math.floor(resetSettings.currentDay)));
  const startDate = resetSettings.startDate || today;

  for (let day = 1; day < endDay; day += 1) {
    if (completedDays.has(day)) continue;

    const date = shiftDateString(startDate, day - 1);
    const protectionUsedNow = getResetStreakStatus(
      resetSettings.completedDays,
      day + 1,
      startDate,
      date
    ).protectionUsed;
    const protectionUsedBefore = getResetStreakStatus(
      resetSettings.completedDays,
      day,
      startDate,
      date
    ).protectionUsed;

    if (protectionUsedNow && !protectionUsedBefore) {
      protectedDates.add(date);
    }
  }

  return protectedDates;
}

export function getHabitCalendarDays(
  habit: Habit,
  today = getLocalDateString(),
  windowSize = 7,
  resetSettings?: ResetSettings
): HabitCalendarDay[] {
  const count = Math.max(0, Math.floor(windowSize));
  const protectedDates = getProtectedResetDates(resetSettings, today);

  return Array.from({ length: count }, (_, index) => {
    const date = shiftDateString(today, index - (count - 1));
    const isToday = date === today;
    const isFuture = date > today;
    const isWeekend = [0, 6].includes(parseLocalDate(date).getDay());

    let status: HabitCalendarStatus;
    if (isFuture) {
      status = 'future';
    } else if (isHabitDoneOnDate(habit, date)) {
      status = 'completed';
    } else if (protectedDates.has(date)) {
      status = 'protected';
    } else if (isWeekend && habit.frequency !== 'custom') {
      status = 'weekend';
    } else if (isHabitDueOnDate(habit, date)) {
      status = 'missed';
    } else {
      status = 'notDue';
    }

    return { date, status, isToday, isWeekend };
  });
}
