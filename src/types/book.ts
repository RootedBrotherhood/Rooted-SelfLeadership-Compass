/**
 * Rooted Book & Audiobook Types
 * Data models for chapters, audio playback, reading progress and quests.
 */

export type QuestType = 'reflection' | 'habit' | 'skool' | 'action';

export interface ChapterQuest {
  id: string;
  title: string;
  description: string;
  type: QuestType;
  reflectionPrompt?: string;
  habitDraft?: {
    title: string;
    category?: 'grounding' | 'body' | 'mind' | 'focus';
    routineType?: string;
    smallVersion?: string;
    returnPlan?: string;
    frequency?: 'daily' | 'weekdays' | 'weekends';
  };
  skoolUrl?: string;
  actionLabel?: string;
}

export interface AudioSection {
  id: string;
  title: string;
  startTime: number; // in seconds
  endTime: number; // in seconds
  paragraphIndex?: number;
}

export interface BookChapterQuote {
  text: string;
  author?: string;
}

export interface ChapterEssence {
  coreInsight: string; // Kern-Erkenntnis
  reflectionPrompt: string; // Reflexions-Impuls
  actionableStep: string; // Machbarer Schritt
  takeaways?: string[]; // Ergänzende Kernpunkte
}

export interface BookChapter {
  id: string;
  number: number;
  title: string;
  subtitle: string;
  readingTimeMinutes: number;
  audioDurationSeconds: number;
  audioUrl?: string;
  contentMarkdown: string;
  pdfUrl?: string;
  questAction: ChapterQuest;
  linkedSkillId?: string;
  linkedValueId?: string;
  quotes?: BookChapterQuote[];
  audioSections?: AudioSection[];
  essence?: ChapterEssence;
}

export interface AudioPlayerState {
  currentChapterId: string | null;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number; // 1.0, 1.25, 1.5, 2.0
  isExpanded: boolean;
  volume: number;
  isMuted: boolean;
}

export interface ReadingProgress {
  chapterId: string;
  readProgressPercent: number;
  isCompleted: boolean;
  completedAt?: string;
  questCompleted: boolean;
  userNotes?: string;
  lastAudioPositionSeconds?: number;
}

export type ReadingMode = 'natural' | 'sepia' | 'dark' | 'focus';
export type ReaderFontSize = 'small' | 'medium' | 'large' | 'xlarge';
export type ReaderFontFamily = 'serif' | 'sans';

export interface ReaderSettings {
  fontSize: ReaderFontSize;
  fontFamily: ReaderFontFamily;
  mode: ReadingMode;
  autoScrollAudio: boolean;
}
