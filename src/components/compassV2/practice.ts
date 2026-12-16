import type { Habit } from '../../types';
import { shiftDateString } from '../../utils/date';
import { guides, skills, branches } from './catalog';
import { related, type Extras } from './model';

export function practiced(habit: Habit) {
  return new Set([...habit.completedDates, ...(habit.miniCompletedDates || [])]);
}

export function summarize(habits: Habit[], date: string, period: 7 | 30) {
  const dates = Array.from({ length: period }, (_, i) => shiftDateString(date, i - period + 1));
  const rows = habits.map(habit => {
    const done = practiced(habit);
    const entries = dates.filter(day => done.has(day));
    return { habit, entries, mini: entries.filter(day => habit.miniCompletedDates?.includes(day)).length };
  });
  const counts = dates.map(day => rows.filter(row => row.entries.includes(day)).length);
  return { dates, rows, counts, total: counts.reduce((a, b) => a + b, 0), active: counts.filter(Boolean).length };
}

export function companionDays(habits: Habit[], extras: Extras, date: string, index: number) {
  const ids = skills.filter(s => s.guide === index).map(s => s.id);
  const days = new Set<string>();
  for (const h of habits) {
    if (ids.some(id => related(h, id))) practiced(h).forEach(d => { if (d <= date) days.add(d); });
  }
  for (const [d, visit] of Object.entries(extras.visits)) {
    if (d > date) continue;
    if (visit.logs.some(({ task, skillId }) => {
      if (task.kind === 'day' && !task.original && task.index >= 28) return true;
      if (task.kind === 'story') return branches[task.index].guide === index;
      if (task.kind === 'guide') return guides[task.index] === guides[index];
      return skillId && ids.includes(skillId);
    })) days.add(d);
  }
  return days.size;
}

export const phase = (n: number) => n >= 7 ? 3 : n >= 3 ? 2 : n >= 1 ? 1 : 0;

export function companionsFor(habits: Habit[], extras: Extras, date: string, characters = guides) {
  return characters.map((guide, index) => {
    const count = companionDays(habits, extras, date, index);
    const stage = phase(count);
    return { ...guide, count, stage, question: guide.questions[stage] };
  });
}
