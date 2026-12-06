import { Habit } from '../types';
import { parseLocalDate, shiftDateString } from './date';
import { isoWeekday, sanitizeCustomDays } from './habitSchedule';
import { isHabitDoneOnDate } from './habitSteps';

export interface HabitConsistencyResult {
  currentStreak: number;
  missedLastDueDay: boolean;
  lastDueDate: string | null;
}

/**
 * Prüft, ob eine Gewohnheit an einem bestimmten Datum (`YYYY-MM-DD`) gemäß ihrer Frequenz fällig ist.
 */
export function isHabitDueOnDate(habit: Habit, dateStr: string): boolean {
  const dateObj = parseLocalDate(dateStr);
  const dayOfWeek = dateObj.getDay(); // 0 = Sonntag, 1..5 = Mo..Fr, 6 = Samstag

  switch (habit.frequency) {
    case 'weekdays':
      return dayOfWeek >= 1 && dayOfWeek <= 5;
    case 'weekends':
      return dayOfWeek === 0 || dayOfWeek === 6;
    case 'custom': {
      const days = sanitizeCustomDays(habit.customDays);
      if (!days) return false;
      return days.includes(isoWeekday(dateStr));
    }
    case 'daily':
    default:
      return true;
  }
}

/**
 * Findet das unmittelbar vor `fromDateStr` liegende fällige Datum einer Gewohnheit.
 */
function findPreviousDueDate(
  habit: Habit,
  fromDateStr: string,
  maxLookbackDays = 14
): string | null {
  for (let i = 1; i <= maxLookbackDays; i += 1) {
    const candidate = shiftDateString(fromDateStr, -i);
    if (isHabitDueOnDate(habit, candidate)) {
      return candidate;
    }
  }
  return null;
}

/**
 * Zählt aufeinanderfolgende erledigte fällige Tage rückwärts ab `startDueDateStr` (inklusive).
 */
function countConsecutiveCompletedDueDays(
  habit: Habit,
  startDueDateStr: string | null,
  maxDays = 3660
): number {
  if (!startDueDateStr || !isHabitDoneOnDate(habit, startDueDateStr)) {
    return 0;
  }

  let streak = 1;
  let cursor = startDueDateStr;

  for (let step = 0; step < maxDays; step += 1) {
    const prevDue = findPreviousDueDate(habit, cursor);
    if (!prevDue || !isHabitDoneOnDate(habit, prevDue)) {
      break;
    }
    streak += 1;
    cursor = prevDue;
  }

  return streak;
}

/**
 * Berechnet für Issue #13 ("Never miss twice") die aktuelle Serie (`currentStreak`),
 * das letzte fällige Datum vor `todayStr` (`lastDueDate`) und ob genau der letzte
 * fällige Tag ausgelassen wurde (`missedLastDueDay`).
 */
export function getHabitConsistency(
  habit: Habit,
  todayStr: string
): HabitConsistencyResult {
  const lastDueDate = findPreviousDueDate(habit, todayStr);
  const doneToday = isHabitDoneOnDate(habit, todayStr);

  if (doneToday) {
    const priorStreak = countConsecutiveCompletedDueDays(habit, lastDueDate);
    const todayCounts = isHabitDueOnDate(habit, todayStr) ? 1 : 1;
    return {
      currentStreak: todayCounts + priorStreak,
      missedLastDueDay: false,
      lastDueDate,
    };
  }

  if (lastDueDate && isHabitDoneOnDate(habit, lastDueDate)) {
    return {
      currentStreak: countConsecutiveCompletedDueDays(habit, lastDueDate),
      missedLastDueDay: false,
      lastDueDate,
    };
  }

  const hasAnyPriorCompletions =
    habit.completedDates.length > 0 ||
    Boolean(habit.miniCompletedDates && habit.miniCompletedDates.length > 0);

  if (!hasAnyPriorCompletions || !lastDueDate) {
    return {
      currentStreak: 0,
      missedLastDueDay: false,
      lastDueDate,
    };
  }

  const dueDayBeforeLast = findPreviousDueDate(habit, lastDueDate);
  const missedExactlyOneDueDay = Boolean(
    dueDayBeforeLast && isHabitDoneOnDate(habit, dueDayBeforeLast)
  );

  return {
    currentStreak: 0,
    missedLastDueDay: missedExactlyOneDueDay,
    lastDueDate,
  };
}
