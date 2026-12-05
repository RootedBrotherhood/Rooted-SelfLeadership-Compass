import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  BookOpen,
  Check,
  Clock,
  Pause,
  Play,
  RotateCcw,
  Shield,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ChapterWorld,
  Habit,
  Language,
  LernweltLesson,
  LessonProgress,
  TimelineItem,
} from '../types';
import {
  getChapterWorldById,
  getKnowledgeTopicById,
} from '../data/lernweltCatalog';
import { RootedSheet } from './RootedSheet';

export interface LernweltLessonPlayerModalProps {
  lesson: LernweltLesson | null;
  world?: ChapterWorld | null;
  progress?: LessonProgress;
  collectedTopicIds: string[];
  existingHabits: Habit[];
  existingTodayItems: TimelineItem[];
  language: Language;
  onClose: () => void;
  onSaveAudioPosition: (lessonId: string, seconds: number) => void;
  onCompleteLesson: (lesson: LernweltLesson, resonanceNote?: string) => void;
  onAdoptChallengeToToday: (
    lesson: LernweltLesson,
    customWhenThen: string,
    useMini: boolean
  ) => void;
  onAdoptChallengeAsRoutine: (
    lesson: LernweltLesson,
    customWhenThen: string,
    anchorMoment: string
  ) => void;
  onLogExperimentDay: (
    lesson: LernweltLesson,
    dateStr: string,
    note?: string
  ) => void;
  onOpenTopic: (topicId: string) => void;
  onOpenBookChapter: (chapterId: string) => void;
}

type CardIndex = 0 | 1 | 2 | 3;
type TimerPreset = 'full' | 'short60' | 'mini30';

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

function getTodayDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatChapterLabel(chapterId: string, isEn: boolean): string {
  const match = chapterId.match(/kapitel-(\d+)/i);
  if (match) {
    return isEn ? `Book Chapter ${match[1]}` : `Buch · Kapitel ${match[1]}`;
  }
  return isEn ? `Book (${chapterId})` : `Buch (${chapterId})`;
}

export const LernweltLessonPlayerModal: React.FC<
  LernweltLessonPlayerModalProps
> = ({
  lesson,
  world,
  progress,
  collectedTopicIds,
  existingHabits,
  existingTodayItems,
  language,
  onClose,
  onSaveAudioPosition,
  onCompleteLesson,
  onAdoptChallengeToToday,
  onAdoptChallengeAsRoutine,
  onLogExperimentDay,
  onOpenTopic,
  onOpenBookChapter,
}) => {
  const isEn = language === 'en';
  const [activeCard, setActiveCard] = useState<CardIndex>(0);
  const [resonanceNote, setResonanceNote] = useState<string>('');

  // Practice Timer State (Card 3)
  const [timerPreset, setTimerPreset] = useState<TimerPreset>('full');
  const [remainingSeconds, setRemainingSeconds] = useState<number>(180);
  const [isTimerRunning, setIsTimerRunning] = useState<boolean>(false);
  const [timerFinished, setTimerFinished] = useState<boolean>(false);

  // When-Then Builder & Adoption State (Card 4)
  const [anchorInput, setAnchorInput] = useState<string>('');
  const [actionInput, setActionInput] = useState<string>('');
  const [useMiniForToday, setUseMiniForToday] = useState<boolean>(false);
  const [experimentNote, setExperimentNote] = useState<string>('');
  const [justAddedToday, setJustAddedToday] = useState<boolean>(false);
  const [justAddedRoutine, setJustAddedRoutine] = useState<boolean>(false);
  const [justLoggedExperiment, setJustLoggedExperiment] =
    useState<boolean>(false);
  const [justCompletedLesson, setJustCompletedLesson] =
    useState<boolean>(false);

  // Audio Player Ref
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const lastSavedAudioSecRef = useRef<number>(0);

  const resolvedWorld = useMemo(() => {
    if (!lesson) return null;
    return world ?? getChapterWorldById(lesson.worldId) ?? null;
  }, [lesson, world]);

  const linkedTopics = useMemo(() => {
    if (!lesson) return [];
    return (lesson.linkedTopicIds || [])
      .map((id) => getKnowledgeTopicById(id))
      .filter((t): t is NonNullable<typeof t> => Boolean(t));
  }, [lesson]);

  const targetTimerSeconds = useMemo(() => {
    if (!lesson) return 180;
    if (timerPreset === 'short60') return 60;
    if (timerPreset === 'mini30') return 30;
    return Math.max(1, lesson.practice.durationMinutes) * 60;
  }, [lesson, timerPreset]);

  // Reset local state when lesson changes
  useEffect(() => {
    if (!lesson) return;
    setActiveCard(0);
    setResonanceNote(progress?.resonanceNote ?? '');
    setTimerPreset('full');
    const fullSecs = Math.max(1, lesson.practice.durationMinutes) * 60;
    setRemainingSeconds(fullSecs);
    setIsTimerRunning(false);
    setTimerFinished(false);
    setAnchorInput(lesson.practice.defaultAnchorMoment || '');
    setActionInput(lesson.practice.defaultActionText || '');
    setUseMiniForToday(false);
    setExperimentNote('');
    setJustAddedToday(false);
    setJustAddedRoutine(false);
    setJustLoggedExperiment(false);
    setJustCompletedLesson(false);
    lastSavedAudioSecRef.current = progress?.lastAudioPositionSeconds ?? 0;
  }, [lesson?.id]);

  // Keep resonance note synced if progress prop updates externally and user hasn't typed
  useEffect(() => {
    if (progress?.resonanceNote && !resonanceNote) {
      setResonanceNote(progress.resonanceNote);
    }
  }, [progress?.resonanceNote]);

  // Update timer duration when preset changes
  useEffect(() => {
    setIsTimerRunning(false);
    setTimerFinished(false);
    setRemainingSeconds(targetTimerSeconds);
  }, [targetTimerSeconds]);

  // Countdown interval
  useEffect(() => {
    if (!isTimerRunning) return;
    const interval = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          setIsTimerRunning(false);
          setTimerFinished(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [isTimerRunning]);

  const todayStr = getTodayDateString();
  const cleanAnchor =
    anchorInput.trim() || lesson?.practice.defaultAnchorMoment || '';
  const cleanAction =
    actionInput.trim() || lesson?.practice.defaultActionText || '';
  const customWhenThen = `Nach ${cleanAnchor} mache ich: ${cleanAction}`;

  // Duplicate checks for Today & Habits
  const isAlreadyInToday = useMemo(() => {
    if (!lesson) return false;
    if (justAddedToday) return true;
    const safeItems = Array.isArray(existingTodayItems)
      ? existingTodayItems
      : [];
    const practiceTitleLower = lesson.practice.title.toLowerCase();
    const defaultActionLower = lesson.practice.defaultActionText.toLowerCase();
    const miniLower = lesson.practice.miniVersion.toLowerCase();

    return safeItems.some((item) => {
      if (item.date !== todayStr) return false;
      if (
        item.id.includes(lesson.id) ||
        item.id.includes(lesson.practice.id)
      ) {
        return true;
      }
      const titleLower = item.title.toLowerCase();
      return (
        (practiceTitleLower.length > 0 &&
          titleLower.includes(practiceTitleLower)) ||
        (defaultActionLower.length > 0 &&
          titleLower.includes(defaultActionLower)) ||
        (miniLower.length > 0 && titleLower.includes(miniLower)) ||
        titleLower.includes(customWhenThen.toLowerCase())
      );
    });
  }, [existingTodayItems, justAddedToday, lesson, todayStr, customWhenThen]);

  const isAlreadyRoutine = useMemo(() => {
    if (!lesson) return false;
    if (justAddedRoutine || progress?.challengeAdoptedAs === 'routine') {
      return true;
    }
    const safeHabits = Array.isArray(existingHabits) ? existingHabits : [];
    const practiceTitleLower = lesson.practice.title.toLowerCase();
    const defaultActionLower = lesson.practice.defaultActionText.toLowerCase();

    return safeHabits.some((habit) => {
      if (
        habit.id.includes(lesson.id) ||
        habit.id.includes(lesson.practice.id)
      ) {
        return true;
      }
      const titleLower = habit.title.toLowerCase();
      return (
        (practiceTitleLower.length > 0 &&
          titleLower.includes(practiceTitleLower)) ||
        (defaultActionLower.length > 0 &&
          titleLower.includes(defaultActionLower)) ||
        titleLower === cleanAction.toLowerCase() ||
        titleLower === customWhenThen.toLowerCase()
      );
    });
  }, [
    existingHabits,
    justAddedRoutine,
    progress?.challengeAdoptedAs,
    lesson,
    cleanAction,
    customWhenThen,
  ]);

  const experimentCompletedDates = useMemo(() => {
    const baseDates = Array.isArray(progress?.experimentCompletedDates)
      ? progress!.experimentCompletedDates!
      : [];
    if (justLoggedExperiment && !baseDates.includes(todayStr)) {
      return [...baseDates, todayStr];
    }
    return baseDates;
  }, [progress?.experimentCompletedDates, justLoggedExperiment, todayStr]);

  if (!lesson) {
    return null;
  }

  const isTodayLoggedInExperiment =
    experimentCompletedDates.includes(todayStr);

  const isLessonCompleted = Boolean(
    progress?.isCompleted || justCompletedLesson
  );

  const cardSteps: { index: CardIndex; label: string; shortLabel: string }[] = [
    {
      index: 0,
      label: isEn ? '1. Entry & Impulse' : '1. Einstieg & Impuls',
      shortLabel: isEn ? '1. Impulse' : '1. Impuls',
    },
    {
      index: 1,
      label: isEn ? '2. Resonance Check' : '2. Resonanz-Check',
      shortLabel: isEn ? '2. Resonance' : '2. Resonanz',
    },
    {
      index: 2,
      label: isEn ? '3. Practice & Timer' : '3. Übung & Timer',
      shortLabel: isEn ? '3. Practice' : '3. Übung',
    },
    {
      index: 3,
      label: isEn ? '4. Daily Anchor & Close' : '4. Alltags-Anker & Abschluss',
      shortLabel: isEn ? '4. Anchor' : '4. Anker',
    },
  ];

  const handleAudioLoadedMetadata = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    const savedPos = progress?.lastAudioPositionSeconds ?? 0;
    if (savedPos > 0 && savedPos < audioEl.duration - 2) {
      audioEl.currentTime = savedPos;
    }
  };

  const handleAudioTimeUpdate = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    const currentSec = Math.floor(audioEl.currentTime);
    if (Math.abs(currentSec - lastSavedAudioSecRef.current) >= 5) {
      lastSavedAudioSecRef.current = currentSec;
      onSaveAudioPosition(lesson.id, currentSec);
    }
  };

  const handleAudioPause = () => {
    const audioEl = audioRef.current;
    if (!audioEl) return;
    const currentSec = Math.floor(audioEl.currentTime);
    lastSavedAudioSecRef.current = currentSec;
    onSaveAudioPosition(lesson.id, currentSec);
  };

  const handleAdoptToToday = () => {
    if (isAlreadyInToday) return;
    onAdoptChallengeToToday(lesson, customWhenThen, useMiniForToday);
    setJustAddedToday(true);
  };

  const handleAdoptAsRoutine = () => {
    if (isAlreadyRoutine) return;
    onAdoptChallengeAsRoutine(lesson, customWhenThen, cleanAnchor);
    setJustAddedRoutine(true);
  };

  const handleLogExperiment = () => {
    if (isTodayLoggedInExperiment) return;
    onLogExperimentDay(
      lesson,
      todayStr,
      experimentNote.trim() || undefined
    );
    setJustLoggedExperiment(true);
  };

  const handleCompleteAndCollect = () => {
    onCompleteLesson(lesson, resonanceNote.trim() || undefined);
    setJustCompletedLesson(true);
    onClose();
  };

  const handleCompleteWithoutChallenge = () => {
    onCompleteLesson(lesson, resonanceNote.trim() || undefined);
    setJustCompletedLesson(true);
    onClose();
  };

  const timerProgressPercent =
    targetTimerSeconds > 0
      ? Math.min(
          100,
          Math.max(
            0,
            ((targetTimerSeconds - remainingSeconds) / targetTimerSeconds) * 100
          )
        )
      : 0;

  const defaultSafetyChecklist = [
    'Einladung statt Zwang: Augen offen oder geschlossen halten.',
    'Alternativ-Anker: Fußsohlen auf dem Boden oder Raumgeräusche wahrnehmen.',
    'Bei Unwohlsein oder Schwindel jederzeit zum natürlichen Atem zurückkehren.',
  ];

  const safetyItems =
    lesson.safetyChecklist && lesson.safetyChecklist.length > 0
      ? lesson.safetyChecklist
      : defaultSafetyChecklist;

  return (
    <RootedSheet
      ariaLabel={isEn ? 'Lesson player' : 'Lektions-Player'}
      onClose={onClose}
    >
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/60 p-3 sm:p-6 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="lernwelt-lesson-modal-title"
    >
      <div className="relative flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-stone-200/80 bg-[#FAF8F5] text-stone-800 shadow-2xl dark:border-stone-800 dark:bg-stone-900 dark:text-stone-100">
        {/* Header Metadata Bar */}
        <div className="border-b border-stone-200/80 bg-white/80 px-5 py-4 dark:border-stone-800 dark:bg-stone-900/90">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2 text-xs font-medium text-stone-500 dark:text-stone-400">
                {resolvedWorld && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-0.5 text-stone-700 dark:bg-stone-800 dark:text-stone-300">
                    <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    {resolvedWorld.title}
                  </span>
                )}
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Clock className="h-3.5 w-3.5" />
                  {lesson.durationMinutes} Min.
                </span>
                <span className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300">
                  {lesson.audioUrl
                    ? isEn
                      ? 'Text + Audio Impulse'
                      : 'Text + Audio-Impuls'
                    : isEn
                    ? 'Text + Practice'
                    : 'Text + Übung'}
                </span>
                {isLessonCompleted && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100/80 px-2.5 py-0.5 text-emerald-900 dark:bg-emerald-900/40 dark:text-emerald-200">
                    <BookmarkCheck className="h-3.5 w-3.5" />
                    {isEn ? 'Explored' : 'Erkundet'}
                  </span>
                )}
              </div>

              <h2
                id="lernwelt-lesson-modal-title"
                className="mt-2 font-serif text-xl font-semibold tracking-tight text-stone-900 sm:text-2xl dark:text-stone-100"
              >
                {lesson.title}
              </h2>
              <p className="mt-0.5 text-sm text-stone-600 dark:text-stone-400">
                {lesson.subtitle}
              </p>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="rounded-full p-2 text-stone-500 transition-colors hover:bg-stone-100 hover:text-stone-800 dark:text-stone-400 dark:hover:bg-stone-800 dark:hover:text-stone-200"
              aria-label={isEn ? 'Close lesson' : 'Lektion schließen'}
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* 4-Card Staged Disclosure Switcher */}
          <div
            className="mt-4 grid grid-cols-2 gap-1.5 sm:grid-cols-4"
            role="tablist"
            aria-label={isEn ? 'Lesson steps' : 'Lektions-Schritte'}
          >
            {cardSteps.map((step) => {
              const isActive = activeCard === step.index;
              const isPast = activeCard > step.index;
              return (
                <button
                  key={step.index}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveCard(step.index)}
                  className={`flex items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-medium transition-all ${
                    isActive
                      ? 'bg-emerald-800 text-white shadow-sm dark:bg-emerald-700'
                      : isPast
                      ? 'bg-emerald-50/90 text-emerald-900 hover:bg-emerald-100/80 dark:bg-emerald-950/40 dark:text-emerald-300'
                      : 'bg-stone-100 text-stone-600 hover:bg-stone-200/70 dark:bg-stone-800 dark:text-stone-400 dark:hover:bg-stone-700'
                  }`}
                >
                  {isPast && <Check className="h-3.5 w-3.5 shrink-0" />}
                  <span className="truncate">{step.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Scrollable Card Content Area */}
        <div className="flex-1 overflow-y-auto px-5 py-6 sm:px-8">
          {/* KARTE 1: Einstieg & Impuls */}
          {activeCard === 0 && (
            <div className="space-y-6">
              {/* Highlighted Calm Everyday Entry Box */}
              <div className="rounded-2xl border border-amber-200/70 bg-amber-50/60 p-4 sm:p-5 dark:border-amber-900/40 dark:bg-amber-950/20">
                <div className="mb-1.5 flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-amber-900/80 dark:text-amber-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isEn ? 'Everyday Moment' : 'Mitten im Alltag'}
                </div>
                <p className="text-sm leading-relaxed text-stone-800 sm:text-base dark:text-stone-200">
                  {lesson.everydayEntry}
                </p>
              </div>

              {/* Optional Audio Player OR Calm Non-Blocking Badge */}
              {lesson.audioUrl ? (
                <div className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-800/60">
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-800 dark:text-emerald-300">
                      <Play className="h-3.5 w-3.5" />
                      {isEn
                        ? 'Audio Impulse (optional companion)'
                        : 'Audio-Impuls (optional zum Anhören)'}
                    </span>
                    {progress?.lastAudioPositionSeconds ? (
                      <span className="text-xs text-stone-500 dark:text-stone-400">
                        {isEn ? 'Saved position:' : 'Gespeicherte Position:'}{' '}
                        {formatSeconds(progress.lastAudioPositionSeconds)}
                      </span>
                    ) : null}
                  </div>
                  <audio
                    ref={audioRef}
                    controls
                    preload="metadata"
                    src={lesson.audioUrl}
                    onLoadedMetadata={handleAudioLoadedMetadata}
                    onTimeUpdate={handleAudioTimeUpdate}
                    onPause={handleAudioPause}
                    className="w-full"
                  />
                  <p className="mt-2 text-[11px] text-stone-500 dark:text-stone-400">
                    {isEn
                      ? 'Hosted on Supabase Storage (EU) · Playback position is saved strictly in your personal app profile.'
                      : 'Bereitgestellt über Supabase Storage (EU) · Deine Hörposition wird ausschließlich in deinem persönlichen App-Profil gespeichert.'}
                  </p>
                </div>
              ) : (
                <div className="flex items-center justify-between rounded-xl border border-stone-200/80 bg-stone-100/70 px-4 py-2.5 text-xs text-stone-600 dark:border-stone-800 dark:bg-stone-800/40 dark:text-stone-400">
                  <span className="inline-flex items-center gap-1.5 font-medium">
                    <BookOpen className="h-3.5 w-3.5 text-stone-500" />
                    {isEn
                      ? 'Reading Impulse (Audio recording follows)'
                      : 'Lese-Impuls (Audio-Aufnahme folgt)'}
                  </span>
                  <span className="text-[11px] text-stone-500">
                    {isEn ? 'Fully accessible as text' : 'Vollständig als Text erlebbar'}
                  </span>
                </div>
              )}

              {/* Core Teaching in Clean Serif Typography */}
              <div className="space-y-4 rounded-2xl border border-stone-200/70 bg-white p-5 sm:p-6 shadow-sm dark:border-stone-800 dark:bg-stone-800/40">
                {lesson.coreTeaching
                  .split('\n\n')
                  .map((paragraph, idx) => (
                    <p
                      key={idx}
                      className="font-serif text-base leading-relaxed text-stone-800 sm:text-[17px] sm:leading-8 dark:text-stone-200"
                    >
                      {paragraph}
                    </p>
                  ))}
              </div>

              {/* Optional Pull Quote */}
              {lesson.pullQuote && (
                <blockquote className="rounded-2xl border-l-4 border-emerald-700 bg-emerald-50/50 px-5 py-4 font-serif text-base italic leading-relaxed text-stone-800 dark:border-emerald-500 dark:bg-emerald-950/20 dark:text-stone-200">
                  „{lesson.pullQuote}“
                </blockquote>
              )}

              {/* Source Book Chapter Link & Linked Knowledge Topics */}
              <div className="rounded-2xl border border-stone-200/80 bg-white p-4 dark:border-stone-800 dark:bg-stone-800/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {isEn
                        ? 'Depth & Knowledge Anchors'
                        : 'Vertiefung im Buch & Wissens-Regal'}
                    </div>
                    <p className="mt-0.5 text-xs text-stone-600 dark:text-stone-400">
                      {isEn
                        ? 'Open the source chapter or inspect linked glossary topics at any time.'
                        : 'Du kannst jederzeit ins zugehörige Buchkapitel oder in die verknüpften Lexikon-Artikel springen.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onOpenBookChapter(lesson.sourceChapterId)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-stone-50 px-3 py-1.5 text-xs font-medium text-stone-800 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-200 dark:hover:bg-stone-700"
                  >
                    <BookOpen className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                    {formatChapterLabel(lesson.sourceChapterId, isEn)}
                  </button>
                </div>

                {linkedTopics.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 border-t border-stone-100 pt-3 dark:border-stone-800">
                    {linkedTopics.map((topic) => {
                      const isCollected = collectedTopicIds.includes(topic.id);
                      return (
                        <button
                          key={topic.id}
                          type="button"
                          onClick={() => onOpenTopic(topic.id)}
                          className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-stone-50 px-3 py-1 text-xs font-medium text-stone-700 transition-colors hover:border-emerald-600/50 hover:bg-emerald-50/50 hover:text-emerald-900 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:border-emerald-500/50"
                        >
                          {isCollected ? (
                            <BookmarkCheck className="h-3.5 w-3.5 text-emerald-700 dark:text-emerald-400" />
                          ) : (
                            <BookOpen className="h-3.5 w-3.5 text-stone-400" />
                          )}
                          <span>{topic.title}</span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* KARTE 2: Resonanz-Check */}
          {activeCard === 1 && (
            <div className="space-y-6">
              <div className="rounded-2xl border border-stone-200/90 bg-white p-6 shadow-sm dark:border-stone-800 dark:bg-stone-800/50">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-300">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isEn
                    ? 'Calm Resonance Question (No Quiz)'
                    : 'Ruhige Resonanz-Frage (Kein Quiz, kein Richtig oder Falsch)'}
                </div>

                <h3 className="mt-4 font-serif text-lg font-medium leading-relaxed text-stone-900 sm:text-xl dark:text-stone-100">
                  {lesson.resonanceQuestion}
                </h3>

                <p className="mt-2 text-xs leading-relaxed text-stone-500 dark:text-stone-400">
                  {isEn
                    ? 'Let this question resonate for a moment. If you like, jot down a brief thought for yourself — or leave the field empty and move on to the practice.'
                    : 'Lass diese Frage kurz in dir nachklingen. Wenn du möchtest, halte einen kurzen Satz für dich fest – oder lass das Feld frei und geh direkt weiter zur Übung.'}
                </p>

                <div className="mt-4">
                  <label
                    htmlFor="lesson-resonance-note"
                    className="sr-only"
                  >
                    {isEn
                      ? 'Your thought (optional)'
                      : 'Dein Gedanke dazu (optional)'}
                  </label>
                  <textarea
                    id="lesson-resonance-note"
                    rows={4}
                    value={resonanceNote}
                    onChange={(e) => setResonanceNote(e.target.value)}
                    placeholder={
                      isEn
                        ? 'Your thought on this (optional)...'
                        : 'Dein Gedanke dazu (optional)...'
                    }
                    className="w-full rounded-xl border border-stone-200 bg-stone-50/70 p-3.5 text-sm text-stone-800 placeholder-stone-400 focus:border-emerald-700 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-900/60 dark:text-stone-100 dark:focus:border-emerald-500"
                  />
                </div>
              </div>
            </div>
          )}

          {/* KARTE 3: Übung & Timer (1–5 Min.) */}
          {activeCard === 2 && (
            <div className="space-y-6">
              {/* Practice Instructions Card */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm dark:border-stone-800 dark:bg-stone-800/50">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <Clock className="h-3.5 w-3.5" />
                    {lesson.practice.durationMinutes} Min.{' '}
                    {isEn ? 'Practice' : 'Praxis-Übung'}
                  </span>
                  <span className="text-xs text-stone-500 dark:text-stone-400">
                    {isEn
                      ? 'Directly experiential right now'
                      : 'Direkt hier im Raum erlebbar'}
                  </span>
                </div>

                <h3 className="mt-3 font-serif text-lg font-semibold text-stone-900 sm:text-xl dark:text-stone-100">
                  {lesson.practice.title}
                </h3>

                <p className="mt-2.5 text-sm leading-relaxed text-stone-700 sm:text-base dark:text-stone-300">
                  {lesson.practice.instructions}
                </p>

                {/* Interactive Practice Timer */}
                <div className="mt-6 rounded-2xl border border-stone-200/80 bg-[#FAF8F5] p-4 sm:p-5 dark:border-stone-700/80 dark:bg-stone-900/70">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold uppercase tracking-wider text-stone-500 dark:text-stone-400">
                      {isEn
                        ? 'Choose Your Duration Today'
                        : 'Wähle deine Dauer für heute'}
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTimerPreset('full')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          timerPreset === 'full'
                            ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                            : 'bg-white text-stone-600 hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        {lesson.practice.durationMinutes} Min.{' '}
                        {isEn ? 'Full' : 'Vollversion'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimerPreset('short60')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          timerPreset === 'short60'
                            ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                            : 'bg-white text-stone-600 hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        60 Sek. {isEn ? 'Short' : 'Kurz-Variante'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setTimerPreset('mini30')}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          timerPreset === 'mini30'
                            ? 'bg-emerald-800 text-white dark:bg-emerald-700'
                            : 'bg-white text-stone-600 hover:bg-stone-100 dark:bg-stone-800 dark:text-stone-300'
                        }`}
                      >
                        30 Sek. Mini-Version
                      </button>
                    </div>
                  </div>

                  {timerPreset === 'mini30' && (
                    <div className="mt-3 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3.5 py-2.5 text-xs text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/30 dark:text-emerald-200">
                      <span className="font-semibold">
                        {isEn ? '30s Mini-Version:' : '30-Sek.-Mini-Version:'}
                      </span>{' '}
                      {lesson.practice.miniVersion}
                    </div>
                  )}

                  <div className="mt-5 flex flex-col items-center justify-between gap-4 sm:flex-row">
                    <div className="flex items-baseline gap-3">
                      <span
                        className="font-mono text-4xl font-semibold tracking-tight text-stone-900 sm:text-5xl dark:text-stone-100"
                        aria-live="polite"
                      >
                        {formatSeconds(remainingSeconds)}
                      </span>
                      {timerFinished && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-900 dark:bg-emerald-900/50 dark:text-emerald-200">
                          <Check className="h-3.5 w-3.5" />
                          {isEn
                            ? 'Practice time completed'
                            : 'Übungszeit ruhig abgeschlossen'}
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          if (remainingSeconds === 0) {
                            setRemainingSeconds(targetTimerSeconds);
                            setTimerFinished(false);
                          }
                          setIsTimerRunning((prev) => !prev);
                        }}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-800 px-4 py-2.5 text-sm font-medium text-white shadow-sm transition-colors hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                      >
                        {isTimerRunning ? (
                          <>
                            <Pause className="h-4 w-4" />
                            {isEn ? 'Pause' : 'Pause'}
                          </>
                        ) : (
                          <>
                            <Play className="h-4 w-4" />
                            {remainingSeconds < targetTimerSeconds &&
                            remainingSeconds > 0
                              ? isEn
                                ? 'Resume'
                                : 'Weiter'
                              : isEn
                              ? 'Start Timer'
                              : 'Timer starten'}
                          </>
                        )}
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          setIsTimerRunning(false);
                          setTimerFinished(false);
                          setRemainingSeconds(targetTimerSeconds);
                        }}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-stone-300 bg-white px-3 py-2.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                        aria-label={
                          isEn ? 'Reset timer' : 'Timer zurücksetzen'
                        }
                      >
                        <RotateCcw className="h-4 w-4" />
                        {isEn ? 'Reset' : 'Reset'}
                      </button>
                    </div>
                  </div>

                  {/* Subtle Progress Bar */}
                  <div className="mt-4 h-1.5 w-full overflow-hidden rounded-full bg-stone-200 dark:bg-stone-800">
                    <div
                      className="h-full rounded-full bg-emerald-700 transition-all duration-300 dark:bg-emerald-500"
                      style={{ width: `${timerProgressPercent}%` }}
                    />
                  </div>
                </div>
              </div>

              {/* Mandatory Trauma-Sensitive & HWG Safety Box */}
              <div className="rounded-2xl border border-amber-300/80 bg-amber-50/70 p-4 sm:p-5 dark:border-amber-800/60 dark:bg-amber-950/25">
                <div className="flex items-start gap-3">
                  <Shield className="mt-0.5 h-5 w-5 shrink-0 text-amber-800 dark:text-amber-400" />
                  <div className="space-y-2 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                    <div className="font-semibold text-amber-950 dark:text-amber-200">
                      {isEn
                        ? 'Trauma-Sensitive Practice & Safety Notice (Invitation, Never Compulsion)'
                        : 'Sicherheit & Selbstfürsorge: Einladung statt Zwang'}
                    </div>
                    {lesson.practice.safetyNotice && (
                      <p className="text-stone-700 dark:text-stone-300">
                        {lesson.practice.safetyNotice}
                      </p>
                    )}
                    <p className="text-stone-700 dark:text-stone-300">
                      Einladung statt Zwang: Augen offen oder geschlossen halten.
                      Alternativ-Anker: Fußsohlen auf dem Boden oder
                      Raumgeräusche wahrnehmen. Bei Unwohlsein oder Schwindel
                      jederzeit zum natürlichen Atem zurückkehren.
                    </p>
                    <ul className="mt-1.5 space-y-1 text-stone-600 dark:text-stone-400">
                      {safetyItems.map((item, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-800 dark:text-amber-400" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* KARTE 4: Alltags-Anker & Abschluss (Issue #27) */}
          {activeCard === 3 && (
            <div className="space-y-6">
              {/* Editable When-Then Builder */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm dark:border-stone-800 dark:bg-stone-800/50">
                <div className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-400">
                  <Sparkles className="h-3.5 w-3.5" />
                  {isEn
                    ? 'When-Then Daily Bridge (Implementation Intention)'
                    : 'Wenn-Dann-Brücke in deinen Alltag'}
                </div>
                <p className="mt-1 text-xs text-stone-600 dark:text-stone-400">
                  {isEn
                    ? 'Adapt the anchor moment and micro-action to your real day, or keep the suggestion below.'
                    : 'Passe den Auslöser-Moment und die Handlung an deinen echten Tag an – oder übernimm den Vorschlag direkt.'}
                </p>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="when-anchor-input"
                      className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                    >
                      {isEn ? 'After / When ...' : 'Nach ... (Anker-Moment)'}
                    </label>
                    <input
                      id="when-anchor-input"
                      type="text"
                      value={anchorInput}
                      onChange={(e) => setAnchorInput(e.target.value)}
                      placeholder={lesson.practice.defaultAnchorMoment}
                      className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 focus:border-emerald-700 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    />
                  </div>
                  <div>
                    <label
                      htmlFor="then-action-input"
                      className="block text-xs font-medium text-stone-700 dark:text-stone-300"
                    >
                      {isEn ? 'I will ...' : 'mache ich ... (Handlung)'}
                    </label>
                    <input
                      id="then-action-input"
                      type="text"
                      value={actionInput}
                      onChange={(e) => setActionInput(e.target.value)}
                      placeholder={lesson.practice.defaultActionText}
                      className="mt-1 w-full rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-sm text-stone-800 focus:border-emerald-700 focus:bg-white focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    />
                  </div>
                </div>

                {/* Live When-Then Preview */}
                <div className="mt-4 rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-3.5 dark:border-emerald-900/50 dark:bg-emerald-950/30">
                  <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800 dark:text-emerald-300">
                    {isEn ? 'Your Formula:' : 'Deine Wenn-Dann-Formel:'}
                  </div>
                  <p className="mt-1 font-serif text-sm font-medium text-stone-900 sm:text-base dark:text-stone-100">
                    „Nach {cleanAnchor} mache ich {cleanAction}.“
                  </p>
                </div>

                {/* Prominent <= 30s Mini-Version */}
                <div className="mt-3 rounded-xl border border-amber-200/80 bg-amber-50/60 p-3.5 dark:border-amber-900/50 dark:bg-amber-950/20">
                  <div className="flex flex-wrap items-center justify-between gap-1">
                    <span className="text-xs font-semibold text-amber-950 dark:text-amber-200">
                      {isEn
                        ? '≤ 30s Mini-Version for Full or Heavy Days:'
                        : '≤ 30 Sek. Mini-Version für volle oder schwere Tage:'}
                    </span>
                    <span className="text-[11px] font-medium text-amber-800 dark:text-amber-300">
                      {isEn
                        ? 'On heavy days, the Mini-Version counts 100% as presence'
                        : 'An schweren Tagen zählt die Mini-Version voll als präsent'}
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-stone-800 dark:text-stone-200">
                    {lesson.practice.miniVersion}
                  </p>
                </div>
              </div>

              {/* Voluntary Adoption Paths (Today Flow & Recurring Routine) */}
              <div className="grid gap-4 sm:grid-cols-2">
                {/* Path 1: Adopt to Today Flow */}
                <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-800/50">
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {isEn
                        ? 'Option 1: One-Time Step for Today'
                        : 'Option 1: Einmalig für heute erproben'}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                      {isEn
                        ? 'Places this impulse into your Today timeline without creating a permanent routine.'
                        : 'Legt den Impuls als einzelnen Schritt in deinen heutigen Tag – ohne dauerhafte Routine.'}
                    </p>

                    <div className="mt-3 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setUseMiniForToday(false)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          !useMiniForToday
                            ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-900'
                            : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                        }`}
                      >
                        {isEn ? 'Full Version' : 'Vollversion'} (
                        {lesson.practice.durationMinutes} Min.)
                      </button>
                      <button
                        type="button"
                        onClick={() => setUseMiniForToday(true)}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium transition-colors ${
                          useMiniForToday
                            ? 'bg-stone-800 text-white dark:bg-stone-200 dark:text-stone-900'
                            : 'bg-stone-100 text-stone-600 dark:bg-stone-800 dark:text-stone-400'
                        }`}
                      >
                        {isEn ? '≤ 30s Mini-Version' : '≤ 30 Sek. Mini-Version'}
                      </button>
                    </div>
                  </div>

                  <button
                    type="button"
                    disabled={isAlreadyInToday}
                    onClick={handleAdoptToToday}
                    className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isAlreadyInToday
                        ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border border-emerald-700 bg-white text-emerald-800 hover:bg-emerald-50 dark:border-emerald-600 dark:bg-stone-900 dark:text-emerald-300 dark:hover:bg-emerald-950/40'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    {isAlreadyInToday
                      ? isEn
                        ? 'Already in Today’s Flow'
                        : 'Bereits im heutigen Flow aktiv'
                      : isEn
                      ? 'Adopt into Today’s Flow'
                      : 'In den heutigen Flow übernehmen'}
                  </button>
                </div>

                {/* Path 2: Establish as Routine */}
                <div className="flex flex-col justify-between rounded-2xl border border-stone-200 bg-white p-4 shadow-sm dark:border-stone-800 dark:bg-stone-800/50">
                  <div>
                    <h4 className="text-sm font-semibold text-stone-900 dark:text-stone-100">
                      {isEn
                        ? 'Option 2: Establish as Routine'
                        : 'Option 2: Als Routine etablieren'}
                    </h4>
                    <p className="mt-1 text-xs leading-relaxed text-stone-600 dark:text-stone-400">
                      {isEn
                        ? 'Creates a recurring habit with your anchor moment and automatic ≤ 30s Mini-Version.'
                        : 'Verankert die Übung samt Anker-Moment und 30-Sekunden-Mini-Version in deinen Routinen.'}
                    </p>
                  </div>

                  <button
                    type="button"
                    disabled={isAlreadyRoutine}
                    onClick={handleAdoptAsRoutine}
                    className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold transition-colors ${
                      isAlreadyRoutine
                        ? 'cursor-default border border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/50 dark:bg-emerald-950/40 dark:text-emerald-300'
                        : 'border border-stone-300 bg-stone-50 text-stone-800 hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-900 dark:text-stone-200 dark:hover:bg-stone-800'
                    }`}
                  >
                    <Check className="h-4 w-4" />
                    {isAlreadyRoutine
                      ? isEn
                        ? 'Already active in your routines'
                        : 'Bereits in deinen Routinen aktiv'
                      : isEn
                      ? 'Establish as Routine'
                      : 'Als Routine etablieren'}
                  </button>
                </div>
              </div>

              {/* Optional 7-Day Experiment Tracker (e.g. Lesson 4: 3 freely chosen days in 7 days) */}
              {lesson.practice.experimentDaysTarget && (
                <div className="rounded-2xl border border-emerald-300/80 bg-emerald-50/50 p-5 dark:border-emerald-800/60 dark:bg-emerald-950/25">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-900 dark:text-emerald-300">
                        <Sparkles className="h-3.5 w-3.5" />
                        {isEn
                          ? `7-Day Breathing Experiment — ${lesson.practice.experimentDaysTarget} freely chosen days`
                          : `7-Tage-Atmungs-Experiment — ${lesson.practice.experimentDaysTarget} frei wählbare Tage`}
                      </span>
                      <p className="mt-1 text-xs text-stone-700 dark:text-stone-300">
                        {isEn
                          ? 'No streak pressure: choose any 3 days this week. Both the full practice and the 30s Mini-Version count.'
                          : 'Ohne Streak-Zwang: Wähle 3 beliebige Tage in einer Woche. Sowohl die Vollversion als auch die 30-Sekunden-Mini-Version zählen voll.'}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-emerald-900 shadow-sm dark:bg-stone-900 dark:text-emerald-300">
                      {experimentCompletedDates.length} /{' '}
                      {lesson.practice.experimentDaysTarget}{' '}
                      {isEn ? 'days practiced' : 'Tage geübt'}
                    </span>
                  </div>

                  {/* Visual Day Slots */}
                  <div className="mt-3 flex flex-wrap gap-2">
                    {Array.from({
                      length: lesson.practice.experimentDaysTarget,
                    }).map((_, idx) => {
                      const dateAtSlot = experimentCompletedDates[idx];
                      return (
                        <div
                          key={idx}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium ${
                            dateAtSlot
                              ? 'border-emerald-600/40 bg-emerald-100/80 text-emerald-950 dark:border-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200'
                              : 'border-stone-200 bg-white/80 text-stone-500 dark:border-stone-700 dark:bg-stone-900/50 dark:text-stone-400'
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                          <span>
                            {dateAtSlot
                              ? `${isEn ? 'Day' : 'Tag'} ${idx + 1} (${dateAtSlot})`
                              : `${isEn ? 'Free Day' : 'Freier Tag'} ${idx + 1}`}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="mt-3 flex flex-col gap-2 sm:flex-row">
                    <input
                      type="text"
                      value={experimentNote}
                      onChange={(e) => setExperimentNote(e.target.value)}
                      placeholder={
                        isEn
                          ? 'Brief observation today (optional)...'
                          : 'Kurze Beobachtung zu heute (optional)...'
                      }
                      className="flex-1 rounded-xl border border-stone-200 bg-white px-3 py-2 text-xs text-stone-800 placeholder-stone-400 focus:border-emerald-700 focus:outline-none dark:border-stone-700 dark:bg-stone-900 dark:text-stone-100"
                    />
                    <button
                      type="button"
                      disabled={isTodayLoggedInExperiment}
                      onClick={handleLogExperiment}
                      className={`inline-flex items-center justify-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                        isTodayLoggedInExperiment
                          ? 'cursor-default bg-emerald-200/70 text-emerald-950 dark:bg-emerald-900/60 dark:text-emerald-200'
                          : 'bg-emerald-800 text-white hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5" />
                      {isTodayLoggedInExperiment
                        ? isEn
                          ? 'Counted for today in the 7-day experiment'
                          : 'Heute bereits für das 7-Tage-Experiment gezählt'
                        : isEn
                        ? 'Count today for the 7-day experiment (Full or Mini)'
                        : 'Heute für das 7-Tage-Experiment zählen (Voll oder Mini-Version)'}
                    </button>
                  </div>
                </div>
              )}

              {/* Topic Shelf Collection Preview & Guilt-Free Completion */}
              <div className="rounded-2xl border border-stone-200 bg-white p-5 dark:border-stone-800 dark:bg-stone-800/50">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-stone-600 dark:text-stone-300">
                  <BookmarkCheck className="h-4 w-4 text-emerald-700 dark:text-emerald-400" />
                  {isEn
                    ? 'Collected on Your Knowledge Shelf Upon Completion'
                    : 'Wird beim Abschließen in deinem Wissens-Regal gesammelt'}
                </div>

                {linkedTopics.length > 0 && (
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {linkedTopics.map((topic) => (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => onOpenTopic(topic.id)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50/70 px-3 py-1 text-xs font-medium text-emerald-900 transition-colors hover:bg-emerald-100 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                      >
                        <BookmarkCheck className="h-3.5 w-3.5" />
                        <span>{topic.title}</span>
                        <span className="text-[10px] opacity-75">
                          ({isEn ? 'On your shelf' : 'In deinem Regal gesammelt'})
                        </span>
                      </button>
                    ))}
                  </div>
                )}

                <div className="mt-5 flex flex-col gap-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="button"
                    onClick={handleCompleteWithoutChallenge}
                    className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-stone-300 bg-white px-4 py-2.5 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300 dark:hover:bg-stone-700"
                  >
                    {isEn
                      ? 'Complete Without Challenge'
                      : 'Ohne Challenge abschließen'}
                  </button>

                  <button
                    type="button"
                    onClick={handleCompleteAndCollect}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600"
                  >
                    <BookmarkCheck className="h-4 w-4" />
                    {isEn
                      ? 'Complete Lesson & Collect on Shelf'
                      : 'Lektion abschließen & im Regal sammeln'}
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation Bar */}
        <div className="flex items-center justify-between border-t border-stone-200/80 bg-white/90 px-5 py-3.5 dark:border-stone-800 dark:bg-stone-900/90">
          <button
            type="button"
            disabled={activeCard === 0}
            onClick={() =>
              setActiveCard((prev) => Math.max(0, prev - 1) as CardIndex)
            }
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-white px-3.5 py-2 text-xs font-medium text-stone-700 transition-colors hover:bg-stone-100 disabled:cursor-not-allowed disabled:opacity-40 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300"
          >
            <ArrowLeft className="h-4 w-4" />
            {isEn ? 'Previous Card' : 'Vorherige Karte'}
          </button>

          <span className="text-xs text-stone-500 dark:text-stone-400">
            {isEn
              ? `Card ${activeCard + 1} of 4`
              : `Karte ${activeCard + 1} von 4`}
          </span>

          {activeCard < 3 ? (
            <button
              type="button"
              onClick={() =>
                setActiveCard((prev) => Math.min(3, prev + 1) as CardIndex)
              }
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              {isEn ? 'Next Card' : 'Nächste Karte'}
              <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleCompleteAndCollect}
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-800 px-4 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-emerald-900 dark:bg-emerald-700 dark:hover:bg-emerald-600"
            >
              <Check className="h-4 w-4" />
              {isEn ? 'Complete Lesson' : 'Lektion abschließen'}
            </button>
          )}
        </div>
      </div>
    </div>
    </RootedSheet>
  );
};

export default LernweltLessonPlayerModal;
