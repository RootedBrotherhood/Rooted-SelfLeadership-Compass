import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ALL_LERNWELT_LESSONS } from '../data/lernweltCatalog';
import { LernweltView, type LernweltViewProps } from './LernweltView';

const props: LernweltViewProps = {
  lernweltState: { lessonProgress: {}, collectedTopicIds: [], videoProgress: {} },
  habits: [],
  todayItems: [],
  language: 'de',
  initialSubView: 'path',
  onOpenLesson: vi.fn(),
  onOpenBookReader: vi.fn(),
  onCollectTopic: vi.fn(),
  onUpdateVideoProgress: vi.fn(),
};

describe('Lernwelt lessons', () => {
  it('lists lessons collapsed, with the title and one line', () => {
    const html = renderToStaticMarkup(createElement(LernweltView, props));
    const lesson = ALL_LERNWELT_LESSONS[0];
    expect(html).toContain(lesson.title);
    expect(html).toContain(lesson.subtitle);
    expect(html).toContain('aria-expanded="false"');
    expect(html).not.toContain('aria-expanded="true"');
    expect(html).not.toContain(lesson.everydayEntry);
    expect(html).not.toContain('Lektion starten');
    expect(html).not.toContain('Wiki &amp; Glossar:');
  });
});
