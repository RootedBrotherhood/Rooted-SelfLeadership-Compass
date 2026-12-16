import { expect, it } from 'vitest';
import { textFor } from './texts';

const de = textFor('de');
const en = textFor('en');

it('has English text at every current and historical question index with the same skill link', () => {
  for (const list of ['days', 'firstJourney'] as const) {
    expect(en[list]).toHaveLength(30);
    en[list].forEach((item, index) => {
      expect(item.skill).toBe(de[list][index].skill);
      for (const field of ['question', 'action', 'mini'] as const) {
        expect(item[field]?.trim()).toBeTruthy();
        expect(item[field]).not.toBe(de[list][index][field]);
      }
    });
  }
  expect(en.questions).toHaveLength(de.questions.length);
  expect(en.skills.map(s => [s.id, s.guide, s.zone])).toEqual(de.skills.map(s => [s.id, s.guide, s.zone]));
  expect(en.guides.map(g => g.questions.length)).toEqual([4, 4, 4, 4]);
  expect(en.dayLabel('2026-03-11')).toContain('March');
  expect(de.dayLabel('2026-03-11')).toContain('März');
});

it('keeps German and English independent in the same session', () => {
  expect(en.words.dailyRounds).toEqual(['Morning circle', 'Evening circle']);
  expect(de.words.dailyRounds).toEqual(['Morgenkreis', 'Abendkreis']);
  expect(en.copy.dayNumber(29)).toBe('Day 29 of 30');
  expect(de.copy.dayNumber(29)).toBe('Tag 29 von 30');
  expect(en.t.tracks).toHaveLength(de.t.tracks.length);
});
