import React, { useEffect, useRef, useState } from 'react';
import { Battery, BatteryMedium, BatteryCharging, ChevronDown, ChevronUp, Sparkles } from 'lucide-react';
import type { DailyCheckIn, EnergyLevel, Language, ResetSettings, SupabaseSettings } from '../types';
import { getT } from '../utils/i18n';
import { isWorkoutRequired, updateMorningCheckIn } from '../utils/morningCheckIn';
import { useRootedVideos, videosForSlot } from '../utils/rootedVideos';
import { isPlayable, VideoContent } from './RootedVideoSections';

interface DailyCheckInCardProps {
  date: string;
  checkIn?: DailyCheckIn;
  language: Language;
  resetSettings?: ResetSettings;
  supabaseSettings?: SupabaseSettings;
  routineCompleted?: boolean;
  onToggleRoutine?: () => void;
  onSaveCheckIn: (checkIn: DailyCheckIn) => void;
}

const pagesKey = (date: string) => `rooted-morning-pages:${date}`;

export const DailyCheckInCard: React.FC<DailyCheckInCardProps> = ({
  date, checkIn, language, resetSettings, supabaseSettings, routineCompleted, onToggleRoutine, onSaveCheckIn,
}) => {
  const t = getT(language);
  const isEn = language === 'en';
  const isLv = language === 'lv';
  const videos = useRootedVideos(supabaseSettings);
  const [videoSlot, setVideoSlot] = useState<'morning-meditation' | 'morning-movement' | null>(null);
  const [energy, setEnergy] = useState<EnergyLevel | undefined>(checkIn?.energyLevel);
  const [feeling, setFeeling] = useState(checkIn?.feeling || '');
  const [presentAndNeeded, setPresentAndNeeded] = useState(checkIn?.presentAndNeeded || '');
  const [isDeepeningOpen, setIsDeepeningOpen] = useState(Boolean(checkIn?.feeling || checkIn?.gratitude || checkIn?.presentAndNeeded));
  const [pages, setPages] = useState('');
  const [storageError, setStorageError] = useState(false);
  const latestCheckIn = useRef(checkIn);
  const backRef = useRef<HTMLButtonElement>(null);
  const workoutRef = useRef<HTMLButtonElement>(null);
  const meditationRef = useRef<HTMLButtonElement>(null);
  const previousVideoSlot = useRef<typeof videoSlot>(null);
  latestCheckIn.current = checkIn;

  useEffect(() => {
    setEnergy(checkIn?.energyLevel);
    setFeeling(checkIn?.feeling || '');
    setPresentAndNeeded(checkIn?.presentAndNeeded || '');
    if (checkIn?.feeling || checkIn?.gratitude || checkIn?.presentAndNeeded) setIsDeepeningOpen(true);
  }, [date, checkIn]);

  useEffect(() => {
    try {
      setPages(localStorage.getItem(pagesKey(date)) || '');
      setStorageError(false);
    } catch {
      setPages('');
      setStorageError(true);
    }
    setVideoSlot(null);
  }, [date]);

  useEffect(() => {
    if (videoSlot) {
      previousVideoSlot.current = videoSlot;
      backRef.current?.focus();
    } else if (previousVideoSlot.current) {
      (previousVideoSlot.current === 'morning-meditation' ? meditationRef : workoutRef).current?.focus();
      previousVideoSlot.current = null;
    }
  }, [videoSlot]);

  const save = (changes: Partial<DailyCheckIn>) => {
    const updated = updateMorningCheckIn(date, latestCheckIn.current, changes);
    latestCheckIn.current = updated;
    onSaveCheckIn(updated);
  };
  const savePages = (value: string) => {
    setPages(value);
    try {
      localStorage.setItem(pagesKey(date), value);
      setStorageError(false);
    } catch {
      setStorageError(true);
    }
  };
  const required = isWorkoutRequired(date, resetSettings);
  const workoutLabel = 'Wake Up Your Body';
  const movement = videosForSlot(videos, 'morning-movement').find(isPlayable);
  const video = videoSlot && videosForSlot(videos, videoSlot).find(isPlayable);
  const duration = video?.duration_seconds;
  const videoTitle = videoSlot === 'morning-meditation'
    ? (isEn ? 'Meditation' : isLv ? 'Meditācija' : 'Meditation')
    : workoutLabel;

  if (videoSlot) {
    return (
      <div className="space-y-4">
        <button ref={backRef} type="button" onClick={() => setVideoSlot(null)} className="text-sm text-[var(--accent)]">
          ← {isEn ? 'Back' : isLv ? 'Atpakaļ' : 'Zurück'}
        </button>
        <h3 className="font-semibold">{videoTitle}</h3>
        {video ? (
          <>
            {typeof duration === 'number' && Number.isFinite(duration) && duration > 0 && (
              <p className="text-sm text-[var(--text-muted)]">{Math.floor(duration / 60)}:{String(Math.floor(duration % 60)).padStart(2, '0')}</p>
            )}
            <VideoContent video={video} />
          </>
        ) : <p className="text-sm text-[var(--text-muted)]">{isEn ? 'Video coming soon' : isLv ? 'Video būs pieejams' : 'Video folgt'}</p>}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div>
        <label className="block text-xs font-semibold uppercase tracking-wider text-[#556358] mb-2">{t.energyTitle}</label>
        <div className="grid grid-cols-3 gap-2.5">
          {([
            ['low', Battery, t.energyLow, t.energyLowSub],
            ['medium', BatteryMedium, t.energyMed, t.energyMedSub],
            ['high', BatteryCharging, t.energyHigh, t.energyHighSub],
          ] as const).map(([level, Icon, label, sub]) => (
            <button key={level} type="button" onClick={() => {
              const next = energy === level ? undefined : level;
              setEnergy(next);
              save({ energyLevel: next });
            }} className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all cursor-pointer ${
              energy === level
                ? 'bg-[#2E4736] text-white border-[#2E4736] shadow-sm'
                : 'bg-white hover:bg-[#FAF7F2] border-[#DDD6C8] text-[#1C261F]'
            }`}>
              <Icon className="w-4 h-4 mb-1" />
              <span className="text-xs font-bold">{label}</span>
              <span className="text-[10px] opacity-80">{sub}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 text-sm">
        <button ref={meditationRef} type="button" onClick={() => setVideoSlot('morning-meditation')} className="text-[var(--accent)]">
          {isEn ? 'Meditation · optional' : isLv ? 'Meditācija · neobligāti' : 'Meditation · freiwillig'} →
        </button>
        <div className="space-y-2">
          <label htmlFor="morning-pages" className="font-semibold">Morning Pages</label>
          <textarea id="morning-pages" rows={4} value={pages} onChange={(event) => savePages(event.target.value)} className="rooted-input w-full text-sm p-3" />
          <p className="text-xs text-[var(--text-muted)]">{isEn ? 'Saved on this device only, not in backups.' : isLv ? 'Saglabāts tikai šajā ierīcē, nevis dublējumos.' : 'Nur auf diesem Gerät gespeichert, nicht im Backup.'}</p>
          {storageError && <p role="alert" className="text-[var(--text-muted)]">{isEn ? 'Could not save your writing on this device.' : isLv ? 'Neizdevās saglabāt tekstu šajā ierīcē.' : 'Der Text konnte auf diesem Gerät nicht gespeichert werden.'}</p>}
          <label className="flex items-center gap-2"><input type="checkbox" checked={Boolean(checkIn?.morningPagesDone)} onChange={(event) => save({ morningPagesDone: event.target.checked })} /> {isEn ? 'Morning Pages done' : isLv ? 'Rīta lappuses pabeigtas' : 'Morning Pages erledigt'}</label>
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={routineCompleted ?? Boolean(checkIn?.morningRoutineDone)} onChange={(event) => onToggleRoutine ? onToggleRoutine() : save({ morningRoutineDone: event.target.checked })} />
          {isEn ? 'Morning routine' : isLv ? 'Rīta rutīna' : 'Morgenroutine'}
        </label>
        <div className="space-y-2">
          <button ref={workoutRef} type="button" onClick={() => setVideoSlot('morning-movement')} className="text-[var(--accent)]">{workoutLabel} →</button>
          {!movement && <p className="text-[var(--text-muted)]">{isEn ? 'Video coming soon' : isLv ? 'Video būs pieejams' : 'Video folgt'}</p>}
          <label className="flex items-center gap-2">
            <input type="checkbox" checked={Boolean(checkIn?.workoutDone)} onChange={(event) => save({ workoutDone: event.target.checked })} />
            {required ? (isEn ? 'Required today' : isLv ? 'Šodien obligāti' : 'Heute Pflicht') : (isEn ? 'Optional today' : isLv ? 'Šodien neobligāti' : 'Heute freiwillig')}
          </label>
        </div>
      </div>

      <div className="pt-2 border-t border-[#DDD6C8]/60">
        <button type="button" onClick={() => setIsDeepeningOpen((prev) => !prev)} className="w-full flex items-center justify-between py-2 text-xs font-semibold text-[#556358] hover:text-[#1C261F] transition-colors cursor-pointer group">
          <span className="flex items-center gap-2"><Sparkles className="w-3.5 h-3.5 text-[#8E644D]" />{t.checkInDeepeningToggle}</span>
          {isDeepeningOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
        {isDeepeningOpen && (
          <div className="mt-2.5 space-y-3.5 animate-fade-in">
            <label htmlFor="morning-feeling" className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">{t.feelingTitle}</label>
            <input id="morning-feeling" type="text" value={feeling} onChange={(event) => setFeeling(event.target.value)} onBlur={() => save({ feeling })} placeholder={t.feelingPlaceholder} className="rooted-input w-full text-sm px-3.5 py-2 transition-colors" />
            <label htmlFor="morning-present" className="block text-xs font-semibold uppercase tracking-wider text-[#556358]">{t.presentTitle}</label>
            <textarea id="morning-present" rows={2} value={presentAndNeeded} onChange={(event) => setPresentAndNeeded(event.target.value)} onBlur={() => save({ presentAndNeeded })} placeholder={t.presentPlaceholder} className="rooted-input w-full text-sm px-3.5 py-2.5 transition-colors" />
          </div>
        )}
      </div>
    </div>
  );
};
