import React from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  RotateCw,
  ChevronUp,
  ChevronDown,
  X,
  BookOpen,
  Sparkles,
  SkipBack,
  SkipForward,
  Headphones,
  Settings2,
} from 'lucide-react';
import { BookChapter } from '../types/book';
import { isFeatureEnabled } from '../config/features';
import { RootedSheet } from './RootedSheet';
import {
  TtsProvider,
  getStoredTtsProvider,
  setStoredTtsProvider,
} from '../services/openaiTts';

interface AudiobookPlayerProps {
  chapter: BookChapter;
  isPlaying: boolean;
  currentTime: number;
  duration: number;
  playbackRate: number;
  isExpanded: boolean;
  isGenerating?: boolean;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  onSkip: (seconds: number) => void;
  onChangePlaybackRate: (rate: number) => void;
  onToggleExpand: () => void;
  onClose: () => void;
  onSelectSection?: (startTime: number) => void;
  onOpenReader?: () => void;
  onNextChapter?: () => void;
  onPrevChapter?: () => void;
  hasNextChapter?: boolean;
  hasPrevChapter?: boolean;
  audioSourceLabel?: string;
  ttsProvider?: TtsProvider;
  onChangeTtsProvider?: (provider: TtsProvider) => void;
  onOpenAudioSettings?: () => void;
  chunkProgress?: { current: number; total: number };
}

const PLAYBACK_RATES = [1.0, 1.25, 1.5, 2.0];

const TTS_PROVIDER_OPTIONS: { id: TtsProvider; label: string; badge?: string }[] = [
  { id: 'openai', label: 'OpenAI TTS', badge: 'Empfohlen' },
  { id: 'elevenlabs', label: 'ElevenLabs' },
  { id: 'webspeech', label: 'WebSpeech', badge: 'Fallback' },
];

export const formatDuration = (seconds: number): string => {
  if (isNaN(seconds) || seconds < 0) return '0:00';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
};

const getChapterBadgeLabel = (chapter: BookChapter): string => {
  if (chapter.id === 'prolog') return 'Prolog';
  if (chapter.id === 'epilog') return 'Epilog';
  if (chapter.id === 'meine-geschichte') return 'Biografie';
  if (chapter.id === 'anhang-30-tage') return 'Anhang';
  return `Kapitel ${chapter.number} von 23`;
};

export const AudiobookPlayer: React.FC<AudiobookPlayerProps> = ({
  chapter,
  isPlaying,
  currentTime,
  duration,
  playbackRate,
  isExpanded,
  isGenerating = false,
  onPlayPause,
  onSeek,
  onSkip,
  onChangePlaybackRate,
  onToggleExpand,
  onClose,
  onSelectSection,
  onOpenReader,
  onNextChapter,
  onPrevChapter,
  hasNextChapter = false,
  hasPrevChapter = false,
  audioSourceLabel,
  ttsProvider,
  onChangeTtsProvider,
  onOpenAudioSettings,
  chunkProgress,
}) => {
  const [localProvider, setLocalProvider] = React.useState<TtsProvider>(getStoredTtsProvider);
  const activeProvider = ttsProvider ?? localProvider;

  const handleSelectProvider = (provider: TtsProvider) => {
    setLocalProvider(provider);
    setStoredTtsProvider(provider);
    if (onChangeTtsProvider) {
      onChangeTtsProvider(provider);
    }
  };

  const effectiveDuration = duration > 0 ? duration : chapter.audioDurationSeconds;
  const progressPercent = effectiveDuration > 0 ? Math.min(100, (currentTime / effectiveDuration) * 100) : 0;
  const timeRemaining = Math.max(0, effectiveDuration - currentTime);

  // Active audio section
  const activeSection = chapter.audioSections?.find(
    (sec) => currentTime >= sec.startTime && currentTime < sec.endTime
  );

  return (
    <>
      {/* 1. EXPANDED FULL-SCREEN / MODAL PLAYER */}
      {isExpanded && (
        <RootedSheet ariaLabel="Audiobook player" onClose={onClose}>
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-stone-900/60 backdrop-blur-md animate-fade-in">
          <div className="relative w-full max-w-lg bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            {/* Modal Header */}
            <div className="px-6 py-4 border-b border-[#DDD6C8] flex items-center justify-between bg-white/60">
              <div className="flex items-center gap-2">
                <span className="p-1.5 rounded-lg bg-[#EAF0EB] text-[#2E4736]">
                  <Headphones className="w-4 h-4" />
                </span>
                <span className="text-xs font-semibold uppercase tracking-wider text-[#2E4736]">
                  Rooted Audiobook
                </span>
                {audioSourceLabel && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-600 font-medium">
                    {audioSourceLabel}
                  </span>
                )}
                {chunkProgress && chunkProgress.total > 1 && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#EAF0EB] text-[#2E4736] font-mono">
                    Teil {chunkProgress.current + 1}/{chunkProgress.total}
                  </span>
                )}
              </div>
              <div className="flex items-center gap-1">
                {onOpenAudioSettings && (
                  <button
                    type="button"
                    onClick={onOpenAudioSettings}
                    aria-label="Audio & Stimme einstellen"
                    title="Audio & Stimme einstellen"
                    className="p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                  >
                    <Settings2 className="w-4 h-4" />
                  </button>
                )}
                <button
                  type="button"
                  onClick={onToggleExpand}
                  aria-label="Minimieren"
                  className="p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                >
                  <ChevronDown className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Schließen"
                  className="p-2 rounded-xl text-stone-500 hover:text-stone-800 hover:bg-stone-100 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Content Scrollable */}
            <div className="p-6 overflow-y-auto space-y-6 flex-1">
              {/* Artwork / Chapter badge */}
              <div className="w-full aspect-[16/10] bg-gradient-to-br from-[#2E4736] via-[#203626] to-[#121E15] rounded-2xl p-6 text-white flex flex-col justify-between shadow-inner relative overflow-hidden group">
                <div className="absolute -right-8 -bottom-8 w-40 h-40 bg-white/5 rounded-full blur-2xl pointer-events-none" />
                <div className="flex items-center justify-between z-10">
                  <span className="px-2.5 py-1 rounded-full bg-white/15 text-[11px] font-medium tracking-wide">
                    {getChapterBadgeLabel(chapter)}
                  </span>
                  <span className="text-xs text-white/70">
                    ~{chapter.readingTimeMinutes} Min.
                  </span>
                </div>
                <div className="z-10 space-y-1">
                  <h3 className="font-serif text-2xl font-bold leading-tight">
                    {chapter.title}
                  </h3>
                  <p className="text-xs text-white/80 line-clamp-2">
                    {chapter.subtitle}
                  </p>
                  {chapter.audioUrl && (
                    <p className="text-[11px] text-white/70 leading-snug pt-1">
                      Diese Aufnahme liegt im Supabase-Speicher (EU, Frankfurt) und wird zum Hören geladen. Sie ist das Kapitel, nicht deine Einträge.
                    </p>
                  )}
                </div>
              </div>

              {/* Current Section Indicator */}
              {activeSection && (
                <div className="p-3 bg-[#EAF0EB]/60 border border-[#D1E0D4] rounded-xl flex items-center justify-between text-xs text-[#2E4736]">
                  <span className="font-medium truncate">{activeSection.title}</span>
                  <span className="text-[10px] text-stone-500 font-mono">
                    {formatDuration(activeSection.startTime)} - {formatDuration(activeSection.endTime)}
                  </span>
                </div>
              )}

              {/* Featured Quote */}
              {chapter.quotes && chapter.quotes.length > 0 && (
                <blockquote className="p-4 bg-white/80 border-l-3 border-[#2E4736] rounded-r-xl text-xs italic text-stone-700 space-y-1">
                  <p>„{chapter.quotes[0].text}“</p>
                  {chapter.quotes[0].author && (
                    <cite className="block text-[11px] font-sans font-semibold text-stone-500 not-italic">
                      — {chapter.quotes[0].author}
                    </cite>
                  )}
                </blockquote>
              )}

              {/* Seek Bar & Timers */}
              <div className="space-y-2">
                <div className="relative flex items-center group">
                  <input
                    type="range"
                    min="0"
                    max={effectiveDuration || 100}
                    step="0.5"
                    value={currentTime}
                    onChange={(e) => onSeek(parseFloat(e.target.value))}
                    className="w-full h-2 bg-[#DDD6C8] rounded-lg appearance-none cursor-pointer accent-[#2E4736] group-hover:h-2.5 transition-all"
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-stone-500">
                  <span>{formatDuration(currentTime)}</span>
                  <span>-{formatDuration(timeRemaining)}</span>
                </div>
              </div>

              {/* Primary Controls */}
              <div className="flex items-center justify-center gap-6 py-2">
                {/* Previous Chapter */}
                <button
                  type="button"
                  disabled={!hasPrevChapter}
                  onClick={onPrevChapter}
                  aria-label="Vorheriges Kapitel"
                  className="p-2.5 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <SkipBack className="w-5 h-5" />
                </button>

                {/* 15s Backward */}
                <button
                  type="button"
                  onClick={() => onSkip(-15)}
                  aria-label="15 Sekunden zurück"
                  className="p-3 rounded-full text-stone-700 hover:text-stone-900 hover:bg-stone-200/70 transition-colors active:scale-95 flex flex-col items-center"
                >
                  <RotateCcw className="w-6 h-6" />
                  <span className="text-[9px] font-bold mt-0.5">15</span>
                </button>

                {/* Main Play / Pause Button */}
                <button
                  type="button"
                  onClick={onPlayPause}
                  disabled={isGenerating}
                  aria-label={isPlaying ? 'Pause' : 'Abspielen'}
                  className="w-16 h-16 rounded-full bg-[#2E4736] text-white flex items-center justify-center shadow-lg hover:bg-[#203626] active:scale-95 transition-all disabled:opacity-60 cursor-pointer"
                >
                  {isGenerating ? (
                    <Sparkles className="w-7 h-7 animate-spin" />
                  ) : isPlaying ? (
                    <Pause className="w-7 h-7" />
                  ) : (
                    <Play className="w-7 h-7 ml-1" />
                  )}
                </button>

                {/* 15s Forward */}
                <button
                  type="button"
                  onClick={() => onSkip(15)}
                  aria-label="15 Sekunden vor"
                  className="p-3 rounded-full text-stone-700 hover:text-stone-900 hover:bg-stone-200/70 transition-colors active:scale-95 flex flex-col items-center"
                >
                  <RotateCw className="w-6 h-6" />
                  <span className="text-[9px] font-bold mt-0.5">15</span>
                </button>

                {/* Next Chapter */}
                <button
                  type="button"
                  disabled={!hasNextChapter}
                  onClick={onNextChapter}
                  aria-label="Nächstes Kapitel"
                  className="p-2.5 rounded-full text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 transition-colors disabled:opacity-30 disabled:hover:bg-transparent"
                >
                  <SkipForward className="w-5 h-5" />
                </button>
              </div>

              {/* Secondary Controls: Speed & Section List */}
              <div className="flex items-center justify-between pt-2 border-t border-[#DDD6C8]/60">
                {/* Playback speed buttons */}
                <div className="flex items-center gap-1 bg-white/70 p-1 rounded-xl border border-[#DDD6C8]/60">
                  {PLAYBACK_RATES.map((rate) => (
                    <button
                      key={rate}
                      type="button"
                      onClick={() => onChangePlaybackRate(rate)}
                      className={`px-2.5 py-1 text-xs font-semibold rounded-lg transition-all ${
                        playbackRate === rate
                          ? 'bg-[#2E4736] text-white shadow-xs'
                          : 'text-stone-600 hover:text-stone-900 hover:bg-stone-100'
                      }`}
                    >
                      {rate}x
                    </button>
                  ))}
                </div>

                {/* Open Reader View Button */}
                {onOpenReader && (
                  <button
                    type="button"
                    onClick={() => {
                      onToggleExpand();
                      onOpenReader();
                    }}
                    className="flex items-center gap-1.5 px-3 py-1.5 bg-[#EAF0EB] text-[#2E4736] text-xs font-semibold rounded-xl hover:bg-[#D7E4D9] transition-colors"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Im Text mitlesen</span>
                  </button>
                )}
              </div>

              {/* TTS Engine Selector (hidden when pre-rendered MP3 is active or developer settings are off) */}
              {isFeatureEnabled('enableDeveloperSettings') && !chapter.audioUrl && (
              <div className="p-3 rounded-2xl bg-white/70 border border-[#DDD6C8]/60 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    Vorlese-Engine
                  </span>
                  {onOpenAudioSettings && (
                    <button
                      type="button"
                      onClick={onOpenAudioSettings}
                      className="text-[11px] font-medium text-[#2E4736] hover:underline"
                    >
                      Stimme & API-Key
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-1.5">
                  {TTS_PROVIDER_OPTIONS.map((opt) => {
                    const isSelected = activeProvider === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => handleSelectProvider(opt.id)}
                        className={`px-2 py-1.5 rounded-xl text-[11px] font-semibold transition-all flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                          isSelected
                            ? 'bg-[#2E4736] text-white shadow-xs'
                            : 'bg-stone-100/80 text-stone-700 hover:bg-stone-200/70'
                        }`}
                      >
                        <span>{opt.label}</span>
                        {opt.badge && (
                          <span
                            className={`text-[9px] font-medium ${
                              isSelected ? 'text-emerald-200' : 'text-stone-500'
                            }`}
                          >
                            {opt.badge}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
              )}

              {/* Audio Chapter Sections Accordion/List */}
              {chapter.audioSections && chapter.audioSections.length > 0 && (
                <div className="space-y-2 pt-2">
                  <span className="text-[11px] font-semibold text-stone-500 uppercase tracking-wider">
                    Kapitelabschnitte
                  </span>
                  <div className="space-y-1.5">
                    {chapter.audioSections.map((sec) => {
                      const isSecActive = currentTime >= sec.startTime && currentTime < sec.endTime;
                      return (
                        <button
                          key={sec.id}
                          type="button"
                          onClick={() => onSelectSection && onSelectSection(sec.startTime)}
                          className={`w-full px-3 py-2 rounded-xl text-left text-xs flex items-center justify-between transition-colors ${
                            isSecActive
                              ? 'bg-[#2E4736] text-white font-medium shadow-xs'
                              : 'bg-white/60 text-stone-700 hover:bg-white hover:text-stone-900 border border-[#DDD6C8]/40'
                          }`}
                        >
                          <span className="truncate">{sec.title}</span>
                          <span className="font-mono text-[10px] opacity-80 shrink-0 ml-2">
                            {formatDuration(sec.startTime)}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
        </RootedSheet>
      )}

      {/* 2. STICKY COMPACT MINI-PLAYER (Mobile: directly above Bottom Bar; Tablet/Desktop: bottom edge) */}
      <div
        className="fixed bottom-[calc(4.1rem+env(safe-area-inset-bottom))] min-[600px]:bottom-0 left-0 right-0 z-30 border-t px-3 py-2 md:px-6 backdrop-blur-md"
        style={{
          backgroundColor: 'var(--bg-surface)',
          borderColor: 'var(--border-subtle)',
          boxShadow: 'var(--shadow-nav)',
        }}
      >
        {/* Thin progress track on top of the bar */}
        <div
          className="absolute top-0 left-0 right-0 h-1 cursor-pointer group"
          style={{ backgroundColor: 'var(--bg-muted)' }}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickPos = (e.clientX - rect.left) / rect.width;
            onSeek(clickPos * effectiveDuration);
          }}
        >
          <div
            className="h-full transition-all group-hover:h-1.5"
            style={{ width: `${progressPercent}%`, backgroundColor: 'var(--accent)' }}
          />
        </div>

        <div className="max-w-5xl mx-auto flex items-center justify-between gap-3">
          {/* Left: Chapter info */}
          <button
            type="button"
            className="flex items-center gap-2.5 min-w-0 cursor-pointer flex-1 text-left"
            onClick={onToggleExpand}
            aria-label={`Audio-Player öffnen: ${chapter.title}`}
          >
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-text)' }}
            >
              <Headphones className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-semibold truncate" style={{ color: 'var(--text-main)' }}>
                  {chapter.title}
                </span>
              </div>
              <p className="text-[11px] truncate hidden sm:block" style={{ color: 'var(--text-muted)' }}>
                {activeSection ? activeSection.title : chapter.subtitle}
              </p>
            </div>
          </button>

          {/* Center: Controls (Skip 15s, Play/Pause, Skip 15s) */}
          <div className="flex items-center gap-2 sm:gap-4 shrink-0">
            <button
              type="button"
              onClick={() => onSkip(-15)}
              aria-label="15 Sekunden zurück"
              className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onPlayPause}
              disabled={isGenerating}
              aria-label={isPlaying ? 'Pause' : 'Abspielen'}
              className="w-10 h-10 rounded-full bg-[#2E4736] text-white flex items-center justify-center shadow-md hover:bg-[#203626] active:scale-95 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isGenerating ? (
                <Sparkles className="w-4 h-4 animate-spin" />
              ) : isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>

            <button
              type="button"
              onClick={() => onSkip(15)}
              aria-label="15 Sekunden vor"
              className="p-1.5 text-stone-600 hover:text-stone-900 hover:bg-stone-200/60 rounded-lg transition-colors active:scale-95"
            >
              <RotateCw className="w-4 h-4" />
            </button>

            {/* Timers */}
            <div className="hidden md:flex items-center gap-1 text-[11px] font-mono text-stone-500 pl-2">
              <span>{formatDuration(currentTime)}</span>
              <span>/</span>
              <span>{formatDuration(effectiveDuration)}</span>
            </div>
          </div>

          {/* Right: Expand & Close Controls */}
          <div className="flex items-center gap-1 shrink-0">
            {/* Speed toggle button in compact bar */}
            <button
              type="button"
              onClick={() => {
                const currentIndex = PLAYBACK_RATES.indexOf(playbackRate);
                const nextRate = PLAYBACK_RATES[(currentIndex + 1) % PLAYBACK_RATES.length];
                onChangePlaybackRate(nextRate);
              }}
              className="px-2 py-1 text-xs font-semibold text-stone-700 hover:bg-stone-200/60 rounded-lg transition-colors hidden sm:inline-block"
            >
              {playbackRate}x
            </button>

            <button
              type="button"
              onClick={onToggleExpand}
              aria-label="Vollbild Audio-Player öffnen"
              className="p-2 text-stone-500 hover:text-stone-800 hover:bg-stone-200/60 rounded-lg transition-colors"
            >
              <ChevronUp className="w-4 h-4" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Audio-Player beenden"
              className="p-2 text-stone-400 hover:text-stone-700 hover:bg-stone-200/60 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </>
  );
};
