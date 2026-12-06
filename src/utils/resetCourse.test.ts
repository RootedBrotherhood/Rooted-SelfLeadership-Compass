import { describe, expect, it } from 'vitest';
import { ALL_LERNWELT_LESSONS, KNOWLEDGE_TOPICS, RESET_VIDEO_LESSONS } from '../data/lernweltCatalog';
import {
  START_HERE_LESSONS,
  RESET_DAY_MODULES,
  courseDayFromRequest,
  dayListTitle,
  mapResetVideoRow,
  moduleIdForDay,
  resetDayReading,
  soloResetDay,
  videosByDay,
} from './resetCourse';

const FAKE_ID = 'AAAAAAAAAAA';

describe('reset video mapping', () => {
  it('keeps an https row and indexes it by day', () => {
    const video = mapResetVideoRow({
      day: '4',
      title: '  Example day  ',
      url: `https://youtu.be/${FAKE_ID}`,
    });
    expect(video).toEqual({
      day: 4,
      title: 'Example day',
      url: `https://youtu.be/${FAKE_ID}`,
    });
    const indexed = videosByDay([
      { day: 1, title: 'First', url: 'https://example.test/one' },
      { day: 1, title: 'Later', url: 'https://example.test/two' },
      { day: 11, title: 'Out', url: 'https://example.test/nope' },
      { day: 2, title: '', url: 'https://example.test/empty' },
    ]);
    expect(indexed.get(1)?.title).toBe('Later');
    expect(indexed.has(2)).toBe(false);
    expect(indexed.has(11)).toBe(false);
  });

  it.each([
    { day: 0, title: 'A', url: `https://youtu.be/${FAKE_ID}` },
    { day: 11, title: 'A', url: `https://youtu.be/${FAKE_ID}` },
    { day: 1.5, title: 'A', url: `https://youtu.be/${FAKE_ID}` },
    { day: 1, title: 'A', url: `http://youtu.be/${FAKE_ID}` },
    { day: 1, title: 'A', url: 'not a url' },
    { day: 1, title: 'A', url: 'javascript:alert(1)' },
    null,
  ])('drops a row that cannot be played: %j', (row) => {
    expect(mapResetVideoRow(row)).toBeNull();
  });

  it('stores no addresses and no storage placeholder in the static catalog', () => {
    const blob = JSON.stringify(RESET_VIDEO_LESSONS);
    expect(blob).not.toMatch(/https?:\/\//);
    expect(blob).not.toContain('geschützten Kurs-Speicher');
    expect(blob).not.toContain('externe Werbe-');
    expect(blob).not.toContain('Zeitmarke');
    expect(blob).not.toMatch(/Mini-Version|2-Minuten-Regel/);
    expect(RESET_VIDEO_LESSONS.every((lesson) => !lesson.videoUrl)).toBe(true);
    const prose = JSON.stringify({ ALL_LERNWELT_LESSONS, KNOWLEDGE_TOPICS, RESET_VIDEO_LESSONS });
    expect(prose).not.toMatch(/Mini-Version|2-Minuten-Regel/);
  });
});

describe('reset day navigation', () => {
  it('groups days into physiology, psychology and philosophy', () => {
    expect(moduleIdForDay(1)).toBe('physiology');
    expect(moduleIdForDay(3)).toBe('physiology');
    expect(moduleIdForDay(4)).toBe('psychology');
    expect(moduleIdForDay(7)).toBe('psychology');
    expect(moduleIdForDay(8)).toBe('philosophy');
    expect(moduleIdForDay(10)).toBe('philosophy');
    expect(moduleIdForDay(0)).toBeNull();
    expect(RESET_DAY_MODULES.flatMap((module) => module.days)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);
  });

  it('opens only days 1 to 10 from a tap or a deep link', () => {
    expect(courseDayFromRequest(1)).toBe(1);
    expect(courseDayFromRequest(10)).toBe(10);
    expect(courseDayFromRequest(0)).toBeNull();
    expect(courseDayFromRequest(11)).toBeNull();
    expect(courseDayFromRequest(1.2)).toBeNull();
    expect(courseDayFromRequest(null)).toBeNull();
    expect(courseDayFromRequest(undefined)).toBeNull();
  });

  it('places a solo start on the chosen date and caps the walk at day 10', () => {
    expect(soloResetDay('2026-12-06', '2026-12-06')).toBe(1);
    expect(soloResetDay('2026-12-10', '2026-12-06')).toBe(0);
    expect(soloResetDay('2026-12-01', '2026-12-04')).toBe(4);
    expect(soloResetDay('2026-01-01', '2026-12-06')).toBe(10);
    expect(soloResetDay('tomorrow', '2026-12-06')).toBeNull();
    expect(soloResetDay('2026-12-06', 'today')).toBeNull();
  });

  it('lists the seven start lessons and shortens catalog day titles', () => {
    expect(START_HERE_LESSONS).toHaveLength(7);
    expect(START_HERE_LESSONS[0]).toBe('Welcome to the Reset');
    expect(START_HERE_LESSONS[6]).toBe('Day 0 Preparation');
    expect(dayListTitle('Tag 4: Verlangen, Widerstand & Körperscan', 4)).toBe(
      'Verlangen, Widerstand & Körperscan'
    );
  });

  it('gives every reset day its own existing lesson text', () => {
    const bodies = new Set<string>();
    for (let day = 1; day <= 10; day += 1) {
      const reading = resetDayReading(day);
      const source = RESET_VIDEO_LESSONS.find((video) => video.resetDay === day);
      expect(reading, `day ${day}`).not.toBeNull();
      expect(reading?.body).toBe(source?.summary);
      expect(reading!.body.length).toBeGreaterThan(40);
      bodies.add(reading!.body);
    }
    expect(bodies.size).toBe(10);
    expect(resetDayReading(0)).toBeNull();
    expect(resetDayReading(11)).toBeNull();
  });
});
