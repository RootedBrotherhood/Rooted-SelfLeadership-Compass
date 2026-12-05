import { describe, expect, it } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DayPracticeVideos, PracticeSteps } from './RootedVideoSections';
import type { RootedVideo } from '../utils/rootedVideos';

const row: RootedVideo = {
  id: 'day-4-vipassana',
  kind: 'practice',
  slot: 'day',
  position: 0,
  day: 4,
  title: 'Zusatz',
  url: '',
};

describe('practice video sections', () => {
  it('keeps the morning steps in order without empty video placeholders', () => {
    const markup = renderToStaticMarkup(createElement(PracticeSteps, { videos: [] }));
    expect(markup.indexOf('Meditation')).toBeLessThan(markup.indexOf('Bewegung'));
    expect(markup.indexOf('Bewegung')).toBeLessThan(markup.indexOf('Morning Pages'));
    expect(markup).not.toContain('<video');
    expect(markup).not.toContain('folgt');
  });

  it('renders nothing for a day with no matching practice row', () => {
    expect(renderToStaticMarkup(createElement(DayPracticeVideos, { videos: [row], day: 8 }))).toBe('');
    expect(renderToStaticMarkup(createElement(DayPracticeVideos, { videos: [row], day: 4 }))).toContain('Zusatz');
  });
});
