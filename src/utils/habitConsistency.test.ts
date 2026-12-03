import { describe, expect, it } from 'vitest';
import { habit } from '../test/fixtures';
import { getHabitConsistency, isHabitDueOnDate } from './habitConsistency';

describe('habitConsistency (#13 Never miss twice & frequency-aware streaks)', () => {
  it('evaluates due days accurately for daily, weekdays, and weekends', () => {
    const dailyHabit = habit({ id: 'd', frequency: 'daily' });
    const weekdayHabit = habit({ id: 'w', frequency: 'weekdays' });
    const weekendHabit = habit({ id: 'we', frequency: 'weekends' });

    // 2026-05-08 = Freitag, 2026-05-09 = Samstag, 2026-05-10 = Sonntag, 2026-05-11 = Montag
    expect(isHabitDueOnDate(dailyHabit, '2026-05-08')).toBe(true);
    expect(isHabitDueOnDate(dailyHabit, '2026-05-09')).toBe(true);

    expect(isHabitDueOnDate(weekdayHabit, '2026-05-08')).toBe(true);
    expect(isHabitDueOnDate(weekdayHabit, '2026-05-09')).toBe(false);
    expect(isHabitDueOnDate(weekdayHabit, '2026-05-10')).toBe(false);
    expect(isHabitDueOnDate(weekdayHabit, '2026-05-11')).toBe(true);

    expect(isHabitDueOnDate(weekendHabit, '2026-05-08')).toBe(false);
    expect(isHabitDueOnDate(weekendHabit, '2026-05-09')).toBe(true);
    expect(isHabitDueOnDate(weekendHabit, '2026-05-10')).toBe(true);
  });

  it('computes active streak when today or the last due day is completed', () => {
    const h = habit({
      id: 'daily-streak',
      frequency: 'daily',
      completedDates: ['2026-05-08', '2026-05-09'],
    });

    // Am 2026-05-10 noch offen, aber gestern (05-09) und vorgestern (05-08) erledigt
    const beforeTodayDone = getHabitConsistency(h, '2026-05-10');
    expect(beforeTodayDone).toEqual({
      currentStreak: 2,
      missedLastDueDay: false,
      lastDueDate: '2026-05-09',
    });

    // Am 2026-05-10 erledigt -> Serie wächst auf 3
    const afterTodayDone = getHabitConsistency(
      { ...h, completedDates: [...h.completedDates, '2026-05-10'] },
      '2026-05-10'
    );
    expect(afterTodayDone).toEqual({
      currentStreak: 3,
      missedLastDueDay: false,
      lastDueDate: '2026-05-09',
    });
  });

  it('triggers missedLastDueDay ONLY after exactly one missed due day (#13 Never miss twice)', () => {
    // Vorgestern (05-08) erledigt, gestern (05-09) ausgelassen, heute (05-10) noch offen
    const missedOne = habit({
      id: 'missed-one',
      frequency: 'daily',
      completedDates: ['2026-05-07', '2026-05-08'],
    });

    expect(getHabitConsistency(missedOne, '2026-05-10')).toEqual({
      currentStreak: 0,
      missedLastDueDay: true,
      lastDueDate: '2026-05-09',
    });

    // Sobald heute erledigt wird (auch als Mini-Version), verschwindet der Hinweis und Serie startet bei 1
    const recoveredWithMini = habit({
      ...missedOne,
      miniCompletedDates: ['2026-05-10'],
    });
    expect(getHabitConsistency(recoveredWithMini, '2026-05-10')).toEqual({
      currentStreak: 1,
      missedLastDueDay: false,
      lastDueDate: '2026-05-09',
    });
  });

  it('does not nag on brand-new habits or after longer breaks (2+ missed due days)', () => {
    const brandNew = habit({
      id: 'new',
      frequency: 'daily',
      completedDates: [],
    });
    expect(getHabitConsistency(brandNew, '2026-05-10').missedLastDueDay).toBe(false);

    // 2 Tage hintereinander ausgelassen (05-08 und 05-09 fehlen, letzter Erfolg war 05-07)
    const longerBreak = habit({
      id: 'break',
      frequency: 'daily',
      completedDates: ['2026-05-07'],
    });
    expect(getHabitConsistency(longerBreak, '2026-05-10')).toEqual({
      currentStreak: 0,
      missedLastDueDay: false,
      lastDueDate: '2026-05-09',
    });
  });

  it('respects weekday frequency across weekends without false-positive missed days', () => {
    // 2026-05-07 = Do, 2026-05-08 = Fr, 2026-05-09 = Sa, 2026-05-10 = So, 2026-05-11 = Mo
    const weekdayCompletedFri = habit({
      id: 'wk-ok',
      frequency: 'weekdays',
      completedDates: ['2026-05-07', '2026-05-08'],
    });

    // Am Montagmorgen (2026-05-11) ist der letzte fällige Tag Freitag (2026-05-08)
    expect(getHabitConsistency(weekdayCompletedFri, '2026-05-11')).toEqual({
      currentStreak: 2,
      missedLastDueDay: false,
      lastDueDate: '2026-05-08',
    });

    // Wenn Donnerstag (05-07) erledigt war, aber Freitag (05-08) ausgelassen wurde -> Montag zeigt sanfte Einladung
    const weekdayMissedFri = habit({
      id: 'wk-missed-fri',
      frequency: 'weekdays',
      completedDates: ['2026-05-07'],
    });
    expect(getHabitConsistency(weekdayMissedFri, '2026-05-11')).toEqual({
      currentStreak: 0,
      missedLastDueDay: true,
      lastDueDate: '2026-05-08',
    });
  });
});
