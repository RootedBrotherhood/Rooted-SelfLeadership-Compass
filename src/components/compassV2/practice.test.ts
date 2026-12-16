import { expect, it } from 'vitest';
import { habit } from '../../test/fixtures';
import { days, defaultFigure, skills } from './catalog';
import { weekOf, visitFor, type Extras } from './model';
import { companionDays, companionsFor, phase, summarize } from './practice';
import { berlin, calendar, conflicts, instantAt } from './schedule';

const extras: Extras = { visits: {}, notes: [], bookmarks: [], gifts: [0], figure: defaultFigure };

it('counts mini and full once per routine per day, excluding future dates', () => {
  const tea = habit({
    id: 'tea', linkedSkillId: 'skill-grounding',
    miniCompletedDates: ['2026-03-20', '2026-03-30', '2026-03-31'],
    completedDates: ['2026-03-31', '2026-04-01'],
  });
  const habits = [tea, { ...tea, id: 'walk' }];
  const summary = summarize(habits, '2026-03-31', 7);
  expect(summary.counts).toEqual([0, 0, 0, 0, 0, 2, 2]);
  expect(summary.active).toBe(2);
  expect(summarize(habits, '2026-03-31', 30).total).toBe(6);
  expect(companionDays(habits, extras, '2026-03-31', 0)).toBe(3);
  expect(companionDays(habits, extras, '2026-03-31', 2)).toBe(0);
  expect([0, 1, 2, 3, 6, 7, 42].map(phase)).toEqual([0, 1, 1, 2, 2, 3, 3]);
});

it('continues past day thirty, leaving earlier logs available', () => {
  const journey = { ...extras, start: '2026-03-01' };
  expect(visitFor(journey, '2026-03-30')).toMatchObject({ station: 29, question: 29 });
  expect(visitFor(journey, '2026-03-31')).toMatchObject({ station: 30, question: 0 });
});

it('uses Berlin local time, skips missing DST times, and prevents overlapping reservations', () => {
  const day = '2026-03-29';
  expect(instantAt(day, '02:30')).toBe('');
  expect(instantAt(day, '08:00')).toBe('2026-03-29T06:00:00.000Z');
  expect(instantAt('2026-12-29', '08:00')).toBe('2026-12-29T07:00:00.000Z');
  const slots = [{ starts: instantAt(day, '13:15'), taken: 1, mine: true }];
  expect(calendar(day, slots, Date.parse(instantAt(day, '08:30')))).toHaveLength(2);
  expect(conflicts(instantAt(day, '13:00'), slots)).toBe(true);
  expect(conflicts(instantAt(day, '13:45'), slots)).toBe(false);
});

it('keeps exactly two recurring Berlin sessions throughout the year, including both clock changes', () => {
  for (let d = 1; d <= 365; d++) {
    const day = new Date(Date.UTC(2027, 0, d)).toISOString().slice(0, 10);
    const sessions = calendar(day, [], 0);
    expect(sessions.map(s => berlin(new Date(s.starts)))).toEqual([day + 'T08:00', day + 'T20:00']);
  }
});

it('keeps finished daily rounds visible once, without reviving past custom rounds', () => {
  const day = '2027-10-31';
  const morning = { starts: instantAt(day, '08:00'), taken: 3, mine: true };
  const custom = { ...morning, starts: instantAt(day, '10:00') };
  const noon = Date.parse(instantAt(day, '12:00'));
  const sessions = calendar(day, [morning, custom], noon, true);
  expect(sessions).toHaveLength(2);
  expect(sessions[0]).toEqual(morning);
  expect(calendar(day, [morning, custom], noon)).toEqual([sessions[1]]);
});

it('changes each companion’s question with their outfit and keeps the others independent', () => {
  const dates = Array.from({ length: 7 }, (_, i) => '2026-03-0' + (i + 1));
  const tea = habit({ id: 'tea', linkedSkillId: 'skill-grounding', completedDates: dates });
  const first = companionsFor([tea], extras, '2026-02-28');
  expect(first.map(g => g.element)).toEqual(['Wasser', 'Luft', 'Erde', 'Feuer']);
  expect(first.every(g => g.stage === 0 && g.question && g.scene)).toBe(true);
  for (const guide of first) expect(new Set(guide.questions).size).toBe(4);
  for (const [step, day] of [1, 3, 7].entries()) {
    const [lover, ...others] = companionsFor([tea], extras, dates[day - 1]);
    expect(lover.stage).toBe(step + 1);
    expect(lover.question).toBe(lover.questions[step + 1]);
    expect(others).toEqual(first.slice(1));
  }
  expect(companionsFor([tea], extras, '2026-09-01')[0].stage).toBe(3);
});

it('links each week to its companion through the skill and credits all four during integration', () => {
  expect(days).toHaveLength(30);
  days.slice(0, 28).forEach(({ skill }, i) => expect(skills[skill].guide).toBe(weekOf(i)));
  const date = '2026-03-29';
  const integration: Extras = { ...extras, visits: { [date]: {
    question: 28, station: 28, logs: [{ task: { kind: 'day', index: 28 }, skillId: skills[0].id }],
  } } };
  expect(companionsFor([], integration, date).map(c => c.count)).toEqual([1, 1, 1, 1]);
});
