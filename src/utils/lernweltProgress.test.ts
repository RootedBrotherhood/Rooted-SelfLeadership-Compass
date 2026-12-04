import { describe, expect, it } from 'vitest';
import type { ChapterWorld, LernweltUserState } from '../types';
import { baseState, habit } from '../test/fixtures';
import {
  calculateWorldProgress,
  collectTopic,
  logExperimentPracticeDate,
  markLessonCompleted,
  recordLessonChallengeAdoption,
  updateVideoLessonProgress,
} from './lernweltProgress';
import { calculateSkillTree } from './skillTree';

const sampleWorld: ChapterWorld = {
  id: 'world-meditation',
  sourceChapterId: 'chapter-5',
  chapterNumber: 5,
  title: 'Meditation & Gegenwärtigkeit',
  subtitle: 'Vom Autopiloten in den Körper',
  description: 'Alltagstaugliche Präsenz ohne Leistungsdruck.',
  isRecommendedEntry: true,
  isPublished: true,
  linkedSkillId: 'skill-grounding',
  topicIds: ['topic-ankerpunkt', 'topic-beobachter-selbst', 'topic-nervensystem-regulation'],
  lessons: [
    {
      id: 'meditation-lesson-1',
      worldId: 'world-meditation',
      sourceChapterId: 'chapter-5',
      order: 1,
      title: 'Ankommen vor dem ersten Reiz',
      subtitle: 'Drei bewusste Atemzüge als Schwelle',
      durationMinutes: 4,
      everydayEntry: 'Der Griff zum Smartphone passiert oft schneller als der erste bewusste Atemzug.',
      coreTeaching: 'Meditation beginnt nicht auf dem Kissen, sondern in der Sekunde zwischen Reiz und Reaktion.',
      resonanceQuestion: 'Wo in deinem Alltag merkst du heute am ehesten, dass du im Autopiloten läufst?',
      practice: {
        id: 'practice-three-breaths',
        title: '3-Atemzüge-Schwelle',
        durationMinutes: 2,
        instructions: 'Atme dreimal ruhig ein und länger aus, bevor du den Bildschirm entsperrst.',
        safetyNotice: 'Augen dürfen offen bleiben; bei Unruhe jederzeit zum natürlichen Atem zurückkehren.',
        whenThenPrompt: 'Nach dem Aufwachen mache ich 3 ruhige Atemzüge vor dem Griff zum Telefon.',
        defaultAnchorMoment: 'Nach dem Aufwachen',
        defaultActionText: '3 ruhige Atemzüge mit längerer Ausatmung',
        miniVersion: '1 bewusster Atemzug mit Füßen auf dem Boden',
        routineCategory: 'grounding',
        linkedSkillId: 'skill-grounding',
        experimentDaysTarget: 3,
      },
      linkedTopicIds: ['topic-ankerpunkt', 'topic-nervensystem-regulation'],
    },
    {
      id: 'meditation-lesson-2',
      worldId: 'world-meditation',
      sourceChapterId: 'chapter-5',
      order: 2,
      title: 'Gedanken ziehen lassen',
      subtitle: 'Vom Verwickeltsein zum stillen Zeugen',
      durationMinutes: 5,
      everydayEntry: 'Ein Gedanke ist ein Vorschlag des Geistes, kein Befehl.',
      coreTeaching: 'Wenn du merkst, dass du grübelst, bist du bereits nicht mehr nur das Grübeln.',
      resonanceQuestion: 'Welcher Gedanke zieht heute besonders stark an deiner Aufmerksamkeit?',
      practice: {
        id: 'practice-observer-pause',
        title: 'Beobachter-Pause am Mittag',
        durationMinutes: 3,
        instructions: 'Halte für 2 Minuten inne und benenne innerlich: „Da ist ein Gedanke.“',
        whenThenPrompt: 'Nach dem Mittagessen nehme ich mir 2 Minuten Beobachter-Pause.',
        defaultAnchorMoment: 'Nach dem Mittagessen',
        defaultActionText: '2 Minuten Gedanken als Wolken ziehen lassen',
        miniVersion: 'Einmal innerlich sagen: „Ich bemerke diesen Gedanken.“',
        routineCategory: 'mind',
        linkedSkillId: 'skill-grounding',
        experimentDaysTarget: 3,
      },
      linkedTopicIds: ['topic-beobachter-selbst'],
    },
  ],
};

describe('lernweltProgress (Issue #23 & #31)', () => {
  it('marks a lesson completed and collects linked topics into the shelf without duplicates', () => {
    let state: LernweltUserState | undefined = undefined;

    state = markLessonCompleted(
      state,
      sampleWorld.lessons[0],
      'Vor dem Laptop kurz die Füße spüren.'
    );

    expect(state.lessonProgress['meditation-lesson-1']?.isCompleted).toBe(true);
    expect(state.lessonProgress['meditation-lesson-1']?.resonanceNote).toBe(
      'Vor dem Laptop kurz die Füße spüren.'
    );
    expect(state.collectedTopicIds).toEqual([
      'topic-ankerpunkt',
      'topic-nervensystem-regulation',
    ]);
    expect(state.lastActiveLessonId).toBe('meditation-lesson-1');

    // Re-marking or completing another lesson keeps all existing shelf topics without duplicates
    state = markLessonCompleted(state, sampleWorld.lessons[0]);
    state = markLessonCompleted(state, sampleWorld.lessons[1]);

    expect(state.lessonProgress['meditation-lesson-1']?.resonanceNote).toBe(
      'Vor dem Laptop kurz die Füße spüren.'
    );
    expect(state.collectedTopicIds).toEqual([
      'topic-ankerpunkt',
      'topic-nervensystem-regulation',
      'topic-beobachter-selbst',
    ]);
  });

  it('collects topics idempotently without ever locking or removing existing topics', () => {
    let state = collectTopic(undefined, 'topic-ankerpunkt');
    state = collectTopic(state, 'topic-ankerpunkt');
    state = collectTopic(state, 'topic-achtsamkeit');

    expect(state.collectedTopicIds).toEqual(['topic-ankerpunkt', 'topic-achtsamkeit']);
  });

  it('records challenge adoption and logs non-consecutive experiment practice dates without decay on pause', () => {
    let state = recordLessonChallengeAdoption(
      undefined,
      'meditation-lesson-1',
      'experiment',
      ['topic-ankerpunkt']
    );

    expect(state.lessonProgress['meditation-lesson-1']?.challengeAdoptedAs).toBe('experiment');
    expect(state.collectedTopicIds).toContain('topic-ankerpunkt');

    // User practices on day 1, pauses for 10 days, then practices on day 12 and day 20 — zero decay!
    state = logExperimentPracticeDate(state, 'meditation-lesson-1', '2026-05-01');
    state = logExperimentPracticeDate(state, 'meditation-lesson-1', '2026-05-12');
    state = logExperimentPracticeDate(state, 'meditation-lesson-1', '2026-05-01'); // duplicate ignored
    state = logExperimentPracticeDate(state, 'meditation-lesson-1', '2026-05-20');

    expect(state.lessonProgress['meditation-lesson-1']?.experimentCompletedDates).toEqual([
      '2026-05-01',
      '2026-05-12',
      '2026-05-20',
    ]);
  });

  it('updates video lesson progress and never revokes completion once completed', () => {
    let state = updateVideoLessonProgress(undefined, 'reset-video-day-1', 1, 95, false);
    expect(state.videoProgress['reset-video-day-1']).toMatchObject({
      videoId: 'reset-video-day-1',
      resetDay: 1,
      lastPositionSeconds: 95,
      isCompleted: false,
    });

    state = updateVideoLessonProgress(state, 'reset-video-day-1', 1, 240, true);
    expect(state.videoProgress['reset-video-day-1']?.isCompleted).toBe(true);

    // Rewatching from the beginning keeps isCompleted = true
    state = updateVideoLessonProgress(state, 'reset-video-day-1', 1, 15, false);
    expect(state.videoProgress['reset-video-day-1']).toMatchObject({
      lastPositionSeconds: 15,
      isCompleted: true,
    });
  });

  it('calculates non-decaying world progress and human-readable DE/EN summaries', () => {
    let lernwelt = markLessonCompleted(undefined, sampleWorld.lessons[0]);
    lernwelt = recordLessonChallengeAdoption(lernwelt, 'meditation-lesson-1', 'experiment');
    lernwelt = logExperimentPracticeDate(lernwelt, 'meditation-lesson-1', '2026-05-01');

    const progress = calculateWorldProgress(
      sampleWorld,
      lernwelt,
      [
        habit({
          id: 'habit-from-practice-observer-pause',
          title: 'Beobachter-Pause am Mittag',
          completedDates: [], // Even with 0 completions after a pause, adoption remains recognized
        }),
      ],
      []
    );

    expect(progress).toEqual({
      completedLessonsCount: 1,
      totalLessonsCount: 2,
      challengesActiveCount: 2,
      collectedTopicsCount: 2,
      totalTopicsCount: 3,
      summaryLabelDe: '1 von 2 Lektionen erkundet · 2 Übungen im Alltag · 2 Themen in deinem Regal',
      summaryLabelEn: '1 of 2 lessons explored · 2 practices in daily life · 2 topics on your shelf',
    });
  });

  it('gently supports the non-decaying Skill Tree when Lernwelt lessons and experiments are completed', () => {
    const baseline = calculateSkillTree(baseState());
    const groundingBefore = baseline.find((s) => s.id === 'skill-grounding')!;
    const bookBefore = baseline.find((s) => s.id === 'skill-book')!;

    let lernwelt = markLessonCompleted(undefined, sampleWorld.lessons[0]);
    lernwelt = markLessonCompleted(lernwelt, sampleWorld.lessons[1]);
    lernwelt = logExperimentPracticeDate(lernwelt, 'meditation-lesson-1', '2026-05-01');
    lernwelt = logExperimentPracticeDate(lernwelt, 'meditation-lesson-1', '2026-05-04');

    const withLernwelt = calculateSkillTree(baseState({ lernwelt }));
    const groundingAfter = withLernwelt.find((s) => s.id === 'skill-grounding')!;
    const bookAfter = withLernwelt.find((s) => s.id === 'skill-book')!;

    expect(
      groundingAfter.level * 100 + groundingAfter.progress
    ).toBeGreaterThan(groundingBefore.level * 100 + groundingBefore.progress);
    expect(
      bookAfter.level * 100 + bookAfter.progress
    ).toBeGreaterThan(bookBefore.level * 100 + bookBefore.progress);
  });
});
