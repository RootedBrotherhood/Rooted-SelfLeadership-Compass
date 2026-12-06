export interface LernweltPractice {
  id: string;
  title: string;
  durationMinutes: number; // 1–5 min
  instructions: string;
  safetyNotice?: string; // e.g. eyes open option, return to natural breath if dizzy, no forced breath-hold
  whenThenPrompt: string; // e.g. "Nach dem [Anker] mache ich [Mini-Übung]"
  defaultAnchorMoment: string;
  defaultActionText: string;
  miniVersion?: string; // Historisches Feld, wird nicht mehr als Erledigt-Abkürzung angeboten.
  routineCategory?: 'grounding' | 'mind' | 'body' | 'focus';
  linkedSkillId?: string;
  experimentDaysTarget?: number; // e.g. 3 freely chosen days in 7 days
}

export interface LernweltLesson {
  id: string;
  worldId: string;
  sourceChapterId: string;
  order: number;
  title: string;
  subtitle: string;
  durationMinutes: number; // 3–8 min target corridor
  everydayEntry: string; // 1–2 sentences, max 35 words
  coreTeaching: string; // 150–250 words or chapter essence passage
  pullQuote?: string;
  audioUrl?: string; // optional <5 min impulse audio
  resonanceQuestion: string; // 1 reflection question, no quiz shame
  practice: LernweltPractice;
  linkedTopicIds: string[]; // IDs of Glossary/Wiki topics collected upon completion
  safetyChecklist?: string[]; // trauma-sensitive / HWG boundaries
}

export interface ChapterWorld {
  id: string;
  sourceChapterId: string;
  chapterNumber: number;
  title: string;
  subtitle: string;
  description: string;
  isRecommendedEntry?: boolean; // true for Pilot Meditation
  isPublished: boolean;
  linkedSkillId?: string;
  lessons: LernweltLesson[];
  topicIds: string[];
}

export interface KnowledgeTopic {
  id: string;
  slug: string;
  title: string;
  shortDefinition: string; // Answer-first short glossary definition
  everydayContext: string; // Everyday relevance & non-medical framing
  wikiContentMarkdown: string; // Full Answer-first wiki article
  safetyAndBoundaries?: string; // HWG/trauma-sensitive note where breath/inner focus is involved
  sourceChapterId?: string;
  linkedLessonIds: string[];
  isResetPriority: boolean; // true for the 10 reset-prioritized glossary terms
  category: 'meditation' | 'nervous-system' | 'reset' | 'habits' | 'identity';
}

export interface ResetVideoLesson {
  id: string; // e.g. 'reset-video-day-1'
  resetDay: number; // 1..10
  title: string;
  subtitle: string;
  durationMinutes: number;
  summary: string;
  videoUrl?: string; // optional until hosted file is linked
  hostingProviderLabel: string; // e.g. 'Supabase Storage (EU, Frankfurt)'
  privacyNote: string;
  linkedWorldId?: string;
  linkedTopicIds?: string[];
}

export interface LessonProgress {
  lessonId: string;
  isCompleted: boolean;
  completedAt?: string;
  lastAudioPositionSeconds?: number;
  resonanceNote?: string;
  challengeAdoptedAs?: 'today' | 'routine' | 'experiment';
  experimentCompletedDates?: string[]; // YYYY-MM-DD
}

export interface VideoLessonProgress {
  videoId: string;
  resetDay: number;
  lastPositionSeconds: number;
  isCompleted: boolean;
  updatedAt: string;
}

export interface LernweltUserState {
  lessonProgress: Record<string, LessonProgress>;
  collectedTopicIds: string[]; // Personal shelf ("In deinem Regal"), NEVER a lock gate!
  videoProgress: Record<string, VideoLessonProgress>;
  lastActiveWorldId?: string;
  lastActiveLessonId?: string;
  dismissedTodayHint?: boolean;
}
