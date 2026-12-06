import { getResetVideoByDay } from '../data/lernweltCatalog';
import { parseLocalDate } from './date';

export interface LiveResetVideo {
  day: number;
  title: string;
  url: string;
}

export interface ResetCourseModule {
  id: 'physiology' | 'psychology' | 'philosophy';
  days: readonly number[];
}

/** Public lesson titles for Modul 0. Addresses stay in rooted_videos. */
export const START_HERE_LESSONS = [
  'Welcome to the Reset',
  'The Three Levels',
  'The Reset Is a Monthly Practice',
  'How the Reset Works',
  'Commit to the Full Reset Standards',
  'Your Accountability Buddy',
  'Day 0 Preparation',
] as const;

/** Days 1–3, 4–7, 8–10. Brotherhood is a module without a day video. */
export const RESET_DAY_MODULES: readonly ResetCourseModule[] = [
  { id: 'physiology', days: [1, 2, 3] },
  { id: 'psychology', days: [4, 5, 6, 7] },
  { id: 'philosophy', days: [8, 9, 10] },
];

const DAY_MS = 24 * 60 * 60 * 1000;

export function moduleIdForDay(day: number): ResetCourseModule['id'] | null {
  return RESET_DAY_MODULES.find((module) => module.days.includes(day))?.id ?? null;
}

export function courseDayFromRequest(day: number | null | undefined): number | null {
  if (typeof day !== 'number' || !Number.isInteger(day) || day < 1 || day > 10) return null;
  return day;
}

/**
 * Day 1 is the chosen start date. A future date stays on day 0.
 * Past dates walk forward and stop at day 10.
 */
export function soloResetDay(startDate: string, today: string): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(startDate) || !/^\d{4}-\d{2}-\d{2}$/.test(today)) return null;
  const start = parseLocalDate(startDate).getTime();
  const now = parseLocalDate(today).getTime();
  if (Number.isNaN(start) || Number.isNaN(now)) return null;
  const diff = Math.round((now - start) / DAY_MS);
  if (diff < 0) return 0;
  return Math.min(10, diff + 1);
}

export function mapResetVideoRow(row: unknown): LiveResetVideo | null {
  if (!row || typeof row !== 'object') return null;
  const record = row as Record<string, unknown>;
  const day = typeof record.day === 'number' ? record.day : Number(record.day);
  const title = typeof record.title === 'string' ? record.title.trim() : '';
  const rawUrl = typeof record.url === 'string' ? record.url.trim() : '';
  if (!Number.isInteger(day) || day < 1 || day > 10 || !title || !rawUrl) return null;
  try {
    const url = new URL(rawUrl);
    if (url.protocol !== 'https:') return null;
    return { day, title, url: url.toString() };
  } catch {
    return null;
  }
}

export function videosByDay(rows: readonly unknown[]): Map<number, LiveResetVideo> {
  const map = new Map<number, LiveResetVideo>();
  for (const row of rows) {
    const video = mapResetVideoRow(row);
    if (video) map.set(video.day, video);
  }
  return map;
}

export function dayListTitle(title: string, day: number): string {
  return title.replace(new RegExp(`^Tag\\s*${day}\\s*:\\s*`, 'i'), '').trim() || title;
}

/** Existing reset-video text for one day. No new lesson prose. */
export function resetDayReading(day: number): { title: string; body: string } | null {
  const video = getResetVideoByDay(day);
  const body = video?.summary.trim() ?? '';
  if (!video || !body) return null;
  return { title: dayListTitle(video.title, day), body };
}
