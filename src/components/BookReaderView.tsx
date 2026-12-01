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
} from 'lucide-react';
import {
  BookChapter,
  ReadingProgress,
  ReaderSettings,
  ReadingMode,
  ReaderFontSize,
} from '../types/book';
import { Habit } from '../types';
import { BOOK_CHAPTERS, getChapterById, getNextChapter, getPrevChapter } from '../data/bookChapters';
import {
  getStoredElevenLabsKey,
  setStoredElevenLabsKey,
  getStoredElevenLabsVoiceId,
  setStoredElevenLabsVoiceId,
  fetchVoices,
  ElevenLabsVoice,
} from '../services/elevenlabs';

interface BookReaderViewProps {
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
  onOpenTour?: () => void;
}

const DEFAULT_SETTINGS: ReaderSettings = {
  fontSize: 'medium',
  fontFamily: 'serif',
  mode: 'natural',
  autoScrollAudio: true,
};

export const BookReaderView: React.FC<BookReaderViewProps> = ({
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
  onOpenTour,
}) => {
  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId);
  const [settings, setSettings] = useState<ReaderSettings>(() => {
    try {
      const stored = localStorage.getItem('rooted_reader_settings');
      return stored ? JSON.parse(stored) : DEFAULT_SETTINGS;
    } catch {
      return DEFAULT_SETTINGS;
    }
  });
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isElevenLabsModalOpen, setIsElevenLabsModalOpen] = useState(false);
  const [elevenLabsKey, setElevenLabsKey] = useState(getStoredElevenLabsKey());
  const [elevenLabsVoiceId, setElevenLabsVoiceId] = useState(getStoredElevenLabsVoiceId());
  const [availableVoices, setAvailableVoices] = useState<ElevenLabsVoice[]>([]);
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
        ? '⚡ Essenz-Modus: Kern-Erkenntnis, Reflexion & Schritt'
        : '📖 Vollständiges Buchkapitel aktiviert'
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
    if (isElevenLabsModalOpen) {
      fetchVoices(elevenLabsKey).then(setAvailableVoices);
    }
  }, [isElevenLabsModalOpen, elevenLabsKey]);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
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
        ? `🎉 Kapitel ${chapter.number} als gelesen markiert! +50 XP`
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
        ? '⚔️ Quest erfolgreich gemeistert! Dein Baum wächst.'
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
      showToast('🌱 Routine wurde zu deinen täglichen Gewohnheiten hinzugefügt!');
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
    showToast('📖 Kapitel als Text heruntergeladen');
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

  // Active playing section
  const isThisChapterPlaying = currentPlayingChapterId === chapter.id && isAudioPlaying;
  const currentSection = chapter.audioSections?.find(
    (sec) => audioCurrentTime >= sec.startTime && audioCurrentTime < sec.endTime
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
      <header className="sticky top-0 z-30 backdrop-blur-md bg-opacity-90 border-b border-[#DDD6C8]/60 transition-colors">
        <div className="max-w-4xl mx-auto px-4 py-3 flex items-center justify-between gap-3">
          {/* Chapter Selector */}
          <div className="flex items-center gap-2">
            <div className="p-1.5 rounded-xl bg-[#2E4736] text-white">
              <BookOpen className="w-4 h-4" />
            </div>
            <select
              aria-label="Kapitel auswählen"
              value={selectedChapterId}
              onChange={(e) => setSelectedChapterId(e.target.value)}
              className="bg-transparent text-xs sm:text-sm font-semibold text-[#1C261F] cursor-pointer focus:outline-hidden py-1 pr-6"
            >
              {BOOK_CHAPTERS.map((ch) => (
                <option key={ch.id} value={ch.id} className="text-stone-900 bg-white">
                  K{ch.number}: {ch.title.split('–')[0]}
                </option>
              ))}
            </select>
          </div>

          {/* Action Buttons */}
          <div className="flex items-center gap-1.5 sm:gap-2">
            {/* Audio Listen Button */}
            <button
              type="button"
              onClick={() => onStartAudiobook && onStartAudiobook(chapter)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                isThisChapterPlaying
                  ? 'bg-[#2E4736] text-white shadow-xs'
                  : 'bg-[#EAF0EB] text-[#2E4736] hover:bg-[#D7E4D9]'
              }`}
            >
              <Headphones className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">
                {isThisChapterPlaying ? 'Läuft...' : 'Anhören'}
              </span>
            </button>

            {/* Typography & Mode Controls */}
            <button
              type="button"
              onClick={() => setIsSettingsOpen(!isSettingsOpen)}
              aria-label="Leseansicht anpassen"
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-black/5 transition-colors"
            >
              <Type className="w-4 h-4" />
            </button>

            {/* Voice / ElevenLabs Configuration */}
            <button
              type="button"
              onClick={() => setIsElevenLabsModalOpen(true)}
              aria-label="ElevenLabs Einstellungen"
              className="p-2 rounded-xl text-stone-600 hover:text-stone-900 hover:bg-black/5 transition-colors"
              title="ElevenLabs Voice Cloning & TTS"
            >
              <Settings2 className="w-4 h-4" />
            </button>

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
                aria-label="Buch & Audio Tour öffnen"
                className="p-2 rounded-xl text-[#2E4736] hover:text-[#1C261F] hover:bg-[#EAF0EB] transition-colors cursor-pointer"
                title="Buch & Audio Tour"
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
                Kapitel {chapter.number} von {BOOK_CHAPTERS.length}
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
            {chapter.title}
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
                className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/70 border border-[#DDD6C8] text-xs font-medium text-stone-700 hover:bg-stone-50 transition-colors"
              >
                <Compass className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>Verknüpft: {chapter.linkedSkillId.replace('skill-', '').toUpperCase()}</span>
              </button>
            )}
            {chapter.linkedValueId && (
              <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/70 border border-[#DDD6C8] text-xs font-medium text-stone-700">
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
              <nav aria-label="Audio Abschnitte" className="mb-8 p-3 rounded-2xl bg-white/60 border border-[#DDD6C8]/60 flex items-center gap-2 overflow-x-auto text-xs">
                <span className="text-[11px] font-bold text-stone-500 uppercase tracking-wider shrink-0 mr-1">
                  Sprungmarken:
                </span>
                {chapter.audioSections.map((sec) => (
                  <button
                    key={sec.id}
                    type="button"
                    onClick={() => {
                      if (onStartAudiobook && !isThisChapterPlaying) {
                        onStartAudiobook(chapter);
                      }
                      if (onSeekAudio) {
                        onSeekAudio(sec.startTime);
                      }
                    }}
                    className="px-2.5 py-1 rounded-lg bg-stone-100 hover:bg-[#EAF0EB] text-stone-700 hover:text-[#2E4736] transition-colors whitespace-nowrap text-xs font-medium"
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
          {chapter.contentMarkdown.split('\n\n').map((paragraph, index) => {
            const trimmed = paragraph.trim();

            // Headings
            if (trimmed.startsWith('## ')) {
              return (
                <h2
                  key={index}
                  className={`font-serif text-2xl sm:text-3xl font-bold pt-6 pb-2 border-b border-[#DDD6C8]/40 ${modeTheme.heading}`}
                >
                  {trimmed.replace('## ', '')}
                </h2>
              );
            }

            if (trimmed.startsWith('### ')) {
              return (
                <h3
                  key={index}
                  className={`font-serif text-xl sm:text-2xl font-bold pt-4 pb-1 ${modeTheme.heading}`}
                >
                  {trimmed.replace('### ', '')}
                </h3>
              );
            }

            // Blockquotes
            if (trimmed.startsWith('> ')) {
              return (
                <blockquote
                  key={index}
                  className={`my-6 p-5 border-l-4 rounded-r-2xl italic font-serif text-base sm:text-lg shadow-xs ${modeTheme.quote}`}
                >
                  {trimmed.replace(/^>\s*"?/, '').replace(/"?\s*$/, '')}
                </blockquote>
              );
            }

            // Horizontal Rules
            if (trimmed === '---') {
              return <hr key={index} className="my-8 border-[#DDD6C8]/60" />;
            }

            // Lists
            if (trimmed.startsWith('- ') || trimmed.startsWith('1. ')) {
              const items = trimmed.split('\n');
              return (
                <ul key={index} className="space-y-2 pl-4 list-disc">
                  {items.map((it, i) => (
                    <li key={i} className="leading-relaxed">
                      {it.replace(/^[-*]\s+/, '').replace(/^\d+\.\s+/, '')}
                    </li>
                  ))}
                </ul>
              );
            }

            // Tables
            if (trimmed.includes('|')) {
              const rows = trimmed.split('\n').filter((r) => !r.includes(':---'));
              return (
                <div key={index} className="my-6 overflow-x-auto">
                  <table className="w-full text-left text-sm border-collapse border border-[#DDD6C8]">
                    <tbody>
                      {rows.map((row, rIdx) => {
                        const cols = row.split('|').filter((c) => c.trim().length > 0);
                        return (
                          <tr key={rIdx} className={rIdx === 0 ? 'bg-stone-200/60 font-bold' : 'border-t border-[#DDD6C8]'}>
                            {cols.map((col, cIdx) => (
                              <td key={cIdx} className="p-3 border-r border-[#DDD6C8]">
                                {col.trim()}
                              </td>
                            ))}
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              );
            }

            // Standard Paragraph
            return (
              <p key={index} className="leading-relaxed sm:leading-loose">
                {trimmed}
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
                💭 {chapter.questAction.reflectionPrompt}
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

      {/* ELEVENLABS SETTINGS MODAL */}
      {isElevenLabsModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-xs animate-fade-in">
          <div className="w-full max-w-md bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-[#DDD6C8]/60 pb-3">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-[#2E4736] text-white">
                  <Volume2 className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-serif text-lg font-bold text-[#1C261F]">
                    ElevenLabs Audio Pipeline
                  </h3>
                  <p className="text-xs text-stone-500">
                    Voice Cloning & Text-to-Speech Integration
                  </p>
                </div>
              </div>
            </div>

            <div className="space-y-4 text-xs text-stone-700">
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
                  Dein Schlüssel bleibt ausschließlich lokal in deinem Browser gesichert.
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
                        className={`w-full p-2 rounded-lg text-left text-xs flex items-center justify-between ${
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

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#DDD6C8]/60">
              <button
                type="button"
                onClick={() => setIsElevenLabsModalOpen(false)}
                className="px-4 py-2 rounded-xl text-stone-600 hover:text-stone-900 text-xs font-semibold"
              >
                Abbrechen
              </button>
              <button
                type="button"
                onClick={() => {
                  setStoredElevenLabsKey(elevenLabsKey);
                  setStoredElevenLabsVoiceId(elevenLabsVoiceId);
                  setIsElevenLabsModalOpen(false);
                  showToast('ElevenLabs Einstellungen gespeichert');
                }}
                className="px-4 py-2 bg-[#2E4736] text-white rounded-xl text-xs font-semibold hover:bg-[#203626]"
              >
                Speichern
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
