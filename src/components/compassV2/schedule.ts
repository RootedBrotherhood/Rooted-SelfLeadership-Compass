import type { Extras } from './model';
import { shiftDateString } from '../../utils/date';

export interface Slot {
  starts: string;
  taken: number;
  mine: boolean;
}

export const seats = 8;
export const dailyTimes = ['08:00', '20:00'];
export const duration = 30 * 60000;
const clock = new Intl.DateTimeFormat('sv-SE', {
  timeZone: 'Europe/Berlin', year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});
export const berlin = (instant: Date) => clock.format(instant).replace(',', '').replace(' ', 'T');

// Compare Berlin wall-clock dates, including summer time. Skip gaps at the DST boundary.
export function instantAt(day: string, time: string) {
  const local = day + 'T' + time;
  const utc = Date.parse(local + ':00Z');
  if (!Number.isFinite(utc)) return '';
  for (const offset of [2, 1]) {
    const instant = new Date(utc - offset * 3600000);
    if (berlin(instant) === local) return instant.toISOString();
  }
  return '';
}

export function calendar(day: string, slots: Slot[], now: number, keepDailyRounds = false) {
  const byTime = new Map<string, Slot>();
  for (const time of dailyTimes) {
    const starts = instantAt(day, time);
    if (starts) byTime.set(starts, { starts, taken: 0, mine: false });
  }
  for (const entry of slots) {
    const date = new Date(entry.starts);
    if (berlin(date).slice(0, 10) === day) {
      const starts = date.toISOString();
      byTime.set(starts, { ...entry, starts });
    }
  }
  return [...byTime.values()].filter(s => Date.parse(s.starts) + duration > now ||
    (keepDailyRounds && dailyTimes.includes(berlin(new Date(s.starts)).slice(11))))
    .sort((a, b) => a.starts.localeCompare(b.starts));
}

export function conflicts(starts: string, existing: Slot[]) {
  return existing.some(entry => entry.mine && Math.abs(Date.parse(entry.starts) - Date.parse(starts)) < duration);
}

export function localBooking(old: Extras['meetings'], starts: string, reserve: boolean) {
  const booked = new Set(old?.booked);
  if (reserve) booked.add(starts);
  else booked.delete(starts);
  return { times: [...booked], booked: [...booked] };
}

export const weekFrom = (day: string) => Array.from({ length: 7 }, (_, i) => shiftDateString(day, i));
