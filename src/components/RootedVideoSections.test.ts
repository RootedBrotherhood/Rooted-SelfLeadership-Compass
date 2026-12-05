import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { DayPracticeVideos, PracticeEntry, PracticeSteps, StartHereEntry, StartHereList } from './RootedVideoSections';
import { useRootedVideos } from '../utils/rootedVideos';
import type { RootedVideo } from '../utils/rootedVideos';

vi.mock('../utils/rootedVideos', async (importOriginal) => ({
  ...await importOriginal<typeof import('../utils/rootedVideos')>(),
  useRootedVideos: vi.fn(),
}));

const row: RootedVideo = {
  id: 'day-4-vipassana',
  kind: 'practice',
  slot: 'day',
  position: 0,
  day: 4,
  title: 'Zusatz',
  url: 'https://example.test/placeholder',
};

describe('practice video sections', () => {
  beforeEach(() => vi.mocked(useRootedVideos).mockReturnValue([]));

  it('hides empty catalogue entries', () => {
    expect(renderToStaticMarkup(createElement(StartHereList, {}))).toBe('');
    expect(renderToStaticMarkup(createElement(StartHereEntry, {}))).toBe('');
    expect(renderToStaticMarkup(createElement(PracticeEntry, {}))).toBe('');
  });

  it('shows only entries with playable videos', () => {
    vi.mocked(useRootedVideos).mockReturnValue([
      { ...row, slot: 'start', kind: 'start', day: null },
      { ...row, id: 'evening', slot: 'evening-bodyscan', day: null },
    ]);
    expect(renderToStaticMarkup(createElement(StartHereList, {}))).toContain('Zusatz');
    expect(renderToStaticMarkup(createElement(StartHereEntry, {}))).toContain('Start hier');
    const practice = renderToStaticMarkup(createElement(PracticeEntry, {}));
    expect(practice).toContain('Body-Scan');
    expect(practice).not.toContain('Morgen-Stack');
  });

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

  it('uses the shared embed for a valid YouTube ID and video for other https sources', () => {
    const youtube = { ...row, url: 'https://youtu.be/AAAAAAAAAAA' };
    const embed = renderToStaticMarkup(createElement(DayPracticeVideos, { videos: [youtube], day: 4 }));
    expect(embed).toContain('<iframe');
    expect(embed).toContain('AAAAAAAAAAA');
    expect(embed).not.toContain('<video');
    const direct = renderToStaticMarkup(createElement(DayPracticeVideos, { videos: [row], day: 4 }));
    expect(direct).toContain('<video');
    expect(direct).not.toContain('<iframe');
  });

  it.each(['', 'not a url', 'http://example.test/placeholder', 'https://youtu.be/short'])(
    'does not render a section for invalid URL %s',
    (url) => {
      expect(renderToStaticMarkup(createElement(DayPracticeVideos, { videos: [{ ...row, url }], day: 4 }))).toBe('');
    }
  );
});
