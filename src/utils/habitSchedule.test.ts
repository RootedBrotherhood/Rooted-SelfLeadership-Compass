import { describe, expect, it } from 'vitest';
import { habit } from '../test/fixtures';
import { isHabitDueOnDate } from './habitConsistency';
import { habitSortMinutes, sortHabitsByTime } from './habitSchedule';

describe('habit schedule', () => {
  it('keeps daily, weekday and weekend routines due on the same days as before', () => {
    const daily = habit({ id: 'daily', frequency: 'daily' });
    const weekdays = habit({ id: 'weekdays', frequency: 'weekdays' });
    const weekends = habit({ id: 'weekends', frequency: 'weekends' });

    // 2026-05-08 Friday, 09 Saturday, 10 Sunday, 11 Monday
    expect(isHabitDueOnDate(daily, '2026-05-08')).toBe(true);
    expect(isHabitDueOnDate(weekdays, '2026-05-08')).toBe(true);
    expect(isHabitDueOnDate(weekdays, '2026-05-09')).toBe(false);
    expect(isHabitDueOnDate(weekends, '2026-05-09')).toBe(true);
    expect(isHabitDueOnDate(weekends, '2026-05-11')).toBe(false);
  });

  it('schedules one weekday as weekly and several weekdays as a custom rhythm', () => {
    const yoga = habit({ id: 'yoga', frequency: 'custom', customDays: [1, 3, 5] });
    const weekly = habit({ id: 'run', frequency: 'custom', customDays: [3] });

    expect(isHabitDueOnDate(yoga, '2026-05-11')).toBe(true); // Monday
    expect(isHabitDueOnDate(yoga, '2026-05-12')).toBe(false); // Tuesday
    expect(isHabitDueOnDate(yoga, '2026-05-13')).toBe(true); // Wednesday
    expect(isHabitDueOnDate(yoga, '2026-05-15')).toBe(true); // Friday
    expect(isHabitDueOnDate(weekly, '2026-05-13')).toBe(true);
    expect(isHabitDueOnDate(weekly, '2026-05-11')).toBe(false);
    expect(isHabitDueOnDate(habit({ id: 'empty', frequency: 'custom', customDays: [] }), '2026-05-11')).toBe(false);
  });

  it('sorts routines by planned time, then slot, then reset defaults, keeping ties stable', () => {
    const evening = habit({ id: 'reset-habit-reflection', title: 'Abend' });
    const pages = habit({ id: 'reset-habit-morningpages', title: 'Pages' });
    const stillness = habit({ id: 'reset-habit-stillness', title: 'Stille' });
    const shield = habit({ id: 'reset-habit-abstinence', title: 'Shield' });
    const yoga = habit({ id: 'yoga', title: 'Yoga', plannedTime: '18:30' });
    const noonA = habit({ id: 'a', title: 'A' });
    const noonB = habit({ id: 'b', title: 'B', timeSlot: 'day' });

    expect(sortHabitsByTime([evening, pages, shield, stillness, yoga]).map((item) => item.id)).toEqual([
      'reset-habit-stillness',
      'reset-habit-morningpages',
      'reset-habit-abstinence',
      'yoga',
      'reset-habit-reflection',
    ]);
    expect(habitSortMinutes(stillness)).toBe(7 * 60);
    expect(habitSortMinutes(pages)).toBe(7 * 60 + 20);
    expect(habitSortMinutes(yoga)).toBe(18 * 60 + 30);
    expect(habitSortMinutes(habit({ id: 'slot', timeSlot: 'evening' }))).toBe(21 * 60);
    expect(habitSortMinutes(habit({ id: 'clock-wins', plannedTime: '06:15', timeSlot: 'evening' }))).toBe(6 * 60 + 15);
    expect(sortHabitsByTime([noonB, noonA]).map((item) => item.id)).toEqual(['b', 'a']);
  });
});
