import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { DailyReviewCard } from './DailyReviewCard';

describe('evening review', () => {
  it('shows earlier morning gratitude without replacing the evening answer', () => {
    const markup = renderToStaticMarkup(createElement(DailyReviewCard, {
      date: '2026-12-07',
      language: 'de',
      previousGratitude: 'Früher',
      review: { date: '2026-12-07', whatHelped: '', whatObserved: '', whatCouldBeEasier: '', eveningGratitude: 'Abends', updatedAt: '' },
      onSaveReview: vi.fn(),
    }));
    expect(markup).toContain('Früherer Morgeneintrag:');
    expect(markup).toContain('Früher');
    expect(markup).toContain('Abends');
  });
});
