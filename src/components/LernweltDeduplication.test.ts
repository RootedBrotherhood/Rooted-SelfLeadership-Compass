import { createElement, type ReactNode } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ALL_LERNWELT_LESSONS, KNOWLEDGE_TOPICS } from '../data/lernweltCatalog';
import { LernweltView, type LernweltViewProps } from './LernweltView';
import { LernweltLessonPlayerModal } from './LernweltLessonPlayerModal';

const state = vi.hoisted(() => ({ hook: 0, query: '', card: 0, preset: 'full', mode: 'view' }));

vi.mock('react', async (importOriginal) => {
  const react = await importOriginal<typeof import('react')>();
  return {
    ...react,
    useState: (initial: unknown) => {
      const hook = state.hook++;
      if (state.mode === 'view' && hook === 1) return react.useState(state.query);
      if (state.mode === 'player' && hook === 0) return react.useState(state.card);
      if (state.mode === 'player' && hook === 2) return react.useState(state.preset);
      return react.useState(initial);
    },
  };
});

vi.mock('./RootedVideoSections', () => ({
  StartHereList: () => createElement('section', null, 'Start hier'),
}));
vi.mock('./RootedSheet', () => ({
  RootedSheet: ({ children }: { children: ReactNode }) => children,
}));

const props: LernweltViewProps = {
  lernweltState: { lessonProgress: {}, collectedTopicIds: [], videoProgress: {} },
  habits: [],
  todayItems: [],
  language: 'de',
  onOpenLesson: vi.fn(),
  onOpenBookReader: vi.fn(),
  onCollectTopic: vi.fn(),
  onUpdateVideoProgress: vi.fn(),
};

function renderView(initialSubView: LernweltViewProps['initialSubView'], query = '') {
  Object.assign(state, { hook: 0, query, mode: 'view' });
  return renderToStaticMarkup(createElement(LernweltView, { ...props, initialSubView }));
}

function renderCard(card: number, language: 'de' | 'en' = 'de', preset = 'full') {
  Object.assign(state, { hook: 0, card, preset, mode: 'player' });
  return renderToStaticMarkup(createElement(LernweltLessonPlayerModal, {
    lesson: ALL_LERNWELT_LESSONS[0],
    collectedTopicIds: [],
    existingHabits: [],
    existingTodayItems: [],
    language,
    onClose: vi.fn(),
    onSaveAudioPosition: vi.fn(),
    onCompleteLesson: vi.fn(),
    onAdoptChallengeToToday: vi.fn(),
    onAdoptChallengeAsRoutine: vi.fn(),
    onLogExperimentDay: vi.fn(),
    onOpenTopic: vi.fn(),
    onOpenBookChapter: vi.fn(),
  }));
}

const escaped = (text: string) => renderToStaticMarkup(createElement('span', null, text)).slice(6, -7);
const occurrences = (text: string, value: string) => text.split(value).length - 1;

describe('Lernwelt without duplicated entries', () => {
  it('renders Start hier only in reset videos and progress at most once per view', () => {
    const views = (['home', 'path', 'lexikon', 'videos'] as const).map((view) => renderView(view));
    views.forEach((html, index) => {
      expect(occurrences(html, 'Start hier')).toBe(index === 3 ? 1 : 0);
      expect(occurrences(html, 'Ideen erkundet')).toBeLessThanOrEqual(1);
    });
    expect(occurrences(views.join(''), 'Streak')).toBeLessThanOrEqual(1);
    expect(views[1]).toContain('Mein Regal');
    expect(views[1]).not.toContain('Alle Kapitel-Welten sind sofort offen');
    expect(views[1]).not.toContain('Lernwelt Bereiche');
    expect(views[1].indexOf('Empfohlener Einstieg')).toBeLessThan(views[1].indexOf('Mein Regal'));
    expect(views[0]).toContain('Buch');
  });

  it('finds a lesson, wiki article and glossary term in global search', () => {
    const lesson = ALL_LERNWELT_LESSONS[0];
    const wiki = KNOWLEDGE_TOPICS[0];
    const glossary = KNOWLEDGE_TOPICS.find((topic) => topic.isResetPriority && topic.id !== wiki.id)!;
    for (const title of [lesson.title, wiki.title, glossary.title]) {
      const html = renderView('path', title);
      const results = html.slice(html.indexOf('Suchergebnisse'), html.indexOf('Empfohlener Einstieg'));
      expect(results).toContain(escaped(title));
      expect(results).not.toContain('Keine direkten Treffer gefunden');
    }
  });

  it('renders lesson details only on their intended cards', () => {
    const lesson = ALL_LERNWELT_LESSONS[0];
    const cards = [0, 1, 2, 3].map((card) => renderCard(card));
    expect(occurrences(cards.join(''), escaped(lesson.pullQuote!))).toBe(1);
    expect(cards[0]).toContain(escaped(lesson.pullQuote!));
    expect(occurrences(cards.join(''), escaped(lesson.practice.miniVersion))).toBe(1);
    expect(cards[2]).toContain(escaped(lesson.practice.miniVersion));
    expect(occurrences(cards.join(''), escaped(lesson.practice.safetyNotice!))).toBe(1);
    expect(cards[2]).toContain(escaped(lesson.practice.safetyNotice!));
    expect(occurrences(cards.join(''), `${lesson.practice.durationMinutes} Min.`)).toBe(1);
    expect(cards[2]).toContain(`${lesson.practice.durationMinutes} Min.`);
    expect(cards[3]).toContain('Vollversion');
    expect(cards[3]).toContain('Mini-Version');
  });

  it.each(['full', 'short60', 'mini30'])('labels the mini version for the %s timer in both languages', (preset) => {
    for (const [language, label] of [['de', '30-Sek.-Mini-Version:'], ['en', '30s mini version:']] as const) {
      const html = renderCard(2, language, preset);
      expect(occurrences(html, label)).toBe(1);
      expect(html).toContain(escaped(ALL_LERNWELT_LESSONS[0].practice.miniVersion));
    }
  });
});
