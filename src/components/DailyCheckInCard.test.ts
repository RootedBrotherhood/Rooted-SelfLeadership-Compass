import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DailyCheckInCard } from './DailyCheckInCard';
import { useRootedVideos } from '../utils/rootedVideos';

vi.mock('../utils/rootedVideos', async (importOriginal) => ({
  ...await importOriginal<typeof import('../utils/rootedVideos')>(),
  useRootedVideos: vi.fn(() => []),
}));

describe('morning check-in', () => {
  it('offers the three checkable tasks without voice, AI or gratitude', () => {
    vi.mocked(useRootedVideos).mockReturnValue([]);
    const markup = renderToStaticMarkup(createElement(DailyCheckInCard, {
      date: '2026-12-07',
      language: 'de',
      resetSettings: { enabled: true, currentDay: 1, startDate: '2026-12-07', level: 1, completedDays: [] },
      onSaveCheckIn: vi.fn(),
    }));
    expect(markup).toContain('Morning Pages');
    expect(markup).toContain('Morgenroutine');
    expect(markup).toContain('Wake Up Your Body');
    expect(markup).toContain('Heute Pflicht');
    expect(markup).toContain('Video folgt');
    expect(markup.match(/type="checkbox"/g)).toHaveLength(3);
    expect(markup).not.toContain('disabled');
    expect(markup).not.toMatch(/dankbar|Spracheingabe|KI-Impuls/i);
    expect(markup).not.toContain('<iframe');
  });

  it('shows an existing present-and-needed answer in the reflection block', () => {
    const markup = renderToStaticMarkup(createElement(DailyCheckInCard, {
      date: '2026-12-07',
      language: 'de',
      checkIn: { date: '2026-12-07', presentAndNeeded: 'Mehr Ruhe', keyStep: '', updatedAt: '' },
      onSaveCheckIn: vi.fn(),
    }));
    expect(markup).toContain('Was ist gerade präsent und was brauche ich heute?');
    expect(markup).toContain('Wie fühle ich mich');
    expect(markup).toMatch(/<textarea id="morning-present"[^>]*>Mehr Ruhe<\/textarea>/);
    expect(markup).not.toMatch(/Spracheingabe|KI-Impuls/i);
  });
});
