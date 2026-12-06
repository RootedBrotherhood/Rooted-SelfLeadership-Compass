import React, { useState, useEffect, useRef } from 'react';
import {
  BookOpen,
  Headphones,
  FileDown,
  CheckCircle2,
  Settings2,
  Sparkles,
  ArrowRight,
  ArrowLeft,
  ExternalLink,
  Plus,
  Flame,
  Shield,
  Compass,
  Type,
  Volume2,
  Check,
  ChevronDown,
  X,
  List,
  Clock,
  KeyRound,
} from 'lucide-react';
import {
  BookChapter,
  ReadingProgress,
  ReaderSettings,
  ReadingMode,
  ReaderFontSize,
} from '../types/book';
import { Habit, Language } from '../types';
import { BOOK_CHAPTERS, getChapterById, getNextChapter, getPrevChapter } from '../data/bookChapters';
import { isFeatureEnabled } from '../config/features';
import { SHOW_GAME_STATS } from '../utils/habitGameXp';
import {
  getStoredElevenLabsKey,
  setStoredElevenLabsKey,
  getStoredElevenLabsVoiceId,
  setStoredElevenLabsVoiceId,
  fetchVoices,
  generateSpeech,
  ElevenLabsVoice,
} from '../services/elevenlabs';
import {
  OpenAITtsPlayer,
  OPENAI_VOICES,
  OPENAI_MODELS,
  OpenAITtsVoice,
  OpenAITtsModel,
  TtsProvider,
  getStoredOpenAIKey,
  setStoredOpenAIKey,
  getStoredOpenAIVoice,
  setStoredOpenAIVoice,
  getStoredOpenAIModel,
  setStoredOpenAIModel,
  getStoredTtsProvider,
  setStoredTtsProvider,
} from '../services/openaiTts';
import { AudiobookPlayer } from './AudiobookPlayer';
import { RootedSheet } from './RootedSheet';

interface BookReaderViewProps {
  language?: Language;
  initialChapterId?: string;
  readingProgressRecord?: Record<string, ReadingProgress>;
  onSaveProgress?: (chapterId: string, progress: Partial<ReadingProgress>) => void;
  onStartAudiobook?: (chapter: BookChapter) => void;
  currentPlayingChapterId?: string | null;
  audioCurrentTime?: number;
  isAudioPlaying?: boolean;
  onSeekAudio?: (seconds: number) => void;
  onAddHabit?: (habit: Partial<Habit>) => void;
  onNavigateToSkillTree?: (skillId?: string) => void;
  onBackToLernwelt?: () => void;
  onOpenTour?: () => void;
  onOpenChapterLesson?: (chapterId: string) => void;
  onOpenChapterLexikon?: (chapterId: string) => void;
}

type MarkdownBlock =
  | { type: 'heading'; level: 2 | 3 | 4; text: string }
  | { type: 'blockquote'; text: string }
  | { type: 'hr' }
  | { type: 'ul'; items: string[] }
  | { type: 'ol'; items: string[] }
  | { type: 'table'; rows: string[][] }
  | { type: 'paragraph'; text: string };

function normalizeSpaces(text: string): string {
  return text.replace(/[ \t]{2,}/g, ' ').trim();
}

function renderInlineMarkdown(text: string): React.ReactNode[] {
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*\n]+\*|`[^`]+`|\[[^\]]+\]\([^)]+\)|https?:\/\/[^\s)]+)/g;
  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('**') && token.endsWith('**')) {
      parts.push(
        <strong key={`b-${keyIdx++}`} className="font-semibold">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith('*') && token.endsWith('*')) {
      parts.push(
        <em key={`i-${keyIdx++}`} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    } else if (token.startsWith('`') && token.endsWith('`')) {
      parts.push(
        <code key={`c-${keyIdx++}`} className="px-1.5 py-0.5 rounded bg-black/5 font-mono text-[0.9em]">
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith('[')) {
      const linkMatch = token.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
      if (linkMatch) {
        parts.push(
          <a
            key={`l-${keyIdx++}`}
            href={linkMatch[2]}
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[#2E4736]/40 hover:decoration-[#2E4736] text-[#2E4736] break-all"
          >
            {linkMatch[1]}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith('http://') || token.startsWith('https://')) {
      parts.push(
        <a
          key={`u-${keyIdx++}`}
          href={token}
          target="_blank"
          rel="noreferrer"
          className="underline decoration-[#2E4736]/40 hover:decoration-[#2E4736] text-[#2E4736] break-all"
        >
          {token}
        </a>
      );
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts.length > 0 ? parts : [text];
}

function parseMarkdownBlocks(markdown: string): MarkdownBlock[] {
  const normalized = markdown.replace(/\r\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
  const lines = normalized.split('\n');
  const blocks: MarkdownBlock[] = [];

  let i = 0;
  while (i < lines.length) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    if (!line) {
      i++;
      continue;
    }

    // Horizontal rule
    if (/^(-{3,}|\*{3,})$/.test(line)) {
      blocks.push({ type: 'hr' });
      i++;
      continue;
    }

    // Headings (#, ##, ###, ####)
    const headingMatch = line.match(/^(#{1,4})\s+(.+)$/);
    if (headingMatch) {
      const hashes = headingMatch[1].length;
      const level: 2 | 3 | 4 = hashes <= 2 ? 2 : hashes === 3 ? 3 : 4;
      blocks.push({ type: 'heading', level, text: normalizeSpaces(headingMatch[2]) });
      i++;
      continue;
    }

    // Blockquote
    if (line.startsWith('> ')) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('> ')) {
        quoteLines.push(lines[i].trim().replace(/^>\s*/, ''));
        i++;
      }
      const joined = normalizeSpaces(quoteLines.join(' '))
        .replace(/^"/, '')
        .replace(/"$/, '');
      blocks.push({ type: 'blockquote', text: joined });
      continue;
    }

    // Unordered list (- , * , • )
    if (/^([-*•])\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^([-*•])\s+/.test(lines[i].trim())) {
        items.push(normalizeSpaces(lines[i].trim().replace(/^([-*•])\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ul', items });
      continue;
    }

    // Ordered list (1. , 2. )
    if (/^\d+\.\s+/.test(line)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(normalizeSpaces(lines[i].trim().replace(/^\d+\.\s+/, '')));
        i++;
      }
      blocks.push({ type: 'ol', items });
      continue;
    }

    // Table
    if (line.includes('|') && lines[i + 1]?.trim().includes('|')) {
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes('|')) {
        const rowLine = lines[i].trim();
        if (!/^[\s|:-]+$/.test(rowLine)) {
          const cols = rowLine
            .split('|')
            .map((c) => normalizeSpaces(c))
            .filter((c) => c.length > 0);
          if (cols.length > 0) rows.push(cols);
        }
        i++;
      }
      if (rows.length > 0) {
        blocks.push({ type: 'table', rows });
      }
      continue;
    }

    // Standard paragraph (collect consecutive non-empty, non-special lines)
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== '' &&
      !/^(#{1,4})\s+/.test(lines[i].trim()) &&
      !lines[i].trim().startsWith('> ') &&
      !/^([-*•])\s+/.test(lines[i].trim()) &&
      !/^\d+\.\s+/.test(lines[i].trim()) &&
      !/^(-{3,}|\*{3,})$/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i++;
    }
    if (paraLines.length > 0) {
      blocks.push({ type: 'paragraph', text: normalizeSpaces(paraLines.join(' ')) });
    }
  }

  return blocks;
}

const CHAPTER_GROUPS = [
  {
    id: 'einstieg',
    label: 'Einstieg & Teil I',
    chapters: BOOK_CHAPTERS.filter((ch) => ch.id === 'prolog' || ch.id === 'teil-1-einleitung'),
  },
  {
    id: 'hauptteil',
    label: 'Kapitel 1–5',
    chapters: BOOK_CHAPTERS.filter((ch) => ch.id.startsWith('kapitel-')),
  },
  {
    id: 'abschluss',
    label: 'Abschluss & Anhang',
    chapters: BOOK_CHAPTERS.filter((ch) =>
      ['epilog', 'meine-geschichte', 'anhang-30-tage'].includes(ch.id)
    ),
  },
].filter((group) => group.chapters.length > 0);

function getShortChapterTag(ch: BookChapter): string {
  if (ch.id === 'prolog') return 'Prolog';
  if (ch.id === 'teil-1-einleitung') return 'Teil I';
  if (ch.id === 'epilog') return 'Epilog';
  if (ch.id === 'meine-geschichte') return 'Bio';
  if (ch.id === 'anhang-30-tage') return 'Anhang';
  if (ch.id === 'kapitel-7b') return 'K7b';
  return `K${ch.number}`;
}

const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 'medium',
  fontFamily: 'serif',
  mode: 'natural',
  autoScrollAudio: true,
};

export const BookReaderView: React.FC<BookReaderViewProps> = ({
  language = 'de',
  initialChapterId = BOOK_CHAPTERS[0].id,
  readingProgressRecord = {},
  onSaveProgress,
  onStartAudiobook,
  currentPlayingChapterId,
  audioCurrentTime = 0,
  isAudioPlaying = false,
  onSeekAudio,
  onAddHabit,
  onNavigateToSkillTree,
  onBackToLernwelt,
  onOpenTour,
  onOpenChapterLesson,
  onOpenChapterLexikon,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId);

  useEffect(() => {
    if (initialChapterId) {
      setSelectedChapterId(initialChapterId);
    }
  }, [initialChapterId]);
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    try {
      const stored = localStorage.getItem('rooted_reader_settings');
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isChapterDrawerOpen, setIsChapterDrawerOpen] = useState(false);
  const [isAudioSettingsOpen, setIsAudioSettingsOpen] = useState(false);
  const [ttsProvider, setTtsProvider] = useState<TtsProvider>(getStoredTtsProvider);
  const [openAIKey, setOpenAIKey] = useState(getStoredOpenAIKey);
  const [openAIVoice, setOpenAIVoice] = useState<OpenAITtsVoice>(getStoredOpenAIVoice);
  const [openAIModel, setOpenAIModel] = useState<OpenAITtsModel>(getStoredOpenAIModel);
  const [elevenLabsKey, setElevenLabsKey] = useState(getStoredElevenLabsKey());
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState(getStoredElevenLabsVoiceId());
  const [availableVoices, setAvailableVoices] = useState<ElevenLabsVoice[]>([]);

  // Local cloud TTS player state (used for OpenAI TTS & ElevenLabs)
  const [localAudioChapter, setLocalAudioChapter] = useState<BookChapter | null>(null);
  const [localIsPlaying, setLocalIsPlaying] = useState(false);
  const [localIsGenerating, setLocalIsGenerating] = useState(false);
  const [localCurrentTime, setLocalCurrentTime] = useState(0);
  const [localDuration, setLocalDuration] = useState(0);
  const [localPlaybackRate, setLocalPlaybackRate] = useState(1.0);
  const [localIsExpanded, setLocalIsExpanded] = useState(false);
  const [localSourceLabel, setLocalSourceLabel] = useState<string>('');
  const [localChunkProgress, setLocalChunkProgress] = useState<{ current: number; total: number } | undefined>(undefined);
  const openAIPlayerRef = useRef<OpenAITtsPlayer | null>(null);
  const elevenLabsAudioRef = useRef<HTMLAudioElement | null>(null);
  const elevenLabsUrlRef = useRef<string | null>(null);

  const [notesInput, setNotesInput] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [readingContentMode, setReadingContentMode] = useState<'essence' | 'full'>(() => {
    try {
      const stored = localStorage.getItem('rooted_reader_content_view_mode');
      return stored === 'essence' || stored === 'full' ? stored : 'full';
    } catch {
      return 'full';
    }
  });

  const handleSetReaderMode = (mode: 'essence' | 'full') => {
    setReadingContentMode(mode);
    try {
      localStorage.setItem('rooted_reader_content_view_mode', mode);
    } catch {
      // ignore
    }
    showToast(
      mode === 'essence'
        ? 'Essenz-Modus: Kern-Erkenntnis, Reflexion & Schritt'
        : 'Vollständiges Buchkapitel aktiviert'
    );
  };

  const contentRef = useRef<HTMLDivElement>(null);

  const chapter = getChapterById(selectedChapterId) || BOOK_CHAPTERS[0];
  const progress: ReadingProgress = readingProgressRecord[chapter.id] || {
    chapterId: chapter.id,
    readProgressPercent: 0,
    isCompleted: false,
    questCompleted: false,
    userNotes: '',
  };

  // Sync notes when chapter changes
  useEffect(() => {
    setNotesInput(progress.userNotes || '');
  }, [chapter.id, progress.userNotes]);

  // Save settings to LocalStorage
  useEffect(() => {
    localStorage.setItem('rooted_reader_settings', JSON.stringify(settings));
  }, [settings]);

  // Load ElevenLabs voices when modal opens
  useEffect(() => {
    if (isAudioSettingsOpen) {
      fetchVoices(elevenLabsKey).then(setAvailableVoices);
    }
  }, [isAudioSettingsOpen, elevenLabsKey]);

  // Close chapter drawer on Escape
  useEffect(() => {
    if (!isChapterDrawerOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setIsChapterDrawerOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isChapterDrawerOpen]);

  const stopLocalAudio = () => {
    if (openAIPlayerRef.current) {
      openAIPlayerRef.current.stop();
      openAIPlayerRef.current = null;
    }
    if (elevenLabsAudioRef.current) {
      elevenLabsAudioRef.current.pause();
      elevenLabsAudioRef.current = null;
    }
    if (elevenLabsUrlRef.current) {
      URL.revokeObjectURL(elevenLabsUrlRef.current);
      elevenLabsUrlRef.current = null;
    }
    setLocalIsPlaying(false);
    setLocalIsGenerating(false);
    setLocalChunkProgress(undefined);
  };

  // Cleanup local audio on unmount
  useEffect(() => {
    return () => {
      stopLocalAudio();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleSelectChapter = (chapterId: string) => {
    setSelectedChapterId(chapterId);
    setIsChapterDrawerOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const startCloudAudiobook = async (targetChapter: BookChapter, providerOverride?: TtsProvider) => {
    // Vorproduzierte MP3 direkt abspielen, wenn vorhanden und kein Provider-Wechsel erzwungen wurde
    if (!providerOverride && targetChapter.audioUrl) {
      stopLocalAudio();
      setLocalAudioChapter(targetChapter);
      setLocalDuration(targetChapter.audioDurationSeconds);
      setLocalCurrentTime(0);
      setLocalIsGenerating(false);
      setLocalSourceLabel('Hörbuch (MP3)');
      const audio = new Audio(targetChapter.audioUrl);
      audio.playbackRate = localPlaybackRate;
      elevenLabsAudioRef.current = audio;
      audio.onloadedmetadata = () => {
        if (audio.duration && isFinite(audio.duration)) {
          setLocalDuration(audio.duration);
        }
      };
      audio.ontimeupdate = () => setLocalCurrentTime(audio.currentTime);
      audio.onended = () => setLocalIsPlaying(false);
      try {
        await audio.play();
        setLocalIsPlaying(true);
      } catch {
        showToast('Audio konnte nicht gestartet werden.');
      }
      return;
    }

    const provider = providerOverride ?? ttsProvider;

    if (provider === 'openai') {
      const key = openAIKey.trim() || getStoredOpenAIKey();
      if (!key) {
        showToast('Bitte OpenAI API-Key in den Audio-Einstellungen hinterlegen — nutze WebSpeech-Fallback.');
        if (onStartAudiobook) onStartAudiobook(targetChapter);
        return;
      }

      stopLocalAudio();
      const player = new OpenAITtsPlayer();
      openAIPlayerRef.current = player;
      const voiceLabel = OPENAI_VOICES.find((v) => v.id === openAIVoice)?.id || openAIVoice;
      setLocalAudioChapter(targetChapter);
      setLocalDuration(targetChapter.audioDurationSeconds);
      setLocalCurrentTime(0);
      setLocalIsGenerating(true);
      setLocalSourceLabel(`OpenAI TTS · ${voiceLabel}`);

      try {
        await player.start({
          text: `${targetChapter.title}. ${targetChapter.subtitle}. ${targetChapter.contentMarkdown}`,
          estimatedDurationSeconds: targetChapter.audioDurationSeconds,
          playbackRate: localPlaybackRate,
          voice: openAIVoice,
          model: openAIModel,
          apiKey: key,
          onStateChange: (st) => {
            setLocalIsPlaying(st.isPlaying);
            setLocalIsGenerating(st.isGenerating);
            setLocalCurrentTime(st.currentTime);
            setLocalDuration(st.duration);
            setLocalChunkProgress(
              st.totalChunks > 1 ? { current: st.chunkIndex, total: st.totalChunks } : undefined
            );
            if (st.error) {
              showToast(`${st.error}`);
            }
          },
          onEnd: () => {
            setLocalIsPlaying(false);
          },
        });
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'OpenAI TTS fehlgeschlagen';
        showToast(`${msg}`);
        stopLocalAudio();
        setLocalAudioChapter(null);
      }
      return;
    }

    if (provider === 'elevenlabs') {
      const key = elevenLabsKey.trim() || getStoredElevenLabsKey();
      if (!key) {
        showToast('Bitte ElevenLabs API-Key hinterlegen — nutze WebSpeech-Fallback.');
        if (onStartAudiobook) onStartAudiobook(targetChapter);
        return;
      }

      stopLocalAudio();
      setLocalAudioChapter(targetChapter);
      setLocalDuration(targetChapter.audioDurationSeconds);
      setLocalCurrentTime(0);
      setLocalIsGenerating(true);
      setLocalSourceLabel('ElevenLabs');

      try {
        const { audioUrl } = await generateSpeech({
          text: `${targetChapter.title}. ${targetChapter.contentMarkdown}`,
          voiceId: elevenLabsVoiceId,
          apiKey: key,
        });
        elevenLabsUrlRef.current = audioUrl;
        const audio = new Audio(audioUrl);
        audio.playbackRate = localPlaybackRate;
        elevenLabsAudioRef.current = audio;

        audio.onloadedmetadata = () => {
          if (audio.duration && isFinite(audio.duration)) {
            setLocalDuration(audio.duration);
          }
          setLocalIsGenerating(false);
        };
        audio.ontimeupdate = () => {
          setLocalCurrentTime(audio.currentTime);
        };
        audio.onended = () => {
          setLocalIsPlaying(false);
        };
        await audio.play();
        setLocalIsGenerating(false);
        setLocalIsPlaying(true);
      } catch (err) {
        const msg = err instanceof Error ? err.message : 'ElevenLabs Fehler';
        showToast(`${msg}`);
        stopLocalAudio();
        setLocalAudioChapter(null);
      }
      return;
    }

    // Browser WebSpeech fallback
    stopLocalAudio();
    setLocalAudioChapter(null);
    if (onStartAudiobook) {
      onStartAudiobook(targetChapter);
    }
  };

  const handleListenButtonClick = () => {
    if (localAudioChapter?.id === chapter.id) {
      handleLocalPlayPause();
      return;
    }
    void startCloudAudiobook(chapter);
  };

  const handleLocalPlayPause = () => {
    if (openAIPlayerRef.current) {
      if (localIsPlaying) {
        openAIPlayerRef.current.pause();
      } else {
        void openAIPlayerRef.current.resume();
      }
      return;
    }
    if (elevenLabsAudioRef.current) {
      if (localIsPlaying) {
        elevenLabsAudioRef.current.pause();
        setLocalIsPlaying(false);
      } else {
        void elevenLabsAudioRef.current.play();
        setLocalIsPlaying(true);
      }
    }
  };

  const handleLocalSeek = (seconds: number) => {
    if (openAIPlayerRef.current) {
      void openAIPlayerRef.current.seek(seconds);
      return;
    }
    if (elevenLabsAudioRef.current) {
      const clamped = Math.max(0, Math.min(seconds, localDuration || elevenLabsAudioRef.current.duration || 0));
      elevenLabsAudioRef.current.currentTime = clamped;
      setLocalCurrentTime(clamped);
    }
  };

  const handleLocalSkip = (delta: number) => {
    handleLocalSeek(localCurrentTime + delta);
  };

  const handleLocalPlaybackRate = (rate: number) => {
    setLocalPlaybackRate(rate);
    if (openAIPlayerRef.current) {
      openAIPlayerRef.current.setPlaybackRate(rate);
    }
    if (elevenLabsAudioRef.current) {
      elevenLabsAudioRef.current.playbackRate = rate;
    }
  };

  const handleLocalClose = () => {
    stopLocalAudio();
    setLocalAudioChapter(null);
    setLocalIsExpanded(false);
  };

  const handleToggleComplete = () => {
    const nextCompleted = !progress.isCompleted;
    if (onSaveProgress) {
      onSaveProgress(chapter.id, {
        isCompleted: nextCompleted,
        completedAt: nextCompleted ? new Date().toISOString() : undefined,
        readProgressPercent: nextCompleted ? 100 : progress.readProgressPercent,
      });
    }
    showToast(
      nextCompleted
        ? `Kapitel ${chapter.number} als gelesen markiert!${SHOW_GAME_STATS ? ' +50 XP' : ''}`
        : 'Status aktualisiert'
    );
  };

  const handleSaveNotes = () => {
    if (onSaveProgress) {
      onSaveProgress(chapter.id, {
        userNotes: notesInput,
      });
    }
    showToast('Erkenntnis gespeichert');
  };

  const handleCompleteQuest = () => {
    const nextQuestDone = !progress.questCompleted;
    if (onSaveProgress) {
      onSaveProgress(chapter.id, {
        questCompleted: nextQuestDone,
      });
    }
    showToast(
      nextQuestDone
        ? 'Quest erfolgreich gemeistert! Dein Baum wächst.'
        : 'Quest-Status zurückgesetzt'
    );
  };

  const handleConvertHabit = () => {
    if (chapter.questAction.habitDraft && onAddHabit) {
      onAddHabit({
        title: chapter.questAction.habitDraft.title,
        category: chapter.questAction.habitDraft.category || 'grounding',
        routineType: 'personal',
        smallVersion: chapter.questAction.habitDraft.smallVersion,
        returnPlan: chapter.questAction.habitDraft.returnPlan,
        frequency: 'daily',
        completedDates: [],
        createdAt: new Date().toISOString(),
      });
      if (onSaveProgress) {
        onSaveProgress(chapter.id, { questCompleted: true });
      }
      showToast('Routine wurde zu deinen täglichen Gewohnheiten hinzugefügt!');
    }
  };

  const handleDownloadPdf = () => {
    // Generate simple printable or markdown text preview download
    const blob = new Blob([`# ${chapter.title}\n\n${chapter.subtitle}\n\n${chapter.contentMarkdown}`], {
      type: 'text/markdown;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Rooted-Kapitel-${chapter.number}.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('Kapitel als Text heruntergeladen');
  };

  // Typography styling classes
  const fontClass = settings.fontFamily === 'serif' ? 'font-serif' : 'font-sans';
  const sizeClass = {
    small: 'text-sm leading-relaxed',
    medium: 'text-base leading-relaxed md:text-lg md:leading-loose',
    large: 'text-lg leading-loose md:text-xl md:leading-loose',
    xlarge: 'text-xl leading-loose md:text-2xl md:leading-loose',
  }[settings.fontSize];

  const modeTheme = {
    natural: {
      bg: 'bg-[#FAF7F2]',
      card: 'bg-white/80 border-[#DDD6C8]',
      text: 'text-[#1C261F]',
      subtext: 'text-stone-600',
      heading: 'text-[#1C261F]',
      quote: 'bg-white/90 border-[#2E4736] text-stone-800',
    },
    sepia: {
      bg: 'bg-[#F4ECD8]',
      card: 'bg-[#EAE0C7] border-[#D5C7A8]',
      text: 'text-[#3E2E1E]',
      subtext: 'text-[#68533C]',
      heading: 'text-[#2D1F13]',
      quote: 'bg-[#E5D9BE] border-[#68533C] text-[#3E2E1E]',
    },
    dark: {
      bg: 'bg-[#181E19]',
      card: 'bg-[#202721] border-[#2C382D]',
      text: 'text-[#DDE4DE]',
      subtext: 'text-[#95A597]',
      heading: 'text-[#F0F5F1]',
      quote: 'bg-[#222B23] border-[#4A6B53] text-[#DDE4DE]',
    },
    focus: {
      bg: 'bg-[#FFFFFF]',
      card: 'bg-stone-50 border-stone-200',
      text: 'text-stone-900',
      subtext: 'text-stone-600',
      heading: 'text-black',
      quote: 'bg-stone-50 border-stone-800 text-stone-900',
    },
  }[settings.mode];

  const nextChapter = getNextChapter(chapter.id);
  const prevChapter = getPrevChapter(chapter.id);

  // Active playing section (either App-level WebSpeech/Audio or local OpenAI/ElevenLabs player)
  const isLocalPlaying = localAudioChapter?.id === chapter.id && localIsPlaying;
  const isThisChapterPlaying =
    isLocalPlaying || (currentPlayingChapterId === chapter.id && isAudioPlaying);
  const activeTime = localAudioChapter?.id === chapter.id ? localCurrentTime : audioCurrentTime;
  const currentSection = chapter.audioSections?.find(
    (sec) => activeTime >= sec.startTime && activeTime < sec.endTime
  );

  return (
    <div className={`min-h-screen ${modeTheme.bg} transition-colors duration-300 pb-28`}>
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 z-50 px-4 py-2.5 rounded-full bg-[#2E4736] text-white text-xs font-semibold shadow-xl animate-fade-in flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-emerald-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* TOP BAR / NAVIGATION */}
      <header className={`sticky top-14 sm:top-16 z-20 ${modeTheme.bg} backdrop-blur-md bg-opacity-95 border-b border-[#DDD6C8]/60 transition-colors`}>
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Chapter Drawer Trigger Button */}
          <button
            type="button"
            onClick={() => setIsChapterDrawerOpen(true)}
            aria-label="Kapitelübersicht öffnen"
            className="flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl hover:bg-black/5 transition-colors min-w-0 cursor-pointer group"
          >
            <div className="p-1.5 rounded-xl bg-[#2E4736] text-white shrink-0 shadow-xs">
              <List className="w-4 h-4" />
            </div>
            <div className="min-w-0 text-left">
              <span className={`text-[10px] font-bold uppercase tracking-wider block leading-none mb-0.5 ${modeTheme.subtext}`}>
                Inhaltsverzeichnis
              </span>
              <span className={`text-xs sm:text-sm font-semibold truncate block max-w-[160px] sm:max-w-xs ${modeTheme.heading}`}>
                {chapter.title}
              </span>
            </div>
            <ChevronDown className={`w-4 h-4 shrink-0 transition-transform ${modeTheme.subtext}`} />
          </button>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {onBackToLernwelt && (
              <button
                type="button"
                onClick={onBackToLernwelt}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-white/90 hover:bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3] transition-colors cursor-pointer"
                title="Zurück zur Lernwelt (Lernpfad, Wiki & Glossar)"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Lernwelt (Pfad & Wiki)</span>
              </button>
            )}

            {/* Audio Listen Button */}
            <button
              type="button"
              onClick={handleListenButtonClick}
              disabled={localIsGenerating}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                isThisChapterPlaying
                  ? 'bg-[#2E4736] text-white shadow-xs'
                  : 'bg-[#EAF0EB] text-[#2E4736] hover:bg-[#D7E4D9]'
              } disabled:opacity-60`}
            >
              {localIsGenerating ? (
                <Sparkles className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Headphones className="w-3.5 h-3.5" />
              )}
              <span className="hidden sm:inline">
                {localIsGenerating ? 'Lädt...' : isThisChapterPlaying ? 'Läuft...' : 'Anhören'}
              </span>
            </button>

            {/* Typography & Mode Controls */}
            <button
              type="button"
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              aria-label="Leseansicht anpassen"
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-black/5 transition-colors cursor-pointer"
            >
              <Type className="w-4 h-4" />
            </button>

            {/* Voice / Audio TTS Configuration (Developer / Testing only when pre-rendered MP3s exist) */}
            {isFeatureEnabled('enableDeveloperSettings') && (
              <button
                type="button"
                onClick={() => setIsAudioSettingsOpen(true)}
                aria-label="Hörbuch & Stimme einstellen"
                className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-black/5 transition-colors cursor-pointer"
                title="Hörbuch & Stimme (OpenAI TTS / ElevenLabs / WebSpeech)"
              >
                <Settings2 className="w-4 h-4" />
              </button>
            )}

            {/* PDF / Export */}
            <button
              type="button"
              onClick={handleDownloadPdf}
              aria-label="Kapitel herunterladen"
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-black/5 transition-colors"
              title="Kapitel herunterladen"
            >
              <FileDown className="w-4 h-4" />
            </button>

            {/* Section Tour Guide */}
            {onOpenTour && (
              <button
                type="button"
                onClick={onOpenTour}
                aria-label={
                  language === 'en'
                    ? 'Open the Learning World introduction'
                    : language === 'lv'
                    ? 'Atvērt Mācību pasaules ievadu'
                    : 'Lernwelt-Einführung öffnen'
                }
                className="p-2 rounded-xl text-[#2E4736] hover:text-[#1C261F] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                title={
                  language === 'en'
                    ? 'Learning World introduction'
                    : language === 'lv'
                    ? 'Mācību pasaules ievads'
                    : 'Lernwelt-Einführung'
                }
              >
                <Compass className="w-4 h-4 text-[#2E4736]" />
              </button>
            )}
          </div>
        </div>

        {/* Typography Settings Drawer / Popover */}
        {isSettingsOpen && (
          <div className="border-t border-[#DDD6C8]/60 bg-white/95 backdrop-blur-md px-4 py-3 shadow-md animate-fade-in">
            <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-4 text-xs text-stone-700">
              {/* Theme Modes */}
              <div className="flex items-center gap-1.5">
                <span className="text-stone-500 font-medium">Modus:</span>
                {(['natural', 'sepia', 'dark', 'focus'] as ReadingMode[]).map((m) => (
                  <button
                    key={m}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, mode: m }))}
                    className={`px-2.5 py-1 rounded-lg capitalize font-medium transition-all ${
                      settings.mode === m
                        ? 'bg-[#2E4736] text-white shadow-xs'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {m === 'natural' ? 'Papier' : m === 'sepia' ? 'Sepia' : m === 'dark' ? 'Nacht' : 'Fokus'}
                  </button>
                ))}
              </div>

              {/* Font Size */}
              <div className="flex items-center gap-1.5">
                <span className="text-stone-500 font-medium">Schrift:</span>
                {(['small', 'medium', 'large', 'xlarge'] as ReaderFontSize[]).map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, fontSize: sz }))}
                    className={`px-2 py-1 rounded-lg text-xs font-medium uppercase ${
                      settings.fontSize === sz
                        ? 'bg-[#2E4736] text-white'
                        : 'bg-stone-100 hover:bg-stone-200 text-stone-700'
                    }`}
                  >
                    {sz === 'small' ? 'S' : sz === 'medium' ? 'M' : sz === 'large' ? 'L' : 'XL'}
                  </button>
                ))}
              </div>

              {/* Font Family */}
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, fontFamily: 'serif' }))}
                  className={`px-2.5 py-1 rounded-lg font-serif font-medium ${
                    settings.fontFamily === 'serif'
                      ? 'bg-[#2E4736] text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  Serif
                </button>
                <button
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, fontFamily: 'sans' }))}
                  className={`px-2.5 py-1 rounded-lg font-sans font-medium ${
                    settings.fontFamily === 'sans'
                      ? 'bg-[#2E4736] text-white'
                      : 'bg-stone-100 text-stone-700'
                  }`}
                >
                  Sans
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* READING CONTAINER */}
      <main className="max-w-3xl mx-auto px-5 sm:px-8 pt-8 sm:pt-12">
        {/* Synchronized Audio Indicator Pill */}
        {isThisChapterPlaying && currentSection && (
          <div className="mb-6 p-3 bg-[#EAF0EB]/80 border border-[#C6DAC9] rounded-2xl flex items-center justify-between text-xs text-[#2E4736] animate-pulse">
            <div className="flex items-center gap-2">
              <Headphones className="w-4 h-4 text-[#2E4736]" />
              <span className="font-semibold">Synchronisiertes Audio aktiv:</span>
              <span className="truncate">{currentSection.title}</span>
            </div>
            <button
              type="button"
              onClick={() => onSeekAudio && onSeekAudio(currentSection.startTime)}
              className="text-[11px] underline font-medium hover:text-[#18261C]"
            >
              Abschnitt neu starten
            </button>
          </div>
        )}

        {/* Chapter Header */}
        <header className="mb-10 space-y-3 border-b border-[#DDD6C8]/60 pb-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-bold tracking-widest uppercase px-2.5 py-1 rounded-full bg-[#EAF0EB] text-[#2E4736]">
                {chapter.id === 'prolog'
                  ? 'Prolog'
                  : chapter.id === 'teil-1-einleitung'
                  ? 'Teil I'
                  : chapter.id === 'epilog'
                  ? 'Epilog'
                  : chapter.id === 'meine-geschichte'
                  ? 'Biografie'
                  : chapter.id === 'anhang-30-tage'
                  ? 'Anhang'
                  : `Kapitel ${chapter.number} von ${BOOK_CHAPTERS.filter((c) => c.number > 0).length}`}
              </span>
              <span className={`text-xs ${modeTheme.subtext}`}>
                ~{chapter.readingTimeMinutes} Min. Lesezeit
              </span>
            </div>

            {/* Completion Status Badge */}
            {progress.isCompleted && (
              <span className="flex items-center gap-1 text-xs font-semibold text-emerald-700 bg-emerald-100/80 px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Gelesen</span>
              </span>
            )}
          </div>

          <h1 className={`font-serif text-3xl sm:text-4xl md:text-5xl font-bold tracking-tight leading-tight ${modeTheme.heading}`}>
            {chapter.title.replace(/^Kapitel\s+\d+\s*[:–—-]\s*/i, '')}
          </h1>

          <p className={`text-base sm:text-lg italic font-serif leading-relaxed ${modeTheme.subtext}`}>
            {chapter.subtitle}
          </p>

          {/* Linked Skill Tree & Value Pill */}
          <div className="flex flex-wrap items-center gap-2 pt-2">
            {chapter.linkedSkillId && (
              <button
                type="button"
                onClick={() => onNavigateToSkillTree && onNavigateToSkillTree(chapter.linkedSkillId)}
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)] hover:bg-[var(--bg-muted)] transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>Verknüpft: {chapter.linkedSkillId.replace('skill-', '').toUpperCase()}</span>
              </button>
            )}
            {chapter.linkedValueId && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[var(--bg-surface)] border border-[var(--border-subtle)] text-xs font-medium text-[var(--text-primary)]">
                <Shield className="w-3.5 h-3.5 text-[#8E644D]" />
                <span>Wert: {chapter.linkedValueId}</span>
              </span>
            )}
          </div>
        </header>

        {/* READER VIEW MODE TOGGLE (Essenz / Kompakt vs. Vollständiges Buchkapitel) */}
        <div className="mb-8 p-1.5 rounded-2xl bg-[#EDE6D8]/80 border border-[#D5C9B3] shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => handleSetReaderMode('essence')}
              className={`flex-1 sm:flex-none px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-serif font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                readingContentMode === 'essence'
                  ? 'bg-[#2E4736] text-white shadow-xs'
                  : 'text-stone-700 hover:text-[#2E4736] hover:bg-white/60'
              }`}
            >
              <Sparkles className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${readingContentMode === 'essence' ? 'text-amber-300' : 'text-[#2E4736]'}`} />
              <span>Essenz / Kompakt</span>
            </button>
            <button
              type="button"
              onClick={() => handleSetReaderMode('full')}
              className={`flex-1 sm:flex-none px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-serif font-semibold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                readingContentMode === 'full'
                  ? 'bg-[#2E4736] text-white shadow-xs'
                  : 'text-stone-700 hover:text-[#2E4736] hover:bg-white/60'
              }`}
            >
              <BookOpen className={`w-3.5 h-3.5 sm:w-4 sm:h-4 ${readingContentMode === 'full' ? 'text-emerald-300' : 'text-stone-600'}`} />
              <span>Vollständiges Buchkapitel</span>
            </button>
          </div>

          <div className="hidden sm:flex items-center gap-2 text-[11px] text-stone-600 font-serif italic pr-2">
            {readingContentMode === 'essence' ? (
              <span>Schnelle Übersicht: Kern-Erkenntnis, Reflexion & Schritt</span>
            ) : (
              <span>Volltext aus dem Manuskript (~{chapter.readingTimeMinutes} Min.)</span>
            )}
          </div>
        </div>

        {/* CONDITIONAL CONTENT: ESSENZ vs. FULL CHAPTER */}
        {readingContentMode === 'essence' ? (
          <section className="space-y-6 animate-fade-in">
            {/* Header info banner for essence */}
            <div className="p-4 rounded-2xl bg-[#EAF0EB]/90 border border-[#C6DAC9] flex items-center justify-between text-xs text-[#2E4736]">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-[#2E4736] shrink-0" />
                <span className="font-semibold">Kompakter Digest:</span>
                <span className="text-stone-700">Die Quintessenz auf den Punkt gebracht.</span>
              </div>
              <button
                type="button"
                onClick={() => handleSetReaderMode('full')}
                className="text-[11px] underline font-medium hover:text-[#18261C] shrink-0"
              >
                Ganzes Kapitel lesen
              </button>
            </div>

            {/* 1. KERN-ERKENNTNIS */}
            <div className="p-6 sm:p-7 rounded-3xl bg-white/95 border border-[#DDD6C8] shadow-sm space-y-4">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#2E4736] text-white">
                  <Shield className="w-4 h-4 text-emerald-300" />
                </span>
                <span className="text-[11px] font-bold tracking-widest uppercase text-[#2E4736]">
                  1. Kern-Erkenntnis
                </span>
              </div>
              <blockquote className="font-serif italic text-lg sm:text-xl text-[#1C261F] leading-relaxed border-l-4 border-[#2E4736] pl-4 py-1">
                „{chapter.essence?.coreInsight || chapter.quotes?.[0]?.text || chapter.subtitle}“
              </blockquote>
              {chapter.essence?.takeaways && chapter.essence.takeaways.length > 0 && (
                <div className="pt-2 space-y-2">
                  <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider block">
                    Zentrale Erkenntnisse:
                  </span>
                  <ul className="space-y-2 text-xs sm:text-sm text-stone-700">
                    {chapter.essence.takeaways.map((point, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-2 shrink-0" />
                        <span className="leading-relaxed">{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* 2. REFLEXIONS-IMPULS */}
            <div className="p-6 sm:p-7 rounded-3xl bg-gradient-to-br from-[#FAF7F2] to-[#F4ECD8] border border-[#DDD6C8] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#8E644D] text-white">
                    <Compass className="w-4 h-4 text-amber-200" />
                  </span>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-[#8E644D]">
                    2. Reflexions-Impuls
                  </span>
                </div>
                <span className="text-[11px] text-stone-500 font-serif italic">
                  Ehrlicher Blick nach innen
                </span>
              </div>
              <p className="font-serif text-base sm:text-lg text-[#1C261F] leading-relaxed font-medium">
                {chapter.essence?.reflectionPrompt || chapter.questAction.reflectionPrompt}
              </p>

              {/* Quick reflection input */}
              <div className="space-y-2 pt-2">
                <label className="text-[11px] font-bold text-stone-600 block">
                  Deine persönliche Erkenntnis festhalten:
                </label>
                <textarea
                  value={notesInput}
                  onChange={(e) => setNotesInput(e.target.value)}
                  placeholder="Halte deinen Gedanken fest..."
                  rows={3}
                  className="w-full p-3 rounded-2xl bg-white border border-[#DDD6C8] text-xs sm:text-sm text-stone-900 focus:outline-hidden focus:border-[#2E4736] font-serif leading-relaxed resize-none"
                />
                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNotes}
                    className="px-3.5 py-1.5 rounded-xl bg-[#2E4736] text-white text-xs font-semibold hover:bg-[#203626] transition-colors cursor-pointer"
                  >
                    Notiz speichern
                  </button>
                </div>
              </div>
            </div>

            {/* 3. MACHBARER SCHRITT */}
            <div className="p-6 sm:p-7 rounded-3xl bg-[#EAF0EB]/80 border-2 border-[#BFD4C3] shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-[#2E4736] text-white">
                    <Flame className="w-4 h-4 text-amber-300" />
                  </span>
                  <span className="text-[11px] font-bold tracking-widest uppercase text-[#2E4736]">
                    3. Machbarer Schritt
                  </span>
                </div>
                <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full">
                  Niedrigschwellige Tat
                </span>
              </div>
              <p className="text-sm sm:text-base text-[#1C261F] font-medium leading-relaxed">
                {chapter.essence?.actionableStep || chapter.questAction.description}
              </p>

              {chapter.questAction.habitDraft && (
                <div className="p-3.5 rounded-2xl bg-white/90 border border-[#BFD4C3] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="font-bold text-[#1C261F] block">
                      Vorschlag als tägliche Routine:
                    </span>
                    <span className="text-stone-600">
                      {chapter.questAction.habitDraft.title} ({chapter.questAction.habitDraft.smallVersion})
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleConvertHabit}
                    className="px-3.5 py-2 rounded-xl bg-[#2E4736] text-white font-semibold text-xs hover:bg-[#203626] transition-colors cursor-pointer shrink-0 inline-flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>In Routinen übernehmen</span>
                  </button>
                </div>
              )}
            </div>

            {/* Switch to full text prompt */}
            <div className="p-4 rounded-2xl bg-white/70 border border-[#DDD6C8] text-center space-y-2">
              <p className="text-xs text-stone-600 font-serif italic">
                Möchtest du das gesamte Kapitel mit allen Hintergrundtexten lesen?
              </p>
              <button
                type="button"
                onClick={() => handleSetReaderMode('full')}
                className="px-4 py-2 rounded-xl bg-[#EDE8DE] hover:bg-[#DDD6C8] text-[#1C261F] text-xs font-semibold font-serif inline-flex items-center gap-2 transition-colors cursor-pointer"
              >
                <BookOpen className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>Zum vollständigen Buchkapitel wechseln</span>
                <ArrowRight className="w-3.5 h-3.5 text-stone-500" />
              </button>
            </div>
          </section>
        ) : (
          <>
            {/* Audio Sections Quick Jump Bar */}
            {chapter.audioSections && chapter.audioSections.length > 0 && (
              <nav
                aria-label="Audio Abschnitte"
                className="mb-8 p-3 rounded-2xl bg-[var(--bg-surface)] border border-[var(--border-subtle)] flex items-center gap-2 overflow-x-auto text-xs shadow-2xs"
              >
                <span className="text-[11px] font-bold text-[var(--text-secondary)] uppercase tracking-wider shrink-0 mr-1">
                  Sprungmarken:
                </span>
                {chapter.audioSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      if (localAudioChapter?.id === chapter.id) {
                        handleLocalSeek(sec.startTime);
                        return;
                      }
                      if (ttsProvider !== 'webspeech' && !isThisChapterPlaying) {
                        void startCloudAudiobook(chapter).then(() => handleLocalSeek(sec.startTime));
                        return;
                      }
                      if (onStartAudiobook && !isThisChapterPlaying) {
                        onStartAudiobook(chapter);
                      }
                      if (onSeekAudio) {
                        onSeekAudio(sec.startTime);
                      }
                    }}
                    className="px-3 py-1.5 rounded-lg bg-[var(--bg-muted)] hover:bg-[var(--bg-accent-soft)] text-[var(--text-primary)] hover:text-[var(--accent)] border border-[var(--border-subtle)] transition-colors whitespace-nowrap text-xs font-semibold cursor-pointer"
                  >
                    {sec.title}
                  </button>
                ))}
              </nav>
            )}

            {/* MAIN TEXT BODY */}
            <article
              ref={contentRef}
              className={`${fontClass} ${sizeClass} ${modeTheme.text} space-y-6 prose-stone`}
            >
              {parseMarkdownBlocks(chapter.contentMarkdown).map((block, index) => {
                if (block.type === 'heading') {
                  if (block.level === 2) {
                    return (
                      <h2
                        key={index}
                        className={`font-serif text-2xl sm:text-3xl font-bold pt-6 pb-2 border-b border-[#DDD6C8]/40 ${modeTheme.heading}`}
                      >
                        {renderInlineMarkdown(block.text)}
                      </h2>
                    );
                  }
                  if (block.level === 3) {
                    return (
                      <h3
                        key={index}
                        className={`font-serif text-xl sm:text-2xl font-bold pt-4 pb-1 ${modeTheme.heading}`}
                      >
                        {renderInlineMarkdown(block.text)}
                      </h3>
                    );
                  }
                  return (
                    <h4
                      key={index}
                      className={`font-serif text-lg sm:text-xl font-semibold pt-3 ${modeTheme.heading}`}
                    >
                      {renderInlineMarkdown(block.text)}
                    </h4>
                  );
                }

                if (block.type === 'blockquote') {
                  return (
                    <blockquote
                      key={index}
                      className={`my-6 p-5 border-l-4 rounded-r-2xl italic font-serif text-base sm:text-lg shadow-xs ${modeTheme.quote}`}
                    >
                      {renderInlineMarkdown(block.text)}
                    </blockquote>
                  );
                }

                if (block.type === 'hr') {
                  return <hr key={index} className="my-8 border-[#DDD6C8]/60" />;
                }

                if (block.type === 'ul') {
                  return (
                    <ul key={index} className="space-y-2.5 pl-5 list-disc marker:text-[#2E4736]">
                      {block.items.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {renderInlineMarkdown(item)}
                        </li>
                      ))}
                    </ul>
                  );
                }

                if (block.type === 'ol') {
                  return (
                    <ol key={index} className="space-y-2.5 pl-5 list-decimal marker:text-[#2E4736] marker:font-semibold">
                      {block.items.map((item, i) => (
                        <li key={i} className="leading-relaxed">
                          {renderInlineMarkdown(item)}
                        </li>
                      ))}
                    </ol>
                  );
                }

                if (block.type === 'table') {
                  return (
                    <div key={index} className="my-6 overflow-x-auto">
                      <table className="w-full text-left text-sm border-collapse border border-[#DDD6C8]">
                        <tbody>
                          {block.rows.map((cols, rIdx) => (
                            <tr
                              key={rIdx}
                              className={rIdx === 0 ? 'bg-stone-200/60 font-bold' : 'border-t border-[#DDD6C8]'}
                            >
                              {cols.map((col, cIdx) => (
                                <td key={cIdx} className="p-3 border-r border-[#DDD6C8]">
                                  {renderInlineMarkdown(col)}
                                </td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                }

                return (
                  <p key={index} className="leading-relaxed sm:leading-loose">
                    {renderInlineMarkdown(block.text)}
                  </p>
                );
              })}
            </article>
          </>
        )}

        {/* CHAPTER QUEST & GAMIFIED ACTION CARD */}
        <section className="mt-14 p-6 sm:p-8 rounded-3xl bg-gradient-to-br from-[#FAF7F2] to-[#EFE8DC] border-2 border-[#D7CCB8] shadow-md space-y-6">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-[#2E4736] text-white">
                <Flame className="w-5 h-5 text-amber-300" />
              </span>
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E4736]">
                  Kapitel-Quest
                </span>
                <h4 className="font-serif text-lg sm:text-xl font-bold text-[#1C261F]">
                  {chapter.questAction.title}
                </h4>
              </div>
            </div>

            <button
              type="button"
              onClick={handleCompleteQuest}
              className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all ${
                progress.questCompleted
                  ? 'bg-emerald-700 text-white shadow-xs'
                  : 'bg-white border border-[#DDD6C8] text-stone-700 hover:bg-stone-50'
              }`}
            >
              <Check className="w-4 h-4" />
              <span>{progress.questCompleted ? 'Quest Erfüllt' : 'Als erledigt markieren'}</span>
            </button>
          </div>

          <p className="text-sm text-stone-700 leading-relaxed">
            {chapter.questAction.description}
          </p>

          {/* Interactive Quest Action */}
          {chapter.questAction.type === 'habit' && chapter.questAction.habitDraft && (
            <div className="p-4 bg-white/90 rounded-2xl border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-stone-500">
                  Empfohlene Routine
                </span>
                <p className="font-semibold text-sm text-[#1C261F]">
                  {chapter.questAction.habitDraft.title}
                </p>
                <p className="text-xs text-stone-500">
                  Mini-Version: {chapter.questAction.habitDraft.smallVersion}
                </p>
              </div>
              <button
                type="button"
                onClick={handleConvertHabit}
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#2E4736] text-white text-xs font-semibold rounded-xl hover:bg-[#203626] transition-colors shrink-0"
              >
                <Plus className="w-4 h-4" />
                <span>In meine Routinen übernehmen</span>
              </button>
            </div>
          )}

          {chapter.questAction.type === 'skool' && chapter.questAction.skoolUrl && (
            <div className="p-4 bg-white/90 rounded-2xl border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span className="text-[10px] font-bold uppercase text-stone-500">
                  Rooted Brotherhood Circle
                </span>
                <p className="font-semibold text-sm text-[#1C261F]">
                  Teile deine Erkenntnis mit anderen Männern
                </p>
              </div>
              <a
                href={chapter.questAction.skoolUrl}
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 px-4 py-2 bg-[#1C261F] text-white text-xs font-semibold rounded-xl hover:bg-black transition-colors shrink-0"
              >
                <ExternalLink className="w-4 h-4" />
                <span>Skool Circle öffnen</span>
              </a>
            </div>
          )}

          {/* Personal Reflection Notes Textarea */}
          {chapter.questAction.reflectionPrompt && (
            <div className="space-y-2 pt-2">
              <label htmlFor="reflection-notes-input" className="block text-xs font-semibold text-stone-700">
                {chapter.questAction.reflectionPrompt}
              </label>
              <textarea
                id="reflection-notes-input"
                aria-label="Persönliche Reflexion"
                rows={3}
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                placeholder="Schreibe deine ungeschminkte Reflexion hier auf..."
                className="w-full p-3 rounded-xl bg-white border border-[#DDD6C8] text-xs sm:text-sm text-stone-800 placeholder-stone-400 focus:outline-hidden focus:border-[#2E4736] shadow-inner"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleSaveNotes}
                  className="px-3 py-1.5 bg-[#2E4736] text-white text-xs font-semibold rounded-lg hover:bg-[#203626] transition-colors"
                >
                  Reflexion sichern
                </button>
              </div>
            </div>
          )}
        </section>

        {/* LERNWELT BRIDGE LINKS (Issue #30) */}
        {(onOpenChapterLesson || onOpenChapterLexikon) && (
          <section className="mt-8 p-4 sm:p-5 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="space-y-0.5">
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#2E4736] block">
                Brücke in die Lernwelt
              </span>
              <p className="text-xs text-stone-600">
                Vertiefe dieses Kapitel als geführte Kurz-Lektion oder schlage die Kernbegriffe im freien Wiki & Glossar nach.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {onOpenChapterLesson && (
                <button
                  type="button"
                  onClick={() => onOpenChapterLesson(chapter.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <Sparkles className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Als 5-Min.-Lektion üben</span>
                </button>
              )}
              {onOpenChapterLexikon && (
                <button
                  type="button"
                  onClick={() => onOpenChapterLexikon(chapter.id)}
                  className="px-3.5 py-2 rounded-xl bg-white hover:bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3] text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5 text-[#2E4736]" />
                  <span>Themen im Lexikon</span>
                </button>
              )}
            </div>
          </section>
        )}

        {/* BOTTOM COMPLETION & CHAPTER SWITCHER */}
        <footer className="mt-12 pt-6 border-t border-[#DDD6C8]/60 space-y-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
            <button
              type="button"
              onClick={handleToggleComplete}
              className={`w-full sm:w-auto flex items-center justify-center gap-2 px-6 py-3 rounded-2xl text-sm font-bold shadow-md transition-all ${
                progress.isCompleted
                  ? 'bg-stone-200 text-stone-700 hover:bg-stone-300'
                  : 'bg-[#2E4736] text-white hover:bg-[#203626]'
              }`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{progress.isCompleted ? 'Als ungelesen markieren' : 'Kapitel als gelesen abschließen'}</span>
            </button>

            {/* Chapter Prev / Next links */}
            <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-end">
              {prevChapter && (
                <button
                  type="button"
                  onClick={() => setSelectedChapterId(prevChapter.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-medium text-stone-700 hover:bg-stone-100 transition-colors"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Kapitel {prevChapter.number}</span>
                </button>
              )}
              {nextChapter && (
                <button
                  type="button"
                  onClick={() => setSelectedChapterId(nextChapter.id)}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-semibold text-[#2E4736] bg-[#EAF0EB] hover:bg-[#D7E4D9] transition-colors"
                >
                  <span>Kapitel {nextChapter.number}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </footer>
      </main>

      {/* CHAPTER NAVIGATION SLIDE-OVER DRAWER */}
      {isChapterDrawerOpen && (
        <div
          className="fixed inset-0 z-50 flex animate-fade-in"
          role="dialog"
          aria-modal="true"
          aria-label="Inhaltsverzeichnis"
        >
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-stone-900/50 backdrop-blur-xs"
            onClick={() => setIsChapterDrawerOpen(false)}
          />

          {/* Slide-over Panel */}
          <aside className="relative z-10 w-full max-w-sm bg-[#FAF7F2] border-r border-[#DDD6C8] shadow-2xl flex flex-col h-full">
            {/* Drawer Header */}
            <div className="px-5 py-4 border-b border-[#DDD6C8] bg-white/70 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-[#2E4736] text-white">
                  <BookOpen className="w-4 h-4" />
                </span>
                <div>
                  <h2 className="font-serif text-base font-bold text-[#1C261F]">
                    Inhaltsverzeichnis
                  </h2>
                  <p className="text-[11px] text-stone-500">
                    {Object.values(readingProgressRecord).filter((p) => p.isCompleted).length} von{' '}
                    {BOOK_CHAPTERS.length} Abschnitten gelesen
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsChapterDrawerOpen(false)}
                aria-label="Inhaltsverzeichnis schließen"
                className="p-2 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Grouped Chapter List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-6">
              {CHAPTER_GROUPS.map((group) => (
                <div key={group.id} className="space-y-2">
                  <h3 className="px-2 text-[11px] font-bold uppercase tracking-widest text-[#2E4736]/80">
                    {group.label}
                  </h3>
                  <div className="space-y-1">
                    {group.chapters.map((ch) => {
                      const isActive = ch.id === chapter.id;
                      const isRead = !!readingProgressRecord[ch.id]?.isCompleted;
                      return (
                        <button
                          key={ch.id}
                          type="button"
                          onClick={() => handleSelectChapter(ch.id)}
                          className={`w-full px-3 py-2.5 rounded-2xl text-left transition-all flex items-center gap-3 cursor-pointer ${
                            isActive
                              ? 'bg-[#2E4736] text-white shadow-sm'
                              : 'bg-white/70 hover:bg-white text-[#1C261F] border border-[#DDD6C8]/50'
                          }`}
                        >
                          <span
                            className={`px-2 py-0.5 rounded-lg text-[10px] font-bold shrink-0 ${
                              isActive
                                ? 'bg-white/20 text-white'
                                : 'bg-[#EAF0EB] text-[#2E4736]'
                            }`}
                          >
                            {getShortChapterTag(ch)}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold truncate">{ch.title}</p>
                            <div
                              className={`flex items-center gap-2 text-[10px] mt-0.5 ${
                                isActive ? 'text-white/75' : 'text-stone-500'
                              }`}
                            >
                              <span className="inline-flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                ~{ch.readingTimeMinutes} Min.
                              </span>
                            </div>
                          </div>
                          {isRead && (
                            <CheckCircle2
                              className={`w-4 h-4 shrink-0 ${
                                isActive ? 'text-emerald-300' : 'text-emerald-600'
                              }`}
                              aria-label="Gelesen"
                            />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </aside>
        </div>
      )}

      {/* UNIFIED AUDIO & TTS SETTINGS MODAL */}
      {isAudioSettingsOpen && (
        <RootedSheet
          ariaLabel="Audio and voice settings"
          onClose={() => setIsAudioSettingsOpen(false)}
        >
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-lg bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl p-6 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-[#DDD6C8]/60 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-[#2E4736] text-white">
                  <Volume2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1C261F]">
                    Hörbuch & Vorlese-Stimme
                  </h3>
                  <p className="text-xs text-stone-500">
                    Wähle die Vorlese-Stimme, wenn du eine eigene möchtest. Die fertigen Kapitel liegen als Audiodateien im Supabase-Speicher (EU, Frankfurt) und werden zum Hören geladen. Das sind die Kapitel, nicht deine Einträge.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAudioSettingsOpen(false)}
                aria-label="Schließen"
                className="p-1.5 rounded-xl text-stone-500 hover:text-stone-900 hover:bg-stone-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Provider Selection */}
            <div className="space-y-2">
              <span className="block text-xs font-semibold text-stone-700">
                Audio-Engine auswählen
              </span>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setTtsProvider('openai')}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    ttsProvider === 'openai'
                      ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                      : 'bg-white border-[#DDD6C8] text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">OpenAI TTS</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-semibold ${
                          ttsProvider === 'openai'
                            ? 'bg-emerald-400/20 text-emerald-200'
                            : 'bg-[#EAF0EB] text-[#2E4736]'
                        }`}
                      >
                        Empfohlen – sehr natürliche Stimme
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        ttsProvider === 'openai' ? 'text-white/80' : 'text-stone-500'
                      }`}
                    >
                      Flüssiges Deutsch, automatisches Kapitel-Chunking (tts-1 / tts-1-hd)
                    </p>
                  </div>
                  {ttsProvider === 'openai' && <Check className="w-4 h-4 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => setTtsProvider('elevenlabs')}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    ttsProvider === 'elevenlabs'
                      ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                      : 'bg-white border-[#DDD6C8] text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  <div>
                    <span className="text-xs font-bold block">ElevenLabs</span>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        ttsProvider === 'elevenlabs' ? 'text-white/80' : 'text-stone-500'
                      }`}
                    >
                      Voice Cloning & Custom Voices mit eigenem ElevenLabs Key
                    </p>
                  </div>
                  {ttsProvider === 'elevenlabs' && <Check className="w-4 h-4 shrink-0" />}
                </button>

                <button
                  type="button"
                  onClick={() => setTtsProvider('webspeech')}
                  className={`p-3 rounded-2xl border text-left transition-all flex items-center justify-between cursor-pointer ${
                    ttsProvider === 'webspeech'
                      ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                      : 'bg-white border-[#DDD6C8] text-stone-800 hover:bg-stone-50'
                  }`}
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold">Browser WebSpeech</span>
                      <span
                        className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                          ttsProvider === 'webspeech'
                            ? 'bg-white/20 text-white'
                            : 'bg-stone-100 text-stone-600'
                        }`}
                      >
                        Fallback
                      </span>
                    </div>
                    <p
                      className={`text-[11px] mt-0.5 ${
                        ttsProvider === 'webspeech' ? 'text-white/80' : 'text-stone-500'
                      }`}
                    >
                      Kostenlose Systemstimme deines Browsers (ohne API-Key)
                    </p>
                  </div>
                  {ttsProvider === 'webspeech' && <Check className="w-4 h-4 shrink-0" />}
                </button>
              </div>
            </div>

            {/* OpenAI TTS Configuration */}
            {ttsProvider === 'openai' && (
              <div className="space-y-4 text-xs text-stone-700 pt-2 border-t border-[#DDD6C8]/60">
                <div>
                  <label htmlFor="openai-api-key-input" className="block font-semibold mb-1">
                    OpenAI API Key
                  </label>
                  <div className="relative">
                    <KeyRound className="w-3.5 h-3.5 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="openai-api-key-input"
                      aria-label="OpenAI API Key"
                      type="password"
                      value={openAIKey}
                      onChange={(e) => setOpenAIKey(e.target.value)}
                      placeholder="sk-..."
                      className="w-full pl-8 pr-3 py-2.5 rounded-xl bg-white border border-[#DDD6C8] font-mono text-xs focus:outline-hidden focus:border-[#2E4736]"
                    />
                  </div>
                  <p className="text-[10px] text-stone-500 mt-1">
                    Dieser Schlüssel bleibt in diesem Browser und gehört nicht zum synchronisierten Stand. Zum Vorlesen wird er an OpenAI gesendet.
                  </p>
                </div>

                <div>
                  <span className="block font-semibold mb-1.5">Modell</span>
                  <div className="grid grid-cols-2 gap-2">
                    {OPENAI_MODELS.map((m) => (
                      <button
                        key={m.id}
                        type="button"
                        onClick={() => setOpenAIModel(m.id)}
                        className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                          openAIModel === m.id
                            ? 'bg-[#2E4736] text-white border-[#2E4736]'
                            : 'bg-white border-[#DDD6C8] hover:bg-stone-50'
                        }`}
                      >
                        <span className="font-semibold block">{m.label}</span>
                        <span
                          className={`text-[10px] ${
                            openAIModel === m.id ? 'text-white/80' : 'text-stone-500'
                          }`}
                        >
                          {m.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <span className="block font-semibold mb-1.5">Stimme auswählen</span>
                  <div className="grid grid-cols-2 gap-1.5">
                    {OPENAI_VOICES.map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        onClick={() => setOpenAIVoice(v.id)}
                        className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                          openAIVoice === v.id
                            ? 'bg-[#2E4736] text-white border-[#2E4736]'
                            : 'bg-white border-[#DDD6C8]/80 hover:bg-stone-50'
                        }`}
                      >
                        <span className="font-semibold block text-xs">{v.name}</span>
                        <span
                          className={`text-[10px] line-clamp-1 ${
                            openAIVoice === v.id ? 'text-white/80' : 'text-stone-500'
                          }`}
                        >
                          {v.description}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* ElevenLabs Configuration */}
            {ttsProvider === 'elevenlabs' && (
              <div className="space-y-4 text-xs text-stone-700 pt-2 border-t border-[#DDD6C8]/60">
                <div>
                  <label htmlFor="elevenlabs-api-key-input" className="block font-semibold mb-1">
                    ElevenLabs API Key
                  </label>
                  <input
                    id="elevenlabs-api-key-input"
                    aria-label="ElevenLabs API Key"
                    type="password"
                    value={elevenLabsKey}
                    onChange={(e) => setElevenLabsKey(e.target.value)}
                    placeholder="xi-..."
                    className="w-full p-2.5 rounded-xl bg-white border border-[#DDD6C8] font-mono text-xs focus:outline-hidden focus:border-[#2E4736]"
                  />
                  <p className="text-[10px] text-stone-500 mt-1">
                    Dieser Schlüssel bleibt in diesem Browser und gehört nicht zum synchronisierten Stand. Zum Vorlesen wird er an ElevenLabs gesendet.
                  </p>
                </div>

                <div>
                  <label htmlFor="elevenlabs-voice-id-input" className="block font-semibold mb-1">
                    Voice ID (oder Voice-Clone ID)
                  </label>
                  <input
                    id="elevenlabs-voice-id-input"
                    aria-label="ElevenLabs Voice ID"
                    type="text"
                    value={elevenLabsVoiceId}
                    onChange={(e) => setElevenLabsVoiceId(e.target.value)}
                    placeholder="pNInz6obpgDQGcFmaJgB"
                    className="w-full p-2.5 rounded-xl bg-white border border-[#DDD6C8] font-mono text-xs focus:outline-hidden focus:border-[#2E4736]"
                  />
                </div>

                {availableVoices.length > 0 && (
                  <div>
                    <span className="block font-semibold mb-1">
                      Verfügbare Stimmen auswählen
                    </span>
                    <div className="max-h-32 overflow-y-auto space-y-1">
                      {availableVoices.map((v) => (
                        <button
                          key={v.voice_id}
                          type="button"
                          onClick={() => setElevenLabsVoiceId(v.voice_id)}
                          className={`w-full p-2 rounded-lg text-left text-xs flex items-center justify-between cursor-pointer ${
                            elevenLabsVoiceId === v.voice_id
                              ? 'bg-[#2E4736] text-white font-medium'
                              : 'bg-white border border-[#DDD6C8]/60 hover:bg-stone-50'
                          }`}
                        >
                          <span className="truncate">{v.name}</span>
                          <span className="text-[10px] opacity-70 ml-2">{v.category || 'voice'}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* WebSpeech Info */}
            {ttsProvider === 'webspeech' && (
              <div className="p-3.5 rounded-2xl bg-white/80 border border-[#DDD6C8] text-xs text-stone-600 leading-relaxed">
                Die Browser-Sprachausgabe nutzt die lokal auf deinem Gerät installierte deutsche Stimme (<code className="font-mono">de-DE</code>). Für deutlich natürlichere Studio-Qualität empfehlen wir oben <strong>OpenAI TTS</strong>.
              </div>
            )}

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DDD6C8]/60">
              <button
                type="button"
                onClick={() => setIsAudioSettingsOpen(false)}
                className="px-4 py-2 rounded-xl text-stone-600 hover:text-stone-900 text-xs font-semibold cursor-pointer"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoredTtsProvider(ttsProvider);
                  setStoredOpenAIKey(openAIKey);
                  setStoredOpenAIVoice(openAIVoice);
                  setStoredOpenAIModel(openAIModel);
                  setStoredElevenLabsKey(elevenLabsKey);
                  setStoredElevenLabsVoiceId(elevenLabsVoiceId);
                  setIsAudioSettingsOpen(false);
                  showToast('Audio-Einstellungen gespeichert');
                }}
                className="px-4 py-2 bg-[#2E4736] text-white rounded-xl text-xs font-semibold hover:bg-[#203626] cursor-pointer"
              >
                Speichern
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}

      {/* INTEGRATED CLOUD TTS PLAYER (OpenAI TTS / ElevenLabs) */}
      {localAudioChapter && (
        <AudiobookPlayer
          chapter={localAudioChapter}
          isPlaying={localIsPlaying}
          currentTime={localCurrentTime}
          duration={localDuration}
          playbackRate={localPlaybackRate}
          isExpanded={localIsExpanded}
          isGenerating={localIsGenerating}
          onPlayPause={handleLocalPlayPause}
          onSeek={handleLocalSeek}
          onSkip={handleLocalSkip}
          onChangePlaybackRate={handleLocalPlaybackRate}
          onToggleExpand={() => setLocalIsExpanded((prev) => !prev)}
          onClose={handleLocalClose}
          onSelectSection={(startTime) => handleLocalSeek(startTime)}
          onNextChapter={() => {
            const next = getNextChapter(localAudioChapter.id);
            if (next) {
              setSelectedChapterId(next.id);
              void startCloudAudiobook(next);
            }
          }}
          onPrevChapter={() => {
            const prev = getPrevChapter(localAudioChapter.id);
            if (prev) {
              setSelectedChapterId(prev.id);
              void startCloudAudiobook(prev);
            }
          }}
          hasNextChapter={!!getNextChapter(localAudioChapter.id)}
          hasPrevChapter={!!getPrevChapter(localAudioChapter.id)}
          audioSourceLabel={localSourceLabel}
          ttsProvider={ttsProvider}
          onChangeTtsProvider={(nextProvider) => {
            setTtsProvider(nextProvider);
            setStoredTtsProvider(nextProvider);
            void startCloudAudiobook(localAudioChapter, nextProvider);
          }}
          onOpenAudioSettings={isFeatureEnabled('enableDeveloperSettings') ? () => setIsAudioSettingsOpen(true) : undefined}
          chunkProgress={localChunkProgress}
        />
      )}
    </div>
  );
};
