import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ResetCoursePage, ResetDayPanel, resetVideoKind } from './ResetCoursePage';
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
      onOpenLesson: vi.fn(),
      ...props,
    })
  );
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
    expect(html).toContain('Welcome to the Reset');
    expect(html).toContain('Day 0 Preparation');
    expect(html).toContain('Tag 4 öffnen');
    expect(html).toContain('data-reset-day="4"');
    expect(html).toContain('Dein Tag');
    expect(html).toContain('Abschlusskreis öffnen');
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
});
