import { describe, expect, it } from 'vitest';
import { habit } from '../test/fixtures';
import { getHabitCalendarDays } from './habitCalendar';

describe('habitCalendar', () => {
  it('starts on today and defaults to seven dates', () => {
    const days = getHabitCalendarDays(habit({ id: 'calendar' }), '2026-05-11');

    expect(days).toHaveLength(7);
    expect(days[0]).toEqual({
      date: '2026-05-11',
      status: 'missed',
      isToday: true,
      isWeekend: false,
    });
    expect(days[6]).toMatchObject({
      date: '2026-05-17',
      status: 'future',
      isToday: false,
    });
  });

  it('marks completed, missed, weekend, and future days distinctly', () => {
    const completed = getHabitCalendarDays(
      habit({ id: 'completed', completedDates: ['2026-05-11'] }),
      '2026-05-11'
    );
    const missed = getHabitCalendarDays(habit({ id: 'missed' }), '2026-05-11');
    const weekend = getHabitCalendarDays(habit({ id: 'weekend' }), '2026-05-09');

    expect(completed[0].status).toBe('completed');
    expect(missed[0].status).toBe('missed');
    expect(weekend[0]).toMatchObject({ status: 'weekend', isWeekend: true });
    expect(weekend[1]).toMatchObject({ status: 'future', isWeekend: true });
  });

  it('uses the reset model to identify the first protected missed day of a week', () => {
    const resetSettings = {
      enabled: true,
      currentDay: 4,
      startDate: '2026-05-04',
      level: 1 as const,
      completedDays: [1],
    };
    const days = getHabitCalendarDays(
      habit({ id: 'protected' }),
      '2026-05-05',
      2,
      resetSettings
    );

    expect(days.map(({ date, status }) => ({ date, status }))).toEqual([
      { date: '2026-05-05', status: 'protected' },
      { date: '2026-05-06', status: 'future' },
    ]);
    expect(
      getHabitCalendarDays(habit({ id: 'missed-after-protection' }), '2026-05-06', 1, resetSettings)[0]
        .status
    ).toBe('missed');
  });

  it('supports a custom window size', () => {
    expect(
      getHabitCalendarDays(habit({ id: 'custom-window' }), '2026-05-11', 3).map(
        (day) => day.date
      )
    ).toEqual(['2026-05-11', '2026-05-12', '2026-05-13']);
  });
});
