import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ResetCoursePage, ResetDayLessonBody, ResetDayPanel, resetVideoKind } from './ResetCoursePage';
import { resetDayReading } from '../utils/resetCourse';
import type { ResetVideoLoad } from '../utils/resetVideos';

const FAKE_ID = 'AAAAAAAAAAA';

const ready: ResetVideoLoad = {
  status: 'ready',
  videos: [{ day: 1, title: 'Example day', url: `https://youtu.be/${FAKE_ID}` }],
};

function page(props: Partial<Parameters<typeof ResetCoursePage>[0]> = {}) {
  return renderToStaticMarkup(
    createElement(ResetCoursePage, {
      language: 'de',
      ...props,
    })
  );
}

function moduleSlice(html: string, id: string, nextId?: string) {
  const start = html.indexOf(`data-reset-module="${id}"`);
  const end = nextId ? html.indexOf(`data-reset-module="${nextId}"`) : html.length;
  return html.slice(start, end === -1 ? html.length : end);
}

describe('Reset course page', () => {
  it('lays the course out as modules and offers the current day', () => {
    const html = page({ currentDay: 4 });
    expect(html.indexOf('data-reset-module="start"')).toBeLessThan(html.indexOf('data-reset-module="physiology"'));
    expect(html.indexOf('data-reset-module="physiology"')).toBeLessThan(html.indexOf('data-reset-module="psychology"'));
    expect(html.indexOf('data-reset-module="psychology"')).toBeLessThan(html.indexOf('data-reset-module="philosophy"'));
    expect(html.indexOf('data-reset-module="philosophy"')).toBeLessThan(html.indexOf('data-reset-module="brotherhood"'));
    expect(html).toContain('Physiology — State');
    expect(html).toContain('Psychology — Pattern');
    expect(html).toContain('Philosophy — Direction');
    expect(html).toContain('Tag 4 öffnen');
    expect(html).toContain('data-reset-day="4"');
    expect(html).toContain('Dein Tag');
    expect(moduleSlice(html, 'psychology', 'philosophy')).toContain('aria-expanded="true"');
    expect(moduleSlice(html, 'physiology', 'psychology')).toContain('aria-expanded="false"');
    expect(moduleSlice(html, 'physiology', 'psychology')).not.toContain('data-reset-day=');
    expect(moduleSlice(html, 'philosophy', 'brotherhood')).not.toContain('data-reset-day=');
    expect(moduleSlice(html, 'start', 'physiology')).toContain('aria-expanded="false"');
    expect(moduleSlice(html, 'start', 'physiology')).not.toContain('Welcome to the Reset');
    expect(moduleSlice(html, 'brotherhood')).toContain('aria-expanded="false"');
    expect(moduleSlice(html, 'brotherhood')).not.toContain('Abschlusskreis öffnen');
    expect(html).not.toContain('Allein starten');
    expect(html).not.toContain('geschützten Kurs-Speicher');
    expect(html).not.toContain('Zeitmarke');
    expect(html).not.toContain('externe Werbe-');
  });

  it('offers a solo start when no reset is running', () => {
    const html = page();
    expect(html).toContain('Allein starten');
    expect(html).not.toContain('Tag 1 öffnen');
  });

  it('opens the requested day as a sheet with the shared embed', () => {
    const html = page({ requestedDay: 1, videoLoad: ready });
    expect(html).toContain('role="dialog"');
    expect(html).toContain(`youtube-nocookie.com/embed/${FAKE_ID}`);
    expect(html).toContain('Wiedergabe über YouTube.');
    expect(html).toContain('Lektion öffnen');
    expect(html).toContain('Du musst heute nichts beweisen');
    expect(html).not.toContain('<video');
    expect(html).not.toContain('geschützten Kurs-Speicher');
    expect(html).not.toContain('Zeitmarke');
  });

  it('opens each day’s own lesson text from Lektion öffnen', () => {
    for (let day = 1; day <= 10; day += 1) {
      const html = page({ requestedDay: day, videoLoad: ready });
      const reading = resetDayReading(day);
      expect(html, `day ${day} button`).toContain('Lektion öffnen');
      const lesson = renderToStaticMarkup(createElement(ResetDayLessonBody, { day }));
      const escaped = (text: string) => renderToStaticMarkup(createElement('span', null, text)).slice(6, -7);
      expect(lesson).toContain('t-title-xl');
      expect(lesson).toContain(escaped(reading!.title));
      expect(lesson).toContain(escaped(reading!.body));
    }
  });

  it('stays calm without a session, a link, or a playable file', () => {
    const signedOut = renderToStaticMarkup(
      createElement(ResetDayPanel, { day: 2, language: 'de', status: 'signed-out' })
    );
    expect(signedOut).toContain('Melde dich an, um das Video zu sehen.');
    expect(signedOut).not.toContain('iframe');
    expect(signedOut).not.toContain('geschützten');

    const missing = renderToStaticMarkup(
      createElement(ResetDayPanel, { day: 3, language: 'de', status: 'ready' })
    );
    expect(missing).toContain('Für diesen Tag liegt noch kein Video bereit.');
    expect(missing).not.toContain('iframe');

    const file = renderToStaticMarkup(
      createElement(ResetDayPanel, {
        day: 5,
        language: 'en',
        status: 'ready',
        video: { day: 5, title: 'File', url: 'https://example.test/day.mp4' },
      })
    );
    expect(file).toContain('<video');
    expect(file).toContain('Playback via the provided link.');
    expect(file).not.toContain('iframe');
    expect(resetVideoKind({ day: 1, title: 'x', url: 'https://www.youtube.com/watch?v=short' })).toBe('missing');
  });

  it('keeps every module collapsed when no reset day is current', () => {
    const html = page();
    expect(html).not.toContain('aria-expanded="true"');
    expect(html).not.toContain('data-reset-day=');
    expect(html).not.toContain('Welcome to the Reset');
    expect(html).not.toContain('Abschlusskreis öffnen');
    expect(html).toContain('Start hier');
    expect(html).toContain('Sieben Schritte vor Tag 1.');
  });

  it('expands only the module that holds the current day', () => {
    const first = page({ currentDay: 1 });
    expect(moduleSlice(first, 'physiology', 'psychology')).toContain('aria-expanded="true"');
    expect(moduleSlice(first, 'physiology', 'psychology')).toContain('data-reset-day="1"');
    expect(moduleSlice(first, 'physiology', 'psychology')).toContain('data-reset-day="3"');
    expect(moduleSlice(first, 'psychology', 'philosophy')).not.toContain('data-reset-day=');

    const last = page({ currentDay: 10 });
    expect(moduleSlice(last, 'philosophy', 'brotherhood')).toContain('aria-expanded="true"');
    expect(moduleSlice(last, 'philosophy', 'brotherhood')).toContain('data-reset-day="8"');
    expect(moduleSlice(last, 'philosophy', 'brotherhood')).toContain('data-reset-day="10"');
    expect(moduleSlice(last, 'psychology', 'philosophy')).toContain('aria-expanded="false"');
    expect(moduleSlice(last, 'psychology', 'philosophy')).not.toContain('data-reset-day=');
    expect(last).toContain('Tag 10 öffnen');
  });
});
