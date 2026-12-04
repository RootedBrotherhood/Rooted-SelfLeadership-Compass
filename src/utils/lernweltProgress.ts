import {
  ChapterWorld,
  Habit,
  LernweltUserState,
  LessonProgress,
  TimelineItem,
} from '../types';
import { DEFAULT_LERNWELT_STATE, normalizeLernweltState } from './storage';

export interface WorldProgressSummary {
  completedLessonsCount: number;
  totalLessonsCount: number;
  challengesActiveCount: number;
  collectedTopicsCount: number;
  totalTopicsCount: number;
  summaryLabelDe: string;
  summaryLabelEn: string;
}

function ensureState(lernwelt: LernweltUserState | undefined): LernweltUserState {
  if (!lernwelt) {
    return {
      lessonProgress: {},
      collectedTopicIds: [],
      videoProgress: {},
    };
  }
  return normalizeLernweltState(lernwelt);
}

/**
 * Markiert eine Lektion als erkundet/abgeschlossen und legt alle verknüpften
 * Wissens-Knoten ("In deinem Regal") dauerhaft und ohne Verlustmechanik ab.
 */
export function markLessonCompleted(
  lernwelt: LernweltUserState | undefined,
  lesson: { id: string; linkedTopicIds: string[] },
  resonanceNote?: string
): LernweltUserState {
  const base = ensureState(lernwelt);
  const existing: LessonProgress | undefined = base.lessonProgress[lesson.id];
  const now = new Date().toISOString();

  const updatedLessonProgress: LessonProgress = {
    ...existing,
    lessonId: lesson.id,
    isCompleted: true,
    completedAt: existing?.completedAt || now,
    ...(resonanceNote !== undefined
      ? { resonanceNote }
      : existing?.resonanceNote !== undefined
      ? { resonanceNote: existing.resonanceNote }
      : {}),
  };

  const mergedTopics = Array.from(
    new Set([...base.collectedTopicIds, ...(lesson.linkedTopicIds || [])])
  );

  return {
    ...base,
    lessonProgress: {
      ...base.lessonProgress,
      [lesson.id]: updatedLessonProgress,
    },
    collectedTopicIds: mergedTopics,
    lastActiveLessonId: lesson.id,
  };
}

/**
 * Fügt einen Wissens-/Glossar-Knoten zum persönlichen Regal hinzu (idempotent, niemals sperrend).
 */
export function collectTopic(
  lernwelt: LernweltUserState | undefined,
  topicId: string
): LernweltUserState {
  const base = ensureState(lernwelt);
  if (!topicId || base.collectedTopicIds.includes(topicId)) {
    return base;
  }
  return {
    ...base,
    collectedTopicIds: [...base.collectedTopicIds, topicId],
  };
}

/**
 * Speichert die Übernahme einer Lektions-Übung in den Alltag ('today' | 'routine' | 'experiment')
 * ohne Streak-Zwang oder Strafmechanik.
 */
export function recordLessonChallengeAdoption(
  lernwelt: LernweltUserState | undefined,
  lessonId: string,
  mode: 'today' | 'routine' | 'experiment',
  linkedTopicIds?: string[]
): LernweltUserState {
  const base = ensureState(lernwelt);
  const existing: LessonProgress | undefined = base.lessonProgress[lessonId];

  const updatedLessonProgress: LessonProgress = {
    ...existing,
    lessonId,
    isCompleted: existing?.isCompleted ?? false,
    challengeAdoptedAs: mode,
    experimentCompletedDates: Array.isArray(existing?.experimentCompletedDates)
      ? existing.experimentCompletedDates
      : [],
  };

  const mergedTopics = linkedTopicIds?.length
    ? Array.from(new Set([...base.collectedTopicIds, ...linkedTopicIds]))
    : base.collectedTopicIds;

  return {
    ...base,
    lessonProgress: {
      ...base.lessonProgress,
      [lessonId]: updatedLessonProgress,
    },
    collectedTopicIds: mergedTopics,
    lastActiveLessonId: lessonId,
  };
}

/**
 * Loggt ein frei gewähltes Übungsdatum für ein 7-Tage-Experiment (z. B. "3 aus 7 Tagen").
 * Rein additiv und verlustfrei: vergangene Tage bleiben bei Pausen immer erhalten.
 */
export function logExperimentPracticeDate(
  lernwelt: LernweltUserState | undefined,
  lessonId: string,
  dateStr: string
): LernweltUserState {
  const base = ensureState(lernwelt);
  const existing: LessonProgress | undefined = base.lessonProgress[lessonId];
  const prevDates = Array.isArray(existing?.experimentCompletedDates)
    ? existing.experimentCompletedDates
    : [];

  const nextDates = prevDates.includes(dateStr)
    ? prevDates
    : [...prevDates, dateStr].sort();

  const updatedLessonProgress: LessonProgress = {
    ...existing,
    lessonId,
    isCompleted: existing?.isCompleted ?? false,
    challengeAdoptedAs: existing?.challengeAdoptedAs ?? 'experiment',
    experimentCompletedDates: nextDates,
  };

  return {
    ...base,
    lessonProgress: {
      ...base.lessonProgress,
      [lessonId]: updatedLessonProgress,
    },
    lastActiveLessonId: lessonId,
  };
}

/**
 * Aktualisiert den Fortschritt einer Reset-Videolektion (Tag 1–10).
 * Einmal abgeschlossene Videos bleiben dauerhaft als abgeschlossen markiert.
 */
export function updateVideoLessonProgress(
  lernwelt: LernweltUserState | undefined,
  videoId: string,
  resetDay: number,
  positionSeconds: number,
  isCompleted?: boolean
): LernweltUserState {
  const base = ensureState(lernwelt);
  const existing = base.videoProgress[videoId];
  const safePosition = Math.max(0, Math.round(positionSeconds));
  const completed = Boolean(isCompleted || existing?.isCompleted);

  return {
    ...base,
    videoProgress: {
      ...base.videoProgress,
      [videoId]: {
        videoId,
        resetDay,
        lastPositionSeconds: safePosition,
        isCompleted: completed,
        updatedAt: new Date().toISOString(),
      },
    },
  };
}

/**
 * Berechnet den ruhigen, verlustfreien Fortschritt einer Kapitel-Welt.
 * Nimmt bei Pausen oder stillen Tagen niemals ab.
 */
export function calculateWorldProgress(
  world: ChapterWorld,
  lernwelt: LernweltUserState | undefined,
  habits: Habit[],
  items: TimelineItem[]
): WorldProgressSummary {
  const state = lernwelt ?? DEFAULT_LERNWELT_STATE;
  const lessons = world.lessons || [];
  const totalLessonsCount = lessons.length;

  let completedLessonsCount = 0;
  let challengesActiveCount = 0;

  const safeHabits = Array.isArray(habits) ? habits : [];
  const safeItems = Array.isArray(items) ? items : [];

  for (const lesson of lessons) {
    const progress = state.lessonProgress?.[lesson.id];
    if (progress?.isCompleted) {
      completedLessonsCount += 1;
    }

    const adoptedInProgress = Boolean(
      progress?.challengeAdoptedAs ||
        (progress?.experimentCompletedDates && progress.experimentCompletedDates.length > 0)
    );

    const practiceTitle = lesson.practice?.title?.toLowerCase() || '';
    const practiceAction = lesson.practice?.defaultActionText?.toLowerCase() || '';

    const adoptedInHabits = safeHabits.some((h) => {
      if (h.id.includes(lesson.id) || (lesson.practice?.id && h.id.includes(lesson.practice.id))) {
        return true;
      }
      const titleLower = h.title.toLowerCase();
      return (
        (practiceTitle.length > 0 && titleLower.includes(practiceTitle)) ||
        (practiceAction.length > 0 && titleLower.includes(practiceAction))
      );
    });

    const adoptedInItems = safeItems.some((item) => {
      if (
        item.id.includes(lesson.id) ||
        (lesson.practice?.id && item.id.includes(lesson.practice.id))
      ) {
        return true;
      }
      const titleLower = item.title.toLowerCase();
      return (
        (practiceTitle.length > 0 && titleLower.includes(practiceTitle)) ||
        (practiceAction.length > 0 && titleLower.includes(practiceAction))
      );
    });

    if (adoptedInProgress || adoptedInHabits || adoptedInItems) {
      challengesActiveCount += 1;
    }
  }

  const worldTopicIds =
    Array.isArray(world.topicIds) && world.topicIds.length > 0
      ? Array.from(new Set(world.topicIds))
      : Array.from(new Set(lessons.flatMap((l) => l.linkedTopicIds || [])));

  const totalTopicsCount = worldTopicIds.length;
  const collectedSet = new Set(state.collectedTopicIds || []);
  const collectedTopicsCount = worldTopicIds.filter((id) => collectedSet.has(id)).length;

  const summaryLabelDe = `${completedLessonsCount} von ${totalLessonsCount} Lektionen erkundet · ${challengesActiveCount} ${
    challengesActiveCount === 1 ? 'Übung' : 'Übungen'
  } im Alltag · ${collectedTopicsCount} ${
    collectedTopicsCount === 1 ? 'Thema' : 'Themen'
  } in deinem Regal`;

  const summaryLabelEn = `${completedLessonsCount} of ${totalLessonsCount} lessons explored · ${challengesActiveCount} ${
    challengesActiveCount === 1 ? 'practice' : 'practices'
  } in daily life · ${collectedTopicsCount} ${
    collectedTopicsCount === 1 ? 'topic' : 'topics'
  } on your shelf`;

  return {
    completedLessonsCount,
    totalLessonsCount,
    challengesActiveCount,
    collectedTopicsCount,
    totalTopicsCount,
    summaryLabelDe,
    summaryLabelEn,
  };
}
