import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  BookOpen,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  FileText,
  Film,
  Headphones,
  Info,
  Layers,
  Play,
  PlayCircle,
  Search,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  ChapterWorld,
  Habit,
  KnowledgeTopic,
  Language,
  LernweltLesson,
  LernweltUserState,
  ResetVideoLesson,
  TimelineItem,
} from '../types';
import {
  ALL_LERNWELT_LESSONS,
  CHAPTER_WORLDS,
  getChapterWorldById,
  getKnowledgeTopicById,
  getLessonById,
  KNOWLEDGE_TOPICS,
  PILOT_MEDITATION_WORLD_ID,
  RESET_VIDEO_LESSONS,
} from '../data/lernweltCatalog';
import { calculateWorldProgress } from '../utils/lernweltProgress';
import type { SupabaseSettings } from '../types';
import { StartHereList } from './RootedVideoSections';

export interface LernweltViewProps {
  lernweltState: LernweltUserState;
  habits: Habit[];
  todayItems: TimelineItem[];
  resetCurrentDay?: number;
  supabaseSettings?: SupabaseSettings;
  language: Language;
  initialSubView?: 'home' | 'path' | 'lexikon' | 'videos';
  initialTopicId?: string | null;
  initialVideoDay?: number | null;
  onOpenLesson: (lesson: LernweltLesson, world?: ChapterWorld) => void;
  onOpenBookReader: (chapterId?: string) => void;
  onCollectTopic: (topicId: string) => void;
  onUpdateVideoProgress: (
    videoId: string,
    resetDay: number,
    positionSeconds: number,
    isCompleted?: boolean
  ) => void;
}

type SubViewMode = 'home' | 'path' | 'lexikon' | 'videos';
type LexikonFilterMode = 'all' | 'wiki' | 'glossary' | 'shelf';

const CATEGORY_LABELS: Record<KnowledgeTopic['category'], string> = {
  meditation: 'Meditation & Stille',
  'nervous-system': 'Atmung & Nervensystem',
  reset: '10-Tage-Reset & Fokus',
  habits: 'Alltag & Gewohnheiten',
  identity: 'Selbstkontakt & Muster',
};

const CHAPTER_LABELS: Record<string, string> = {
  prolog: 'Prolog: Der Blick in den Spiegel',
  'kapitel-1': 'Kapitel 1: Das Rauschen und die Stille',
  'kapitel-2': 'Kapitel 2: Der innere Kompass',
  'kapitel-3': 'Kapitel 3: Die Architektur des Selbst',
  'kapitel-4': 'Kapitel 4: Der trübe See & Präsenz',
  'kapitel-5': 'Kapitel 5: Sanfte Rückkehr im Alltag',
  'kapitel-13': 'Kapitel 13: Gewohnheiten & Verkörperung',
  'kapitel-14': 'Kapitel 14: Meditation, Atmung & Nervensystem',
};

function formatChapterLabel(chapterId?: string): string {
  if (!chapterId) return 'Buch & Hörbuch öffnen';
  return CHAPTER_LABELS[chapterId] || `Buchkapitel (${chapterId})`;
}

function formatSecondsAsTime(seconds: number): string {
  const safe = Math.max(0, Math.floor(seconds || 0));
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${mins}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Sauberer, ruhiger Markdown-Renderer für Answer-first Wiki-Artikel (ohne externe Abhängigkeiten)
 */
function renderInlineFormatting(text: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-semibold text-stone-900">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={idx} className="italic text-stone-800">
          {part.slice(1, -1)}
        </em>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function renderWikiMarkdown(markdown: string): React.ReactNode {
  const lines = markdown.split('\n');
  const elements: React.ReactNode[] = [];
  let listItems: { type: 'ul' | 'ol'; items: string[] } | null = null;

  const flushList = (keyPrefix: string) => {
    if (!listItems) return;
    if (listItems.type === 'ul') {
      elements.push(
        <ul
          key={`${keyPrefix}-ul`}
          className="my-2.5 space-y-1.5 pl-5 list-disc text-sm text-stone-700 leading-relaxed"
        >
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ul>
      );
    } else {
      elements.push(
        <ol
          key={`${keyPrefix}-ol`}
          className="my-2.5 space-y-1.5 pl-5 list-decimal text-sm text-stone-700 leading-relaxed"
        >
          {listItems.items.map((item, i) => (
            <li key={i}>{renderInlineFormatting(item)}</li>
          ))}
        </ol>
      );
    }
    listItems = null;
  };

  lines.forEach((rawLine, index) => {
    const line = rawLine.trim();
    if (!line) {
      flushList(`line-${index}`);
      return;
    }

    if (line.startsWith('## ')) {
      flushList(`line-${index}`);
      elements.push(
        <h4
          key={`h2-${index}`}
          className="text-base font-serif font-semibold text-stone-900 mt-4 mb-1.5 first:mt-0"
        >
          {renderInlineFormatting(line.slice(3))}
        </h4>
      );
      return;
    }

    if (line.startsWith('### ')) {
      flushList(`line-${index}`);
      elements.push(
        <h5
          key={`h3-${index}`}
          className="text-sm font-semibold text-stone-800 mt-3.5 mb-1"
        >
          {renderInlineFormatting(line.slice(4))}
        </h5>
      );
      return;
    }

    if (line.startsWith('> ')) {
      flushList(`line-${index}`);
      elements.push(
        <blockquote
          key={`quote-${index}`}
          className="my-3 pl-3.5 py-2 border-l-2 border-emerald-600 bg-emerald-50/50 rounded-r-lg text-sm italic text-stone-800"
        >
          {renderInlineFormatting(line.slice(2))}
        </blockquote>
      );
      return;
    }

    if (line.startsWith('- ')) {
      if (listItems && listItems.type !== 'ul') {
        flushList(`line-${index}`);
      }
      if (!listItems) {
        listItems = { type: 'ul', items: [] };
      }
      listItems.items.push(line.slice(2));
      return;
    }

    const orderedMatch = line.match(/^\d+\.\s+(.*)$/);
    if (orderedMatch) {
      if (listItems && listItems.type !== 'ol') {
        flushList(`line-${index}`);
      }
      if (!listItems) {
        listItems = { type: 'ol', items: [] };
      }
      listItems.items.push(orderedMatch[1]);
      return;
    }

    flushList(`line-${index}`);
    elements.push(
      <p
        key={`p-${index}`}
        className="text-sm text-stone-700 leading-relaxed my-2 first:mt-0"
      >
        {renderInlineFormatting(line)}
      </p>
    );
  });

  flushList('final');
  return <div className="space-y-1">{elements}</div>;
}

export const LernweltView: React.FC<LernweltViewProps> = ({
  lernweltState,
  habits,
  todayItems,
  resetCurrentDay,
  supabaseSettings,
  language,
  initialSubView = 'home',
  initialTopicId = null,
  initialVideoDay = null,
  onOpenLesson,
  onOpenBookReader,
  onCollectTopic,
  onUpdateVideoProgress,
}) => {
  const [activeSubView, setActiveSubView] = useState<SubViewMode>(
    initialTopicId ? 'lexikon' : initialVideoDay ? 'videos' : initialSubView
  );
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [lexikonFilter, setLexikonFilter] = useState<LexikonFilterMode>('all');
  const [expandedTopicId, setExpandedTopicId] = useState<string | null>(
    initialTopicId || KNOWLEDGE_TOPICS[0]?.id || null
  );
  const [selectedVideoDay, setSelectedVideoDay] = useState<number>(() => {
    if (initialVideoDay && initialVideoDay >= 1 && initialVideoDay <= 10) {
      return initialVideoDay;
    }
    if (resetCurrentDay && resetCurrentDay >= 1 && resetCurrentDay <= 10) {
      return resetCurrentDay;
    }
    return 1;
  });

  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (initialSubView) {
      setActiveSubView(initialSubView);
    }
  }, [initialSubView]);

  useEffect(() => {
    if (initialTopicId) {
      setActiveSubView('lexikon');
      setExpandedTopicId(initialTopicId);
    }
  }, [initialTopicId]);

  useEffect(() => {
    if (initialVideoDay && initialVideoDay >= 1 && initialVideoDay <= 10) {
      setActiveSubView('videos');
      setSelectedVideoDay(initialVideoDay);
    }
  }, [initialVideoDay]);

  const collectedSet = useMemo(
    () => new Set(lernweltState?.collectedTopicIds || []),
    [lernweltState?.collectedTopicIds]
  );

  const normalizedQuery = searchQuery.trim().toLowerCase();

  // Globale Suche über alle Lektionen, Wiki-Artikel, Glossarbegriffe & Reset-Videos (auch noch nicht gesammelte!)
  const globalSearchResults = useMemo(() => {
    if (!normalizedQuery) {
      return { lessons: [], topics: [], videos: [] };
    }

    const matchingLessons = ALL_LERNWELT_LESSONS.filter((lesson) => {
      const haystack = [
        lesson.title,
        lesson.subtitle,
        lesson.everydayEntry,
        lesson.coreTeaching,
        lesson.practice?.title,
        lesson.practice?.instructions,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    const matchingTopics = KNOWLEDGE_TOPICS.filter((topic) => {
      const haystack = [
        topic.title,
        topic.shortDefinition,
        topic.everydayContext,
        topic.wikiContentMarkdown,
        topic.safetyAndBoundaries,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    const matchingVideos = RESET_VIDEO_LESSONS.filter((video) => {
      const haystack = [
        `tag ${video.resetDay}`,
        video.title,
        video.subtitle,
        video.summary,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });

    return {
      lessons: matchingLessons,
      topics: matchingTopics,
      videos: matchingVideos,
    };
  }, [normalizedQuery]);

  // Sortierte Kapitel-Welten: Pilot-Level Meditation immer prominent zuerst
  const orderedWorlds = useMemo(() => {
    return [...CHAPTER_WORLDS]
      .filter((w) => w.isPublished)
      .sort((a, b) => {
        if (a.id === PILOT_MEDITATION_WORLD_ID) return -1;
        if (b.id === PILOT_MEDITATION_WORLD_ID) return 1;
        return a.chapterNumber - b.chapterNumber;
      });
  }, []);

  // Gefilterte Themen für die Lexikon-Ansicht
  const filteredTopics = useMemo(() => {
    return KNOWLEDGE_TOPICS.filter((topic) => {
      if (lexikonFilter === 'shelf' && !collectedSet.has(topic.id)) {
        return false;
      }
      if (lexikonFilter === 'glossary' && !topic.isResetPriority) {
        return false;
      }
      if (lexikonFilter === 'wiki' && !topic.wikiContentMarkdown) {
        return false;
      }
      if (!normalizedQuery) return true;
      const haystack = [
        topic.title,
        topic.shortDefinition,
        topic.everydayContext,
        topic.wikiContentMarkdown,
        topic.safetyAndBoundaries,
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      return haystack.includes(normalizedQuery);
    });
  }, [lexikonFilter, collectedSet, normalizedQuery]);

  const activeVideo: ResetVideoLesson = useMemo(() => {
    return (
      RESET_VIDEO_LESSONS.find((v) => v.resetDay === selectedVideoDay) ||
      RESET_VIDEO_LESSONS[0]
    );
  }, [selectedVideoDay]);

  const activeVideoProgress =
    lernweltState?.videoProgress?.[activeVideo.id] || undefined;

  const [manualPositionSeconds, setManualPositionSeconds] = useState<number>(
    activeVideoProgress?.lastPositionSeconds || 0
  );

  useEffect(() => {
    setManualPositionSeconds(activeVideoProgress?.lastPositionSeconds || 0);
  }, [activeVideo.id, activeVideoProgress?.lastPositionSeconds]);

  // Ermittelt den Status einer Lektion ('Erkundet' | 'Challenge aktiv' | 'Offen')
  const getLessonStatus = (
    lesson: LernweltLesson
  ): 'Erkundet' | 'Challenge aktiv' | 'Offen' => {
    const progress = lernweltState?.lessonProgress?.[lesson.id];
    const practiceTitle = lesson.practice?.title?.toLowerCase() || '';
    const practiceAction =
      lesson.practice?.defaultActionText?.toLowerCase() || '';

    const adoptedInProgress = Boolean(
      progress?.challengeAdoptedAs ||
        (progress?.experimentCompletedDates &&
          progress.experimentCompletedDates.length > 0)
    );

    const adoptedInHabits = (habits || []).some((h) => {
      if (
        h.id.includes(lesson.id) ||
        (lesson.practice?.id && h.id.includes(lesson.practice.id))
      ) {
        return true;
      }
      const titleLower = h.title.toLowerCase();
      return (
        (practiceTitle.length > 0 && titleLower.includes(practiceTitle)) ||
        (practiceAction.length > 0 && titleLower.includes(practiceAction))
      );
    });

    const adoptedInItems = (todayItems || []).some((item) => {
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
      return 'Challenge aktiv';
    }
    if (progress?.isCompleted) {
      return 'Erkundet';
    }
    return 'Offen';
  };

  const handleJumpToTopic = (topicId: string) => {
    setActiveSubView('lexikon');
    setLexikonFilter('all');
    setExpandedTopicId(topicId);
  };

  const handleJumpToVideo = (day: number) => {
    setActiveSubView('videos');
    setSelectedVideoDay(day);
  };

  const totalExploredLessons = useMemo(() => {
    return ALL_LERNWELT_LESSONS.filter(
      (l) => lernweltState?.lessonProgress?.[l.id]?.isCompleted
    ).length;
  }, [lernweltState?.lessonProgress]);

  const completedVideosCount = useMemo(() => {
    return RESET_VIDEO_LESSONS.filter(
      (v) => lernweltState?.videoProgress?.[v.id]?.isCompleted
    ).length;
  }, [lernweltState?.videoProgress]);

  const entryTiles = [
    {
      label: language === 'en' ? 'Lessons' : language === 'lv' ? 'Nodarbības' : 'Lektionen',
      icon: Layers,
      onClick: () => setActiveSubView('path'),
    },
    {
      label: language === 'en' ? 'Wiki & Glossary' : language === 'lv' ? 'Wiki un glosārijs' : 'Wiki & Glossar',
      icon: FileText,
      onClick: () => setActiveSubView('lexikon'),
    },
    {
      label: language === 'en' ? 'Reset Videos' : language === 'lv' ? 'Reset video' : 'Reset-Videos',
      icon: Film,
      onClick: () => setActiveSubView('videos'),
    },
    {
      label: language === 'en' ? 'Book' : language === 'lv' ? 'Grāmata' : 'Buch',
      icon: BookOpen,
      onClick: () => onOpenBookReader(),
    },
  ];

  return (
    <div
      className="space-y-6 pb-12"
      data-language={language}
      aria-label="Rooted Lernwelt"
    >
      {activeSubView === 'home' && (
        <section className="mx-auto max-w-4xl space-y-5">
          <h1 className="text-2xl font-serif font-semibold text-[var(--text-main)]">
            {language === 'en' ? 'Learning World' : language === 'lv' ? 'Mācību pasaule' : 'Lernwelt'}
          </h1>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {entryTiles.map(({ label, icon: Icon, onClick }) => (
              <button
                key={label}
                type="button"
                onClick={onClick}
                className="rooted-card flex min-h-36 items-center gap-4 p-6 text-left transition-colors hover:border-[var(--accent)] sm:min-h-44 sm:p-8"
              >
                <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[var(--bg-accent-soft)] text-[var(--accent)]">
                  <Icon className="h-6 w-6" />
                </span>
                <span className="text-lg font-medium text-[var(--text-main)]">{label}</span>
              </button>
            ))}
          </div>
        </section>
      )}

      {/* Header & Ruhige Einordnung */}
      <div className={`${activeSubView === 'home' ? 'hidden' : ''} bg-gradient-to-br from-stone-900 via-stone-800 to-emerald-950 text-stone-100 rounded-2xl p-6 sm:p-7 shadow-sm border border-stone-800`}>
        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <button
              type="button"
              onClick={() => {
                setActiveSubView('home');
                setSearchQuery('');
              }}
              className="text-xs text-stone-300 hover:text-white"
            >
              {language === 'en' ? 'Learning World' : language === 'lv' ? 'Mācību pasaule' : 'Lernwelt'}
            </button>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-900/60 border border-emerald-700/50 text-emerald-200 text-xs font-medium">
              <Compass className="w-3.5 h-3.5" />
              <span>Lernwelt · Vom Lesen ins Erleben</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-serif font-semibold text-white tracking-tight">
              Kapitel-Welten, Lexikon & 10-Tage-Begleitung
            </h1>
            <p className="text-sm text-stone-300 leading-relaxed">
              Erkunde kompakte 4–5-Minuten-Impulse aus dem Buch, schlage alle
              Grundbegriffe jederzeit frei im Wiki & Glossar nach oder begleite
              deinen 10-Tage-Reset per Video. Ohne Lock-Gates, ohne
              Streak-Strafen und im eigenen Tempo.
            </p>
          </div>

          {/* Ruhige Gesamt-Übersicht ohne Punkteverfall */}
          <div className="bg-stone-900/80 border border-stone-700/80 rounded-xl p-4 flex flex-col gap-2 min-w-[240px]">
            <div className="flex items-center justify-between text-xs text-stone-400">
              <span>Dein verlustfreier Weg</span>
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
            </div>
            <div className="text-sm font-medium text-stone-100">
              {totalExploredLessons} von {ALL_LERNWELT_LESSONS.length} Ideen
              erkundet · {collectedSet.size} im Regal gesammelt
            </div>
            <p className="text-[11px] text-stone-400 leading-snug">
              Fortschritt wächst durch Erkunden und Üben im eigenen Tempo und
              sinkt nie durch Pausen.
            </p>
          </div>
        </div>

        {/* Segment Switcher & Buch-Direktzugang (Issues #28, #30) */}
        <div className="mt-6 pt-5 border-t border-stone-700/70 flex flex-col xl:flex-row xl:items-center justify-between gap-3">
          <div
            className="flex flex-wrap items-center gap-2"
            role="tablist"
            aria-label="Lernwelt Bereiche"
          >
            <button
              type="button"
              role="tab"
              aria-selected={activeSubView === 'path'}
              onClick={() => setActiveSubView('path')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeSubView === 'path'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-stone-800/90 text-stone-300 hover:bg-stone-700/80 hover:text-white'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Lernpfad (Kapitel-Level)</span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSubView === 'lexikon'}
              onClick={() => setActiveSubView('lexikon')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeSubView === 'lexikon'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-stone-800/90 text-stone-300 hover:bg-stone-700/80 hover:text-white'
              }`}
            >
              <FileText className="w-4 h-4" />
              <span>Wiki & Glossar (Lexikon)</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[11px]">
                {KNOWLEDGE_TOPICS.length}
              </span>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activeSubView === 'videos'}
              onClick={() => setActiveSubView('videos')}
              className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-all ${
                activeSubView === 'videos'
                  ? 'bg-emerald-600 text-white shadow-sm'
                  : 'bg-stone-800/90 text-stone-300 hover:bg-stone-700/80 hover:text-white'
              }`}
            >
              <Film className="w-4 h-4" />
              <span>Reset-Videos (Tag 1–10)</span>
              <span className="px-1.5 py-0.5 rounded-md bg-black/25 text-[11px]">
                {completedVideosCount}/10
              </span>
            </button>

            <button
              type="button"
              onClick={() => onOpenBookReader()}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium bg-amber-900/50 hover:bg-amber-800/70 text-amber-100 border border-amber-700/50 transition-all"
            >
              <BookOpen className="w-4 h-4 text-amber-300" />
              <span>Buch & Hörbuch lesen</span>
            </button>
          </div>

          {/* Globale Suche (durchsucht alle Lektionen, Wiki & Glossar unabhängig vom Regal-Status) */}
          <div className="relative w-full xl:w-80">
            <Search className="w-4 h-4 text-stone-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Suche in Lektionen, Wiki & Glossar..."
              aria-label="Suche in Lektionen, Wiki & Glossar"
              className="w-full pl-10 pr-9 py-2 rounded-xl bg-stone-900/90 border border-stone-700 text-sm text-stone-100 placeholder:text-stone-400 focus:outline-none focus:ring-2 focus:ring-emerald-500/60"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Suche zurücksetzen"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-stone-400 hover:text-stone-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Globale Suchergebnisse (über alle Segmente hinweg sofort klickbar) */}
      {normalizedQuery.length > 0 && (
        <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold text-stone-800">
              <Search className="w-4 h-4 text-emerald-700" />
              <span>
                Suchergebnisse für „{searchQuery.trim()}“ (alle Inhalte frei
                zugänglich)
              </span>
            </div>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="text-xs text-stone-500 hover:text-stone-800 underline"
            >
              Suche schließen
            </button>
          </div>

          {globalSearchResults.lessons.length === 0 &&
          globalSearchResults.topics.length === 0 &&
          globalSearchResults.videos.length === 0 ? (
            <p className="text-sm text-stone-600 py-2">
              Keine direkten Treffer gefunden. Probiere Begriffe wie{' '}
              <button
                type="button"
                onClick={() => setSearchQuery('Atmung')}
                className="text-emerald-700 underline font-medium"
              >
                Atmung
              </button>
              ,{' '}
              <button
                type="button"
                onClick={() => setSearchQuery('Clean Shield')}
                className="text-emerald-700 underline font-medium"
              >
                Clean Shield
              </button>{' '}
              oder{' '}
              <button
                type="button"
                onClick={() => setSearchQuery('Mini-Version')}
                className="text-emerald-700 underline font-medium"
              >
                Mini-Version
              </button>
              .
            </p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Treffer in Lektionen */}
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Lektionen ({globalSearchResults.lessons.length})
                </div>
                {globalSearchResults.lessons.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    Keine Lektionen mit diesem Begriff.
                  </p>
                ) : (
                  globalSearchResults.lessons.map((lesson) => {
                    const world = getChapterWorldById(lesson.worldId);
                    return (
                      <button
                        key={lesson.id}
                        type="button"
                        onClick={() => onOpenLesson(lesson, world)}
                        className="w-full text-left p-3 rounded-xl border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all space-y-1"
                      >
                        <div className="text-xs font-semibold text-stone-900">
                          {lesson.title}
                        </div>
                        <div className="text-[11px] text-stone-600 line-clamp-2">
                          {lesson.subtitle}
                        </div>
                        <div className="inline-flex items-center gap-1 text-[11px] text-emerald-700 font-medium">
                          <Play className="w-3 h-3" />
                          <span>Lektion öffnen ({lesson.durationMinutes} Min.)</span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Treffer in Wiki & Glossar */}
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Wiki & Glossar ({globalSearchResults.topics.length})
                </div>
                {globalSearchResults.topics.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    Keine Lexikon-Artikel mit diesem Begriff.
                  </p>
                ) : (
                  globalSearchResults.topics.map((topic) => {
                    const inShelf = collectedSet.has(topic.id);
                    return (
                      <button
                        key={topic.id}
                        type="button"
                        onClick={() => handleJumpToTopic(topic.id)}
                        className="w-full text-left p-3 rounded-xl border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all space-y-1"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-stone-900">
                            {topic.title}
                          </span>
                          <span className="text-[10px] px-1.5 py-0.5 rounded bg-stone-100 text-stone-600">
                            {inShelf ? 'Im Regal' : 'Frei lesbar'}
                          </span>
                        </div>
                        <div className="text-[11px] text-stone-600 line-clamp-2">
                          {topic.shortDefinition}
                        </div>
                      </button>
                    );
                  })
                )}
              </div>

              {/* Treffer in Reset-Videos */}
              <div className="space-y-2">
                <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                  Reset-Videos ({globalSearchResults.videos.length})
                </div>
                {globalSearchResults.videos.length === 0 ? (
                  <p className="text-xs text-stone-400">
                    Keine Reset-Videos mit diesem Begriff.
                  </p>
                ) : (
                  globalSearchResults.videos.map((video) => (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => handleJumpToVideo(video.resetDay)}
                      className="w-full text-left p-3 rounded-xl border border-stone-200 hover:border-emerald-400 hover:bg-emerald-50/40 transition-all space-y-1"
                    >
                      <div className="text-xs font-semibold text-stone-900">
                        {video.title}
                      </div>
                      <div className="text-[11px] text-stone-600 line-clamp-2">
                        {video.subtitle}
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SUB-VIEW 1: LERNPFAD & PILOT-LEVEL MEDITATION ('path' — Issues #29, #31)
          ===================================================================== */}
      {activeSubView === 'path' && (
        <div className="space-y-6">
          <StartHereList settings={supabaseSettings} />
          {/* Transparentes Fortschritts-Prinzip (kein XP-Abzug, keine Lock-Gates) */}
          <div className="bg-stone-100/90 border border-stone-200/90 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-xl bg-emerald-100 text-emerald-800 shrink-0 mt-0.5">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="space-y-0.5">
                <h2 className="text-sm font-semibold text-stone-900">
                  Alle Kapitel-Welten sind sofort offen – ohne Lock-Gates
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  Fortschritt wächst durch Erkunden und Üben im eigenen Tempo
                  und sinkt nie durch Pausen. Es gibt keine Ranglisten, keinen
                  Punkteverfall und keinen Streak-Zwang.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setActiveSubView('lexikon')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white border border-stone-300 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                <span>Mein Regal ({collectedSet.size})</span>
              </button>
            </div>
          </div>

          {/* Kapitel-Welten Karten */}
          <div className="space-y-6">
            {orderedWorlds.map((world) => {
              const isPilot =
                world.id === PILOT_MEDITATION_WORLD_ID ||
                Boolean(world.isRecommendedEntry);
              const worldProgress = calculateWorldProgress(
                world,
                lernweltState,
                habits,
                todayItems
              );

              return (
                <section
                  key={world.id}
                  aria-label={world.title}
                  className={`rounded-2xl border transition-all overflow-hidden ${
                    isPilot
                      ? 'bg-gradient-to-br from-emerald-50/70 via-white to-stone-50 border-emerald-300 shadow-sm'
                      : 'bg-white border-stone-200 shadow-sm'
                  }`}
                >
                  {/* World Header */}
                  <div className="p-5 sm:p-6 border-b border-stone-200/80 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        {isPilot ? (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-700 text-white text-xs font-medium">
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Empfohlener Einstieg — Frei zugänglich</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-stone-100 text-stone-700 border border-stone-200 text-xs font-medium">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-700" />
                            <span>Frei zugänglich · Keine Sperre</span>
                          </span>
                        )}
                        <span className="text-xs font-medium text-stone-500">
                          Begleitwelt zu Kapitel {world.chapterNumber}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={() => onOpenBookReader(world.sourceChapterId)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-stone-200/80 text-stone-800 text-xs font-medium transition-colors"
                      >
                        <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                        <span>
                          {formatChapterLabel(world.sourceChapterId)} im Buch
                          öffnen
                        </span>
                      </button>
                    </div>

                    <div className="space-y-1.5">
                      <h3 className="text-xl sm:text-2xl font-serif font-semibold text-stone-900">
                        {isPilot ? `Pilot-Level: ${world.title}` : world.title}
                      </h3>
                      <p className="text-sm font-medium text-stone-700">
                        {world.subtitle}
                      </p>
                      <p className="text-sm text-stone-600 leading-relaxed max-w-3xl">
                        {world.description}
                      </p>
                    </div>

                    {/* Transparente, verlustfreie Fortschritts-Box */}
                    <div className="bg-stone-50/90 border border-stone-200/90 rounded-xl p-3.5 flex flex-col md:flex-row md:items-center justify-between gap-2">
                      <div className="space-y-0.5">
                        <div className="text-xs sm:text-sm font-semibold text-stone-800">
                          {worldProgress.completedLessonsCount} von{' '}
                          {worldProgress.totalLessonsCount} Ideen erkundet ·{' '}
                          {worldProgress.collectedTopicsCount} im Regal
                          gesammelt
                        </div>
                        <div className="text-xs text-stone-600">
                          {worldProgress.summaryLabelDe}
                        </div>
                      </div>
                      <div
                        className="inline-flex items-center gap-1.5 text-[11px] text-stone-500 italic"
                        title="Fortschritt wächst durch Erkunden und Üben im eigenen Tempo und sinkt nie durch Pausen."
                      >
                        <Info className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>
                          Fortschritt wächst durch Erkunden und Üben im eigenen
                          Tempo und sinkt nie durch Pausen.
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Lektionen-Liste in dieser Kapitel-Welt */}
                  <div className="p-5 sm:p-6 space-y-3">
                    <div className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                      Einheiten in dieser Kapitel-Welt ({world.lessons.length})
                    </div>

                    <div className="grid grid-cols-1 gap-3.5">
                      {world.lessons.map((lesson) => {
                        const status = getLessonStatus(lesson);
                        const progress =
                          lernweltState?.lessonProgress?.[lesson.id];
                        const hasExperiment = Boolean(
                          lesson.practice?.experimentDaysTarget
                        );
                        const experimentDaysCount =
                          progress?.experimentCompletedDates?.length || 0;

                        return (
                          <div
                            key={lesson.id}
                            className="p-4 sm:p-5 rounded-xl bg-white border border-stone-200 hover:border-emerald-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
                          >
                            <div className="space-y-2.5 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                {/* Status Badge */}
                                {status === 'Erkundet' && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    <span>Erkundet</span>
                                  </span>
                                )}
                                {status === 'Challenge aktiv' && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-900 text-xs font-medium">
                                    <Sparkles className="w-3.5 h-3.5" />
                                    <span>Challenge aktiv</span>
                                  </span>
                                )}
                                {status === 'Offen' && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-xs font-medium">
                                    <Compass className="w-3.5 h-3.5" />
                                    <span>Offen</span>
                                  </span>
                                )}

                                {/* Dauer */}
                                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-600 text-xs">
                                  <Clock className="w-3 h-3" />
                                  <span>{lesson.durationMinutes} Min.</span>
                                </span>

                                {/* Optionaler Hörbuch-Impuls Hinweis */}
                                {lesson.audioUrl && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200/70 text-xs">
                                    <Headphones className="w-3 h-3" />
                                    <span>Mit Hörbuch-Impuls</span>
                                  </span>
                                )}

                                {/* 7-Tage-Experiment Badge */}
                                {hasExperiment && (
                                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs">
                                    <span>
                                      7-Tage-Experiment ({experimentDaysCount}/
                                      {lesson.practice.experimentDaysTarget}{' '}
                                      Tage)
                                    </span>
                                  </span>
                                )}
                              </div>

                              <div>
                                <h4 className="text-base font-semibold text-stone-900">
                                  {lesson.title}
                                </h4>
                                <p className="text-xs sm:text-sm text-stone-600 mt-0.5">
                                  {lesson.subtitle}
                                </p>
                              </div>

                              <p className="text-xs text-stone-500 italic bg-stone-50 px-3 py-2 rounded-lg border border-stone-200/60">
                                „{lesson.everydayEntry}“
                              </p>

                              {/* Verknüpfte Wiki- & Glossar-Pills */}
                              {lesson.linkedTopicIds.length > 0 && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                  <span className="text-[11px] text-stone-500 mr-1">
                                    Wiki & Glossar:
                                  </span>
                                  {lesson.linkedTopicIds.map((topicId) => {
                                    const topic =
                                      getKnowledgeTopicById(topicId);
                                    if (!topic) return null;
                                    const isCollected =
                                      collectedSet.has(topicId);
                                    return (
                                      <button
                                        key={topicId}
                                        type="button"
                                        onClick={() =>
                                          handleJumpToTopic(topicId)
                                        }
                                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs transition-colors border ${
                                          isCollected
                                            ? 'bg-emerald-50/80 text-emerald-900 border-emerald-200 hover:bg-emerald-100/80'
                                            : 'bg-stone-50 text-stone-700 border-stone-200 hover:bg-stone-100'
                                        }`}
                                      >
                                        {isCollected ? (
                                          <BookmarkCheck className="w-3 h-3 text-emerald-700" />
                                        ) : (
                                          <Bookmark className="w-3 h-3 text-stone-400" />
                                        )}
                                        <span>{topic.title}</span>
                                      </button>
                                    );
                                  })}
                                </div>
                              )}
                            </div>

                            {/* Aktions-Buttons: Lektion im Player öffnen & Buchkapitel */}
                            <div className="flex sm:flex-row lg:flex-col items-stretch sm:items-center lg:items-end gap-2 shrink-0">
                              <button
                                type="button"
                                onClick={() => onOpenLesson(lesson, world)}
                                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs sm:text-sm font-medium shadow-sm transition-colors"
                              >
                                <Play className="w-4 h-4" />
                                <span>
                                  {status === 'Offen'
                                    ? 'Lektion starten'
                                    : 'Lektion öffnen'}
                                </span>
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenBookReader(lesson.sourceChapterId)
                                }
                                className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg text-xs text-stone-600 hover:text-stone-900 hover:bg-stone-100 transition-colors"
                              >
                                <BookOpen className="w-3.5 h-3.5" />
                                <span>Quelle im Buch lesen</span>
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      )}

      {/* =====================================================================
          SUB-VIEW 2: WIKI & GLOSSAR ('lexikon' — Issues #24, #28)
          ===================================================================== */}
      {activeSubView === 'lexikon' && (
        <div className="space-y-6">
          {/* Vorder- und Hintereingang Hinweis + Filter-Pills */}
          <div className="bg-white border border-stone-200 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="space-y-1">
                <h2 className="text-lg font-serif font-semibold text-stone-900">
                  Wiki & Glossar · Alle Grundbegriffe frei zugänglich
                </h2>
                <p className="text-xs sm:text-sm text-stone-600">
                  Jeder Eintrag ist von Tag 1 an zu 100 % lesbar. „In deinem
                  Regal“ markiert Themen, denen du bereits in Lektionen begegnet
                  bist oder die du dir persönlich gemerkt hast – niemals eine
                  Zugriffssperre.
                </p>
              </div>
              <button
                type="button"
                onClick={() => onOpenBookReader()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-100 hover:bg-stone-200 text-stone-800 text-xs font-medium shrink-0 self-start"
              >
                <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                <span>Buch-Volltext öffnen</span>
              </button>
            </div>

            {/* Filter-Pills */}
            <div
              className="flex flex-wrap items-center gap-2 pt-1"
              role="group"
              aria-label="Wiki und Glossar Filter"
            >
              <button
                type="button"
                onClick={() => setLexikonFilter('all')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  lexikonFilter === 'all'
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                Alle Themen ({KNOWLEDGE_TOPICS.length})
              </button>

              <button
                type="button"
                onClick={() => setLexikonFilter('wiki')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  lexikonFilter === 'wiki'
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                Wiki-Artikel (Vertiefung)
              </button>

              <button
                type="button"
                onClick={() => setLexikonFilter('glossary')}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  lexikonFilter === 'glossary'
                    ? 'bg-stone-900 text-white'
                    : 'bg-stone-100 text-stone-700 hover:bg-stone-200'
                }`}
              >
                Reset-Grundbegriffe (Glossar)
              </button>

              <button
                type="button"
                onClick={() => setLexikonFilter('shelf')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-medium transition-colors ${
                  lexikonFilter === 'shelf'
                    ? 'bg-emerald-700 text-white'
                    : 'bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100'
                }`}
              >
                <BookmarkCheck className="w-3.5 h-3.5" />
                <span>In meinem Regal ({collectedSet.size})</span>
              </button>
            </div>
          </div>

          {/* Liste der KnowledgeTopics */}
          {filteredTopics.length === 0 ? (
            <div className="bg-white border border-stone-200 rounded-2xl p-6 text-center space-y-3">
              <p className="text-sm text-stone-700 font-medium">
                {lexikonFilter === 'shelf'
                  ? 'Dein persönliches Regal ist noch leer – alle 10 Artikel sind trotzdem jederzeit frei für dich lesbar.'
                  : 'Keine Themen für diesen Filter gefunden.'}
              </p>
              <button
                type="button"
                onClick={() => {
                  setLexikonFilter('all');
                  setSearchQuery('');
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-700 text-white text-xs font-medium hover:bg-emerald-800"
              >
                <span>Alle {KNOWLEDGE_TOPICS.length} Themen anzeigen</span>
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {filteredTopics.map((topic) => {
                const isCollected = collectedSet.has(topic.id);
                const isExpanded = expandedTopicId === topic.id;

                return (
                  <article
                    key={topic.id}
                    className={`rounded-2xl border transition-all overflow-hidden bg-white ${
                      isExpanded
                        ? 'border-emerald-400 shadow-sm'
                        : 'border-stone-200 hover:border-stone-300'
                    }`}
                  >
                    {/* Kopfbereich + Answer-first Kurzdefinition immer sichtbar */}
                    <div className="p-5 sm:p-6 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-700 text-xs font-medium">
                            {CATEGORY_LABELS[topic.category]}
                          </span>
                          {topic.isResetPriority && (
                            <span className="px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-900 border border-amber-200/80 text-xs">
                              10-Tage-Reset Grundbegriff
                            </span>
                          )}
                        </div>

                        {/* Regal-Status ohne Gatekeeping */}
                        <div className="flex flex-wrap items-center gap-2">
                          {isCollected ? (
                            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-medium">
                              <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                              <span>In deinem Regal</span>
                            </span>
                          ) : (
                            <>
                              <span className="text-xs text-stone-500">
                                Noch nicht im Regal — frei lesbar
                              </span>
                              <button
                                type="button"
                                onClick={() => onCollectTopic(topic.id)}
                                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-stone-100 hover:bg-emerald-50 hover:text-emerald-900 border border-stone-200 hover:border-emerald-300 text-stone-700 text-xs font-medium transition-colors"
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                                <span>Ins persönliche Regal legen</span>
                              </button>
                            </>
                          )}
                        </div>
                      </div>

                      {/* Titel & Klick zum Auf-/Zuklappen */}
                      <div className="flex items-start justify-between gap-4">
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTopicId(isExpanded ? null : topic.id)
                          }
                          className="text-left group flex-1"
                        >
                          <h3 className="text-lg sm:text-xl font-serif font-semibold text-stone-900 group-hover:text-emerald-800 transition-colors">
                            {topic.title}
                          </h3>
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setExpandedTopicId(isExpanded ? null : topic.id)
                          }
                          aria-expanded={isExpanded}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-stone-100 hover:bg-stone-200 text-xs font-medium text-stone-700 shrink-0"
                        >
                          <span>
                            {isExpanded
                              ? 'Artikel einklappen'
                              : 'Vollständiger Wiki-Artikel'}
                          </span>
                          {isExpanded ? (
                            <ChevronUp className="w-4 h-4" />
                          ) : (
                            <ChevronDown className="w-4 h-4" />
                          )}
                        </button>
                      </div>

                      {/* Kurzantwort (Glossar-Essenz) — Answer-first */}
                      <div className="bg-stone-50 border border-stone-200/80 rounded-xl p-3.5 space-y-1">
                        <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-800">
                          Kurzantwort (Glossar-Essenz)
                        </div>
                        <p className="text-sm text-stone-800 leading-relaxed">
                          {topic.shortDefinition}
                        </p>
                      </div>

                      {/* Einordnung im Alltag */}
                      <div className="space-y-1 pt-0.5">
                        <div className="text-xs font-semibold text-stone-700">
                          Einordnung im Alltag
                        </div>
                        <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
                          {topic.everydayContext}
                        </p>
                      </div>
                    </div>

                    {/* Aufgeklappter Answer-First Wiki-Artikel + HWG/Trauma-Hinweis + Bidirektionale Verweise */}
                    {isExpanded && (
                      <div className="px-5 pb-6 sm:px-6 pt-4 border-t border-stone-200/80 bg-stone-50/40 space-y-5">
                        {/* Vollständiger Wiki-Artikel */}
                        <div className="bg-white border border-stone-200/90 rounded-xl p-4 sm:p-5 space-y-2">
                          <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 pb-1 border-b border-stone-100">
                            Vollständiger Wiki-Artikel
                          </div>
                          {renderWikiMarkdown(topic.wikiContentMarkdown)}
                        </div>

                        {/* Sicherheits- & Gesundheitsgrenzen (HWG/Trauma-Hinweis) */}
                        {topic.safetyAndBoundaries && (
                          <div className="bg-emerald-50/70 border border-emerald-200/90 rounded-xl p-4 flex items-start gap-3">
                            <ShieldAlert className="w-5 h-5 text-emerald-800 shrink-0 mt-0.5" />
                            <div className="space-y-1">
                              <div className="text-xs font-semibold text-emerald-950">
                                Sicherheits- & Gesundheitsgrenzen
                                (Trauma-sensibler & HWG-Hinweis)
                              </div>
                              <p className="text-xs sm:text-sm text-emerald-900/90 leading-relaxed">
                                {topic.safetyAndBoundaries}
                              </p>
                            </div>
                          </div>
                        )}

                        {/* Bidirektionale Verweise: Verknüpfte Lektionen & Buchkapitel */}
                        <div className="pt-1 flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-t border-stone-200/80">
                          <div className="space-y-1.5">
                            <div className="text-xs font-semibold text-stone-700">
                              Verknüpfte Praxis-Lektionen in der Lernwelt:
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                              {topic.linkedLessonIds.map((lessonId) => {
                                const lesson = getLessonById(lessonId);
                                if (!lesson) return null;
                                const world = getChapterWorldById(
                                  lesson.worldId
                                );
                                return (
                                  <button
                                    key={lessonId}
                                    type="button"
                                    onClick={() => onOpenLesson(lesson, world)}
                                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-xs font-medium text-stone-800 transition-colors"
                                  >
                                    <Play className="w-3.5 h-3.5 text-emerald-700" />
                                    <span>{lesson.title}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {topic.sourceChapterId && (
                            <button
                              type="button"
                              onClick={() =>
                                onOpenBookReader(topic.sourceChapterId)
                              }
                              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-stone-900 hover:bg-stone-800 text-white text-xs font-medium shrink-0 self-start sm:self-end"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-amber-300" />
                              <span>
                                {formatChapterLabel(topic.sourceChapterId)}{' '}
                                lesen
                              </span>
                            </button>
                          )}
                        </div>
                      </div>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* =====================================================================
          SUB-VIEW 3: RESET-VIDEOS TAG 1–10 ('videos' — Issue #32)
          ===================================================================== */}
      {activeSubView === 'videos' && (
        <div className="space-y-6">
          <StartHereList settings={supabaseSettings} />
          {/* Ruhige Orientierung: Alle 10 Tage offen ohne Lock-Gate */}
          <div className="bg-stone-100/90 border border-stone-200 rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <h2 className="text-sm font-semibold text-stone-900">
                10-Tage-Reset Videolektionen · Alle 10 Tage frei zugänglich
              </h2>
              <p className="text-xs text-stone-600">
                Du kannst jedes Tagesvideo frei ansehen oder wiederholen – auch
                wenn du einen vorherigen Tag übersprungen hast. Kein Lock-Gate,
                kein Werbe-Tracking.
              </p>
            </div>
            {resetCurrentDay && resetCurrentDay >= 1 && resetCurrentDay <= 10 && (
              <button
                type="button"
                onClick={() => setSelectedVideoDay(resetCurrentDay)}
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-700 text-white text-xs font-medium shrink-0"
              >
                <PlayCircle className="w-3.5 h-3.5" />
                <span>Zu deinem aktuellen Reset-Tag {resetCurrentDay}</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Linke Spalte: Tag 1..10 Auswahl-Liste */}
            <div className="lg:col-span-5 space-y-2.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-stone-500 px-1">
                Alle 10 Reset-Tage (Frei wählbar)
              </div>
              <div className="space-y-2">
                {RESET_VIDEO_LESSONS.map((video) => {
                  const vProgress = lernweltState?.videoProgress?.[video.id];
                  const isCompleted = Boolean(vProgress?.isCompleted);
                  const isSelected = video.resetDay === activeVideo.resetDay;
                  const isCurrentResetDay =
                    resetCurrentDay === video.resetDay;

                  const prevVideo =
                    video.resetDay > 1
                      ? RESET_VIDEO_LESSONS.find(
                          (v) => v.resetDay === video.resetDay - 1
                        )
                      : undefined;
                  const prevCompleted = prevVideo
                    ? Boolean(
                        lernweltState?.videoProgress?.[prevVideo.id]
                          ?.isCompleted
                      )
                    : true;

                  return (
                    <button
                      key={video.id}
                      type="button"
                      onClick={() => setSelectedVideoDay(video.resetDay)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-start justify-between gap-3 ${
                        isSelected
                          ? 'bg-emerald-950 text-white border-emerald-800 shadow-sm'
                          : 'bg-white text-stone-800 border-stone-200 hover:border-emerald-300 hover:bg-stone-50'
                      }`}
                    >
                      <div className="space-y-1 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span
                            className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                              isSelected
                                ? 'bg-emerald-800 text-emerald-100'
                                : 'bg-stone-100 text-stone-700'
                            }`}
                          >
                            Tag {video.resetDay}
                          </span>
                          {isCurrentResetDay && (
                            <span
                              className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                                isSelected
                                  ? 'bg-amber-400/20 text-amber-200 border border-amber-400/40'
                                  : 'bg-amber-100 text-amber-900'
                              }`}
                            >
                              Dein aktiver Reset-Tag
                            </span>
                          )}
                          <span
                            className={`text-[11px] ${
                              isSelected ? 'text-stone-300' : 'text-stone-500'
                            }`}
                          >
                            {video.durationMinutes} Min.
                          </span>
                        </div>

                        <div
                          className={`text-xs sm:text-sm font-semibold ${
                            isSelected ? 'text-white' : 'text-stone-900'
                          }`}
                        >
                          {video.title}
                        </div>

                        {video.resetDay > 1 && !prevCompleted && !isCompleted && (
                          <div
                            className={`text-[11px] ${
                              isSelected
                                ? 'text-emerald-200/90'
                                : 'text-stone-500'
                            }`}
                          >
                            Empfohlen nach Tag {video.resetDay - 1} – frei
                            zugänglich
                          </div>
                        )}
                      </div>

                      <div className="shrink-0 mt-1">
                        {isCompleted ? (
                          <CheckCircle2
                            className={`w-4 h-4 ${
                              isSelected
                                ? 'text-emerald-400'
                                : 'text-emerald-600'
                            }`}
                          />
                        ) : (
                          <PlayCircle
                            className={`w-4 h-4 ${
                              isSelected ? 'text-stone-300' : 'text-stone-400'
                            }`}
                          />
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Rechte Spalte: Reset Video Player Card */}
            <div className="lg:col-span-7 bg-white border border-stone-200 rounded-2xl p-5 sm:p-6 shadow-sm space-y-5">
              {/* Video Header */}
              <div className="space-y-2 border-b border-stone-200 pb-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-900 text-xs font-semibold">
                      Reset-Video · Tag {activeVideo.resetDay} von 10
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-stone-600 bg-stone-100 px-2.5 py-1 rounded-full">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{activeVideo.durationMinutes} Min.</span>
                    </span>
                    {activeVideo.resetDay > 1 && (
                      <span className="text-xs text-stone-500">
                        Empfohlen nach Tag {activeVideo.resetDay - 1} – frei
                        zugänglich
                      </span>
                    )}
                  </div>

                  {activeVideoProgress?.isCompleted && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-xs font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Gesehen</span>
                    </span>
                  )}
                </div>

                <h3 className="text-xl font-serif font-semibold text-stone-900">
                  {activeVideo.title}
                </h3>
                <p className="text-sm font-medium text-stone-700">
                  {activeVideo.subtitle}
                </p>
                <p className="text-xs sm:text-sm text-stone-600 leading-relaxed pt-1">
                  {activeVideo.summary}
                </p>
              </div>

              {/* Video Player oder ruhiger, absturzsicherer Stream-Platzhalter */}
              {activeVideo.videoUrl ? (
                <div className="space-y-3">
                  <div className="rounded-xl overflow-hidden bg-stone-950 border border-stone-800 aspect-video flex items-center justify-center">
                    <video
                      ref={videoRef}
                      key={activeVideo.id}
                      controls
                      preload="metadata"
                      className="w-full h-full"
                      src={activeVideo.videoUrl}
                      onLoadedMetadata={(e) => {
                        const target = e.currentTarget;
                        const savedPos =
                          activeVideoProgress?.lastPositionSeconds || 0;
                        if (savedPos > 0 && savedPos < target.duration) {
                          target.currentTime = savedPos;
                        }
                      }}
                      onTimeUpdate={(e) => {
                        const currentSec = Math.floor(
                          e.currentTarget.currentTime
                        );
                        setManualPositionSeconds(currentSec);
                      }}
                      onPause={(e) => {
                        onUpdateVideoProgress(
                          activeVideo.id,
                          activeVideo.resetDay,
                          Math.floor(e.currentTarget.currentTime),
                          activeVideoProgress?.isCompleted
                        );
                      }}
                      onEnded={(e) => {
                        onUpdateVideoProgress(
                          activeVideo.id,
                          activeVideo.resetDay,
                          Math.floor(e.currentTarget.duration || 0),
                          true
                        );
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-stone-900 via-stone-800 to-stone-900 text-stone-100 p-5 sm:p-6 border border-stone-700 space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="p-3 rounded-xl bg-emerald-900/60 border border-emerald-700/60 text-emerald-300 shrink-0">
                      <Film className="w-6 h-6" />
                    </div>
                    <div className="space-y-1.5">
                      <div className="text-xs font-semibold uppercase tracking-wider text-emerald-300">
                        Geschützter Kurs-Speicher · Tag {activeVideo.resetDay}
                      </div>
                      <p className="text-sm text-stone-200 leading-relaxed">
                        Video-Aufnahme für Tag {activeVideo.resetDay} wird im
                        geschützten Kurs-Speicher bereitgestellt. Du kannst den
                        Tag bereits markieren oder zur zugehörigen Lektion
                        wechseln.
                      </p>
                    </div>
                  </div>

                  {/* Wiedergabeposition & Status-Steuerung */}
                  <div className="bg-stone-950/70 border border-stone-700/80 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <div className="text-xs text-stone-400">
                        Gespeicherte Position:{' '}
                        <span className="text-stone-200 font-medium">
                          {formatSecondsAsTime(
                            activeVideoProgress?.lastPositionSeconds ||
                              manualPositionSeconds
                          )}{' '}
                          / {activeVideo.durationMinutes}:00 Min.
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <label
                          htmlFor={`video-pos-${activeVideo.id}`}
                          className="text-[11px] text-stone-400"
                        >
                          Zeitmarke merken (Sek.):
                        </label>
                        <input
                          id={`video-pos-${activeVideo.id}`}
                          type="number"
                          min={0}
                          max={activeVideo.durationMinutes * 60}
                          step={15}
                          value={manualPositionSeconds}
                          onChange={(e) => {
                            const nextVal = Math.max(
                              0,
                              Number(e.target.value) || 0
                            );
                            setManualPositionSeconds(nextVal);
                            onUpdateVideoProgress(
                              activeVideo.id,
                              activeVideo.resetDay,
                              nextVal,
                              activeVideoProgress?.isCompleted
                            );
                          }}
                          className="w-20 px-2 py-1 rounded bg-stone-800 border border-stone-600 text-xs text-white"
                        />
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdateVideoProgress(
                          activeVideo.id,
                          activeVideo.resetDay,
                          manualPositionSeconds,
                          !activeVideoProgress?.isCompleted
                        )
                      }
                      className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-medium transition-colors ${
                        activeVideoProgress?.isCompleted
                          ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                          : 'bg-white text-stone-900 hover:bg-stone-100'
                      }`}
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>
                        {activeVideoProgress?.isCompleted
                          ? 'Als gesehen markiert'
                          : 'Als gesehen markieren'}
                      </span>
                    </button>
                  </div>
                </div>
              )}

              {/* Hosting & Privacy Transparency Box */}
              <div className="bg-stone-50 border border-stone-200 rounded-xl p-4 space-y-1.5">
                <div className="flex items-center gap-2 text-xs font-semibold text-stone-800">
                  <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                  <span>Hosting & Datenschutz: {activeVideo.hostingProviderLabel}</span>
                </div>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {activeVideo.privacyNote}
                </p>
              </div>

              {/* Bidirektionale Verweise: Zugehörige Kapitel-Welt / Lektion & Glossar-Themen */}
              <div className="pt-2 border-t border-stone-200 space-y-4">
                {activeVideo.linkedWorldId && (
                  <div className="space-y-2">
                    <div className="text-xs font-semibold text-stone-700">
                      Zugehörige Kapitel-Welt & Praxis-Lektionen:
                    </div>
                    {(() => {
                      const linkedWorld = getChapterWorldById(
                        activeVideo.linkedWorldId
                      );
                      if (!linkedWorld) return null;
                      const firstLesson = linkedWorld.lessons[0];
                      return (
                        <div className="p-3.5 rounded-xl bg-emerald-50/60 border border-emerald-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                          <div className="space-y-0.5">
                            <div className="text-xs font-semibold text-stone-900">
                              {linkedWorld.title} (Kapitel{' '}
                              {linkedWorld.chapterNumber})
                            </div>
                            <div className="text-xs text-stone-600">
                              {linkedWorld.subtitle}
                            </div>
                          </div>
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {firstLesson && (
                              <button
                                type="button"
                                onClick={() =>
                                  onOpenLesson(firstLesson, linkedWorld)
                                }
                                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-medium"
                              >
                                <Play className="w-3.5 h-3.5" />
                                <span>Zugehörige Lektion starten</span>
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() =>
                                onOpenBookReader(linkedWorld.sourceChapterId)
                              }
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-stone-300 hover:bg-stone-50 text-stone-800 text-xs font-medium"
                            >
                              <BookOpen className="w-3.5 h-3.5 text-emerald-700" />
                              <span>Buchkapitel</span>
                            </button>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {activeVideo.linkedTopicIds &&
                  activeVideo.linkedTopicIds.length > 0 && (
                    <div className="space-y-2">
                      <div className="text-xs font-semibold text-stone-700">
                        Vertiefende Begriffe im Wiki & Glossar:
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        {activeVideo.linkedTopicIds.map((topicId) => {
                          const topic = getKnowledgeTopicById(topicId);
                          if (!topic) return null;
                          const inShelf = collectedSet.has(topicId);
                          return (
                            <button
                              key={topicId}
                              type="button"
                              onClick={() => handleJumpToTopic(topicId)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-stone-100 hover:bg-emerald-50 border border-stone-200 hover:border-emerald-300 text-xs font-medium text-stone-800 transition-colors"
                            >
                              {inShelf ? (
                                <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                              ) : (
                                <FileText className="w-3.5 h-3.5 text-stone-500" />
                              )}
                              <span>{topic.title}</span>
                              <ArrowRight className="w-3 h-3 text-stone-400" />
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LernweltView;
