import { Habit, HabitTimeSlot } from '../types';
import { parseLocalDate } from './date';

/** 1 = Montag … 7 = Sonntag. */
export const WEEKDAY_NUMBERS = [1, 2, 3, 4, 5, 6, 7] as const;

const SLOT_MINUTES: Record<HabitTimeSlot, number> = {
  morning: 7 * 60,
  day: 12 * 60,
  evening: 21 * 60,
};

/**
 * Sortierzeiten der Reset-Basis, wenn keine Uhrzeit und kein Slot gespeichert sind.
 * Der gespeicherte Stand wird dafür nicht überschrieben.
 */
const RESET_SORT_MINUTES: Record<string, number> = {
  'reset-habit-stillness': 7 * 60,
  'reset-habit-morningpages': 7 * 60 + 20,
  'reset-habit-abstinence': 12 * 60,
  'reset-habit-reflection': 21 * 60,
};

export function isoWeekday(dateStr: string): number {
  const jsDay = parseLocalDate(dateStr).getDay();
  return jsDay === 0 ? 7 : jsDay;
}

export function sanitizeCustomDays(days: unknown): number[] | undefined {
  if (!Array.isArray(days)) return undefined;
  const unique = [...new Set(
    days.filter((day): day is number => Number.isInteger(day) && day >= 1 && day <= 7)
  )].sort((a, b) => a - b);
  return unique.length > 0 ? unique : undefined;
}

export function sanitizeTimeSlot(slot: unknown): HabitTimeSlot | undefined {
  if (slot === 'morning' || slot === 'day' || slot === 'evening') return slot;
  return undefined;
}

export function parsePlannedMinutes(plannedTime?: string): number | null {
  if (!plannedTime) return null;
  const match = /^(\d{1,2}):(\d{2})$/.exec(plannedTime.trim());
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

/**
 * Gemeinsame Sortierzeit: Uhrzeit, sonst Slot, sonst Reset-Standard, sonst Mittag.
 */
export function habitSortMinutes(habit: Habit): number {
  const planned = parsePlannedMinutes(habit.plannedTime);
  if (planned != null) return planned;
  const slot = sanitizeTimeSlot(habit.timeSlot);
  if (slot) return SLOT_MINUTES[slot];
  if (RESET_SORT_MINUTES[habit.id] != null) return RESET_SORT_MINUTES[habit.id];
  return SLOT_MINUTES.day;
}

/** Chronologisch, bei gleicher Zeit in der bisherigen Reihenfolge. Stacking ändert die Uhrzeit nicht. */
export function sortHabitsByTime(habits: Habit[]): Habit[] {
  return habits
    .map((habit, index) => ({ habit, index, minutes: habitSortMinutes(habit) }))
    .sort((a, b) => a.minutes - b.minutes || a.index - b.index)
    .map((entry) => entry.habit);
}

const WEEKDAY_LABELS: Record<'de' | 'en' | 'lv', string[]> = {
  de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  lv: ['P', 'O', 'T', 'C', 'Pk', 'S', 'Sv'],
};

export function formatHabitSchedule(
  habit: Pick<Habit, 'frequency' | 'customDays'>,
  language: 'de' | 'en' | 'lv' = 'de'
): string {
  const labels = WEEKDAY_LABELS[language];
  if (habit.frequency === 'weekdays') {
    return language === 'en' ? 'Mon–Fri' : language === 'lv' ? 'P–Pk' : 'Mo–Fr';
  }
  if (habit.frequency === 'weekends') {
    return language === 'en' ? 'Weekends' : language === 'lv' ? 'Brīvdienas' : 'Wochenende';
  }
  if (habit.frequency === 'custom') {
    const days = sanitizeCustomDays(habit.customDays) || [];
    if (days.length === 0) {
      return language === 'en' ? 'Weekly' : language === 'lv' ? 'Reizi nedēļā' : 'Wöchentlich';
    }
    const names = days.map((day) => labels[day - 1]).join(', ');
    if (days.length === 1) {
      return language === 'en' ? `Weekly · ${names}` : language === 'lv' ? `Reizi nedēļā · ${names}` : `Wöchentlich · ${names}`;
    }
    return names;
  }
  return language === 'en' ? 'Daily' : language === 'lv' ? 'Katru dienu' : 'Täglich';
}
