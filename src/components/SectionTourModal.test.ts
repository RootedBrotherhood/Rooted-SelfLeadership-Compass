import { describe, expect, it } from 'vitest';
import { Language } from '../types';
import { sectionContent, TourSectionKey } from './SectionTourModal';

describe('sectionContent', () => {
  it.each([
    ['de', ['today', 'reset', 'habits', 'goals', 'tree', 'book']],
    ['en', ['today', 'reset', 'habits', 'goals', 'tree', 'book']],
    ['lv', ['today', 'reset', 'habits', 'goals', 'tree', 'book']],
  ] as const)(
    'keeps every %s tour concise and on one screen',
    (language, sections) => {
      for (const section of sections) {
        const content = sectionContent(
          section as TourSectionKey,
          language as Language
        );
        const visibleWords = [
          content.title,
          content.description,
          ...(content.entries || []),
          language === 'en' ? 'Close' : language === 'lv' ? 'Aizvērt' : 'Schließen',
        ]
          .join(' ')
          .trim()
          .split(/\s+/);

        expect(visibleWords.length).toBeLessThanOrEqual(25);
        if (section === 'book') expect(content.entries).toHaveLength(4);
      }
    }
  );
});
