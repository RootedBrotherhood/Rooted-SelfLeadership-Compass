import React, { useState, useEffect } from 'react';
import {
  ResetSettings,
  Language,
  SupabaseSettings,
} from '../types';
import {
  getResetCurriculum,
  ResetDayCurriculum,
  getResetMilestone,
  isResetMilestoneDay,
} from '../data/resetProgram';
import {
  Shield,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lock,
  RotateCcw,
  Compass,
  Flame,
  AlertTriangle,
  Layers,
  FileText,
  Target,
  BookmarkCheck,
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';
import { RootedSheet } from './RootedSheet';
import { hapticTap, hapticSuccess, hapticLevelUp, hapticSelection } from '../utils/haptics';
import { getResetGameSummary, getResetStreakStatus, toggleResetMission } from '../utils/resetGame';
import { ResetChallengePicker } from './ResetChallengePicker';
import { fetchResetVideo, ResetVideo } from '../utils/resetVideos';
import { useRootedVideos } from '../utils/rootedVideos';
import { DayPracticeVideos } from './RootedVideoSections';
import { YouTubeEmbed, extractYouTubeId, isYouTubeUrl } from './YouTubeEmbed';

interface ResetDayCardProps {
  resetSettings: ResetSettings;
  language?: Language;
  onUpdateResetSettings: (updated: Partial<ResetSettings>) => void;
  onSetKeyStep?: (stepText: string) => void;
  onOpenSettings?: () => void;
  onSwitchToFreeMode?: () => void;
  onOpenKickoff?: () => void;
  onOpenGuide?: () => void;
  onOpenGuidelines?: () => void;
  onOpenTour?: () => void;
  supabaseSettings?: SupabaseSettings;
  onOpenResetVideo?: (day: number) => void;
}

export const ResetDayCard: React.FC<ResetDayCardProps> = ({
  resetSettings,
  language = 'en',
  onUpdateResetSettings,
  onSetKeyStep,
  onOpenSettings,
  onSwitchToFreeMode,
  onOpenKickoff,
  onOpenGuide,
  onOpenGuidelines,
  onOpenTour,
  supabaseSettings,
  onOpenResetVideo,
}) => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  const [isExpanded, setIsExpanded] = useState(true);
  const [isRulesExpanded, setIsRulesExpanded] = useState(false);
  const [video, setVideo] = useState<ResetVideo | null>(null);
  const [snippetInput, setSnippetInput] = useState(
    resetSettings.closingLetterSnippet || ''
  );
  const [day1Intention, setDay1Intention] = useState(resetSettings.day1Intention || '');
  const [day1LinkedGoal, setDay1LinkedGoal] = useState(resetSettings.day1LinkedGoalId || '');
  const [day5WorkingWell, setDay5WorkingWell] = useState(resetSettings.day5WorkingWell || '');
  const [day5SimplifyNote, setDay5SimplifyNote] = useState(resetSettings.day5SimplifyNote || '');
  const [day10IdentityVision, setDay10IdentityVision] = useState(resetSettings.day10IdentityVision || '');
  const [day10AnchoredPractice, setDay10AnchoredPractice] = useState(resetSettings.day10AnchoredPractice || '');
  const [savedMilestoneDay, setSavedMilestoneDay] = useState<number | null>(null);

  useEffect(() => {
    if (resetSettings.day1Intention !== undefined) setDay1Intention(resetSettings.day1Intention);
    if (resetSettings.day1LinkedGoalId !== undefined) setDay1LinkedGoal(resetSettings.day1LinkedGoalId);
    if (resetSettings.day5WorkingWell !== undefined) setDay5WorkingWell(resetSettings.day5WorkingWell);
    if (resetSettings.day5SimplifyNote !== undefined) setDay5SimplifyNote(resetSettings.day5SimplifyNote);
    if (resetSettings.day10IdentityVision !== undefined) setDay10IdentityVision(resetSettings.day10IdentityVision);
    if (resetSettings.day10AnchoredPractice !== undefined) setDay10AnchoredPractice(resetSettings.day10AnchoredPractice);
    if (resetSettings.closingLetterSnippet !== undefined) setSnippetInput(resetSettings.closingLetterSnippet);
  }, [
    resetSettings.day1Intention,
    resetSettings.day1LinkedGoalId,
    resetSettings.day5WorkingWell,
    resetSettings.day5SimplifyNote,
    resetSettings.day10IdentityVision,
    resetSettings.day10AnchoredPractice,
    resetSettings.closingLetterSnippet,
  ]);

  const officialSkoolUrl = resetSettings.skoolCommunityUrl;
  const [showSkoolModal, setShowSkoolModal] = useState(false);
  const [isSettingSkoolUrl, setIsSettingSkoolUrl] = useState(false);
  const [tempSkoolUrl, setTempSkoolUrl] = useState(officialSkoolUrl || '');

  const todayStr = getLocalDateString();
  const currentDayNum = Math.min(Math.max(resetSettings.currentDay ?? 0, 0), 10);
  const curriculum = getResetCurriculum(language);
  const currentDayData: ResetDayCurriculum =
    curriculum.find((d) => d.dayNumber === currentDayNum) ||
    curriculum[0];

  const isCompleted = resetSettings.completedDays?.includes(currentDayNum);
  const gameSummary = getResetGameSummary(resetSettings.gameProgress);
  const { streak, protectionUsed } = getResetStreakStatus(
    resetSettings.completedDays, currentDayNum, resetSettings.startDate, todayStr
  );
  const completedMissions = resetSettings.gameProgress?.completedMissionsByDate?.[todayStr] || [];

  // Pause-Erkennung: Wenn lastActiveDate älter als 1 Tag ist und Banner noch nicht dismissed
  const isAfterPause =
    Boolean(resetSettings.lastActiveDate) &&
    resetSettings.lastActiveDate !== todayStr &&
    !resetSettings.hasDismissedPauseBanner;

  const handleDaySelect = (dayNum: number) => {
    hapticSelection();
    onUpdateResetSettings({
      currentDay: dayNum,
      lastActiveDate: todayStr,
    });
  };

  const handleToggleCompleted = () => {
    const list = resetSettings.completedDays ? [...resetSettings.completedDays] : [];
    const index = list.indexOf(currentDayNum);
    if (index >= 0) {
      hapticTap();
      list.splice(index, 1);
    } else {
      if (currentDayNum === 10) {
        hapticLevelUp();
      } else {
        hapticSuccess();
      }
      list.push(currentDayNum);
    }
    onUpdateResetSettings({
      completedDays: list,
      lastActiveDate: todayStr,
    });
  };

  const handleSaveSkoolUrl = (e: React.FormEvent) => {
    e.preventDefault();
    onUpdateResetSettings({ skoolCommunityUrl: tempSkoolUrl.trim() || undefined });
    setIsSettingSkoolUrl(false);
  };

  const handleDismissPause = () => {
    hapticTap();
    onUpdateResetSettings({
      hasDismissedPauseBanner: true,
      lastActiveDate: todayStr,
    });
  };

  const handleSaveSnippet = () => {
    hapticSuccess();
    onUpdateResetSettings({
      closingLetterSnippet: snippetInput.trim() || undefined,
    });
  };

  const currentMilestone = isResetMilestoneDay(currentDayNum)
    ? getResetMilestone(currentDayNum, language)
    : undefined;
  const practiceVideos = useRootedVideos(supabaseSettings);

  useEffect(() => {
    let active = true;
    setVideo(null);
    fetchResetVideo(supabaseSettings, currentDayNum)
      .then((result) => {
        if (active) setVideo(result);
      })
      .catch(() => {
        if (active) setVideo(null);
      });
    return () => {
      active = false;
    };
  }, [currentDayNum, supabaseSettings]);

  const handleToggleMission = (missionId: string) => {
    onUpdateResetSettings({
      gameProgress: toggleResetMission(
        resetSettings.gameProgress,
        missionId,
        todayStr,
        resetSettings.customChallenges
      ),
    });
  };

  const handleSaveMilestone = (day: number) => {
    hapticSuccess();
    if (day === 1) {
      onUpdateResetSettings({
        day1Intention: day1Intention.trim() || undefined,
        day1LinkedGoalId: day1LinkedGoal.trim() || undefined,
      });
    } else if (day === 5) {
      onUpdateResetSettings({
        day5WorkingWell: day5WorkingWell.trim() || undefined,
        day5SimplifyNote: day5SimplifyNote.trim() || undefined,
      });
    } else if (day === 10) {
      onUpdateResetSettings({
        day10IdentityVision: day10IdentityVision.trim() || undefined,
        day10AnchoredPractice: day10AnchoredPractice.trim() || undefined,
      });
    }
    setSavedMilestoneDay(day);
    setTimeout(() => {
      setSavedMilestoneDay(null);
    }, 2500);
  };

  return (
    <div className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8] shadow-sm transition-all">
      {/* 0. GEMEINSAMER KICKOFF & VORBEREITUNGSPHASE BANNER */}
      {!resetSettings.hasDismissedPreKickoffBanner && (
        <div className="bg-gradient-to-r from-[#FAF7F2] via-amber-50/60 to-white border-b border-amber-200/80 p-3.5 sm:p-4 text-xs text-[#1C261F] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-300">
          <div className="flex items-start gap-2.5">
            <span className="p-1.5 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
              <Sparkles className="w-4 h-4 text-amber-700" />
            </span>
            <div className="space-y-0.5">
              <div className="flex flex-wrap items-center gap-2">
                <p className="font-bold text-[#1C261F] font-serif">
                  {isDe
                    ? 'Gemeinsamer Kickoff: Nächste Woche Sonntag'
                    : isLv
                    ? 'Kopīgais starts: Nākamās nedēļas svētdienā'
                    : 'Group Kickoff: Next Week Sunday'}
                </p>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-200/70 text-amber-900">
                  {isDe ? '2-Wochen-Container · Vorbereitungsphase' : isLv ? '2 nedēļu konteiners · Sagatavošanās' : '2-Week Container · Prep Phase'}
                </span>
              </div>
              <p className="text-[#556358] text-[11px] leading-relaxed max-w-2xl">
                {isDe
                  ? 'Die App ist ab sofort für euch geöffnet. Nutze diese Tage vor dem Start, um dich in Ruhe umzusehen, deine Anker-Routinen vorzubereiten und deine Intention zu setzen. Am Sonntag starten wir gemeinsam als Gruppe!'
                  : isLv
                  ? 'Lietotne ir atvērta iepriekšējai sagatavošanai. Iepazīsties ar plūsmu, uzstādi savus enkurus un nodomu. Svētdien startējam kopā!'
                  : 'The app is now unlocked for you. Use these days before kickoff to explore at your own pace, set your anchor habits, and clarify your intention. We start together on Sunday!'}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={() => {
                hapticTap();
                onUpdateResetSettings({ hasDismissedPreKickoffBanner: true });
              }}
              className="px-2.5 py-1.5 text-stone-500 hover:text-stone-700 text-[11px] cursor-pointer"
            >
              {isDe ? 'Ausblenden' : isLv ? 'Paslēpt' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* 1. SANFTER WIEDEREINSTIEGS-BANNER NACH PAUSE */}
      {isAfterPause && (
        <div className="bg-[#FAF7F2] border-b border-[#BFD4C3] p-4 text-xs text-[#2E4736] flex flex-col sm:flex-row sm:items-center justify-between gap-3 animate-in fade-in duration-300">
          <div className="flex items-start gap-2.5">
            <span className="p-1 rounded-lg bg-[#EAF0EB] text-[#2E4736] shrink-0 mt-0.5">
              <RotateCcw className="w-4 h-4" />
            </span>
            <div className="space-y-0.5">
              <p className="font-bold text-[#1C261F]">
                {isDe ? 'Schön, dass du wieder da bist.' : isLv ? 'Prieks tevi atkal redzēt.' : 'Good to see you back.'}
              </p>
              <p className="text-[#556358] text-[11px] leading-relaxed">
                {isDe
                  ? `Der Reset geht genau da weiter, wo du bist — kein Zähler auf Null, keine Scham. Du bist bei Tag ${currentDayNum}. Möchtest du heute hier anknüpfen?`
                  : isLv
                  ? `Reset turpinās tieši no vietas, kur paliki — nekādas vainas apziņas. Tu esi ${currentDayNum}. dienā. Vai vēlies šodien turpināt?`
                  : `The reset continues right where you are — no resetting to zero, no shame. You are on Day ${currentDayNum}. Would you like to continue here today?`}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2 self-end sm:self-center shrink-0">
            <button
              type="button"
              onClick={handleDismissPause}
              className="px-3 py-1.5 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-[11px] font-semibold transition-colors cursor-pointer"
            >
              {isDe ? 'Hier weitermachen' : isLv ? 'Turpināt šeit' : 'Continue here'}
            </button>
            <button
              type="button"
              onClick={handleDismissPause}
              className="px-2.5 py-1.5 text-stone-500 hover:text-stone-700 text-[11px] cursor-pointer"
            >
              {isDe ? 'Ausblenden' : isLv ? 'Paslēpt' : 'Dismiss'}
            </button>
          </div>
        </div>
      )}

      {/* 2. CARD HEADER */}
      <div className="p-4 sm:p-5 bg-gradient-to-r from-[#FAF7F2] to-white border-b border-[#DDD6C8]/70">
        {/* Top Meta & Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          {/* Status Badges */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-[#EAF0EB] text-[#2E4736] border border-[#BFD4C3]/60 shadow-xs">
              <Flame className="w-3.5 h-3.5 text-[#2E4736] shrink-0" />
              <span>{isDe ? '10-Tage-Reset · Brotherhood' : isLv ? '10 Dienu Reset · Brotherhood' : '10-Day Reset · Brotherhood'}</span>
            </span>
            <span className="text-[10px] font-semibold px-2.5 py-1 rounded-full bg-stone-100 text-stone-600 border border-stone-200/60">
              {currentDayData.stageTitle}
            </span>
            {isCompleted && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-200/80">
                <Check className="w-3 h-3 text-emerald-700 shrink-0" />
                <span>{isDe ? 'Vollendet' : isLv ? 'Pabeigts' : 'Completed'}</span>
              </span>
            )}
          </div>

          {/* Action Tools & Collapse */}
          <div className="flex items-center gap-1.5">
            {onOpenGuidelines && (
              <button
                type="button"
                onClick={onOpenGuidelines}
                className="text-[11px] font-medium text-emerald-800 hover:text-emerald-950 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200/80 px-2.5 py-1 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 interactive-spring shadow-xs"
                title={isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}
              >
                <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="hidden sm:inline">{isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}</span>
              </button>
            )}

            {onOpenGuide && (
              <button
                type="button"
                onClick={onOpenGuide}
                className="text-[11px] font-medium text-stone-600 hover:text-[#2E4736] bg-stone-100 hover:bg-stone-200 border border-stone-200/60 px-2.5 py-1 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 interactive-spring"
                title={isDe ? 'Tages-Workflow Leitfaden' : isLv ? 'Dienas plūsmas ceļvedis' : 'Daily Flow Guide'}
              >
                <Compass className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <span className="hidden md:inline">{isDe ? 'Workflow' : 'Flow'}</span>
              </button>
            )}

            {onOpenTour && (
              <button
                type="button"
                onClick={onOpenTour}
                className="text-[11px] font-medium text-stone-600 hover:text-[#2E4736] bg-stone-100 hover:bg-stone-200 border border-stone-200/60 px-2.5 py-1 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5"
                title={isDe ? 'Reset-Einführung öffnen' : isLv ? 'Atvērt Reset ievadu' : 'Open Reset introduction'}
              >
                <Compass className="w-3.5 h-3.5 text-stone-500 shrink-0" />
                <span className="hidden md:inline">{isDe ? 'Einführung' : isLv ? 'Ievads' : 'Intro'}</span>
              </button>
            )}

            {onOpenKickoff && (
              <button
                type="button"
                onClick={onOpenKickoff}
                className="text-[11px] font-medium text-amber-800 hover:text-amber-950 bg-amber-50 hover:bg-amber-100 border border-amber-200/80 px-2.5 py-1 rounded-xl transition-all cursor-pointer inline-flex items-center gap-1.5 interactive-spring shadow-xs"
                title={isDe ? 'Routinen anpassen / Kickoff' : isLv ? 'Rutīnu iestatīšana' : 'Routines Setup'}
              >
                <Flame className="w-3.5 h-3.5 text-amber-700 shrink-0" />
                <span className="hidden md:inline">{isDe ? 'Routinen' : 'Routines'}</span>
              </button>
            )}

            {onOpenSettings && (
              <button
                type="button"
                onClick={onOpenSettings}
                className="text-[11px] font-medium text-stone-600 hover:text-[#2E4736] bg-stone-100 hover:bg-stone-200 border border-stone-200/60 px-2.5 py-1 rounded-xl transition-colors cursor-pointer"
                title={isDe ? 'Einstellungen anpassen' : isLv ? 'Mainīt iestatījumus' : 'Adjust settings'}
              >
                {isDe ? 'Optionen' : isLv ? 'Iestatījumi' : 'Options'}
              </button>
            )}

            {onSwitchToFreeMode && (
              <button
                type="button"
                onClick={onSwitchToFreeMode}
                className="text-[11px] font-medium text-stone-600 hover:text-[#2E4736] bg-stone-100 hover:bg-stone-200 border border-stone-200/60 px-2.5 py-1 rounded-xl transition-colors cursor-pointer hidden lg:inline"
                title={isDe ? 'Zurück zur freien Tagesansicht' : isLv ? 'Atpakaļ uz brīvo dienas skatu' : 'Back to free daily view'}
              >
                {isDe ? 'Frei' : isLv ? 'Brīvs' : 'Free Mode'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                hapticSelection();
                setIsExpanded(!isExpanded);
              }}
              className="p-1.5 sm:px-2.5 sm:py-1 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-stone-600 hover:text-[#2E4736] transition-colors cursor-pointer inline-flex items-center gap-1 text-[11px] font-semibold interactive-spring shadow-xs"
              title={isExpanded ? (isDe ? 'Einklappen' : isLv ? 'Aizvērt' : 'Collapse') : (isDe ? 'Details öffnen' : isLv ? 'Atvērt detaļas' : 'Open details')}
            >
              <span className="hidden sm:inline">
                {isExpanded ? (isDe ? 'Einklappen' : isLv ? 'Aizvērt' : 'Collapse') : (isDe ? 'Details' : isLv ? 'Detaļas' : 'Details')}
              </span>
              {isExpanded ? (
                <ChevronUp className="w-3.5 h-3.5" />
              ) : (
                <ChevronDown className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>

        {/* Title and Subtitle with Full Width */}
        <div className="mt-3.5 space-y-1">
          <h2 className="text-xl sm:text-2xl font-editorial font-bold text-[#1C261F] leading-snug">
            {currentDayData.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#556358] font-medium leading-relaxed max-w-3xl">
            {currentDayData.subtitle} — <span className="text-[#2E4736] font-semibold">{currentDayData.coreFocus}</span>
          </p>
          <div className="text-[11px] text-[var(--text-muted)]">
            <p>{isDe ? 'Serie' : isLv ? 'Sērija' : 'Streak'}: {streak}</p>
            <p>
              {isDe ? 'Schutztag diese Woche' : isLv ? 'Aizsardzības diena šonedēļ' : 'Protection day this week'}:{' '}
              {protectionUsed
                ? (isDe ? 'genutzt' : isLv ? 'izmantota' : 'used')
                : (isDe ? 'verfügbar' : isLv ? 'pieejama' : 'available')}
            </p>
            {protectionUsed && (
              <p>{isDe ? 'Schutztag genutzt' : isLv ? 'Aizsardzības diena izmantota' : 'Protection day used'}</p>
            )}
          </div>
        </div>

        {/* 3. TAGE-NAVIGATOR (0 bis 10) */}
        <div className="pt-3.5 flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none font-tabular">
          {curriculum.map((day) => {
            const isSelected = day.dayNumber === currentDayNum;
            const isDayDone = resetSettings.completedDays?.includes(day.dayNumber);

            return (
              <button
                key={day.dayNumber}
                type="button"
                onClick={() => handleDaySelect(day.dayNumber)}
                className={`flex-shrink-0 px-2.5 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 interactive-spring ${
                  isSelected
                    ? 'bg-[#2E4736] text-white shadow-xs rooted-glow-emerald'
                    : isDayDone
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200 hover:bg-emerald-100'
                    : 'bg-white text-stone-600 border border-[#DDD6C8] hover:border-[#BFD4C3]'
                }`}
                title={`${day.title} (${isDayDone ? 'Abgeschlossen' : 'Offen'})`}
              >
                <span>{isDe ? 'Tag' : isLv ? 'Diena' : 'Day'} {day.dayNumber}</span>
                {isDayDone && (
                  <Check
                    className={`w-3 h-3 ${isSelected ? 'text-emerald-300' : 'text-emerald-700'}`}
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. EXPANDABLE CONTENT BODY */}
      {isExpanded && (
        <div className="p-4 sm:p-5 space-y-5">
          {/* DAY 0 KICKOFF SETUP BANNER */}
          {currentDayNum === 0 && onOpenKickoff && (
            <div className="p-3.5 bg-gradient-to-r from-amber-50/90 to-[#FAF7F2] border border-amber-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-xs">
              <div className="flex items-center gap-2.5">
                <span className="p-2 rounded-xl bg-amber-100 text-amber-900 shrink-0">
                  <Flame className="w-4 h-4" />
                </span>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-bold text-[#1C261F]">
                    {isDe ? 'Gemeinsames Minimum & persönlichen Plan einrichten' : isLv ? 'Iestatīt kopīgo minimumu un personīgo plānu' : 'Set Up Shared Minimum & Personal Plan'}
                  </h4>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? '2× 15 Min Stille, Morning Pages, 3 Abendfragen, WhatsApp-Check-in & Stimulationsgrenze (+ optionale Bausteine) einrichten.'
                      : isLv
                      ? '2× 15 min klusums, Morning Pages, 3 vakara jautājumi, WhatsApp čekins un stimulu robeža vienā klikšķī.'
                      : 'Set up 2× 15 min stillness, Morning Pages, 3 evening questions, WhatsApp check-in & stimulus boundary in one click.'}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onOpenKickoff}
                className="px-3.5 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold shrink-0 inline-flex items-center justify-center gap-1.5 transition-all cursor-pointer shadow-xs"
              >
                <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                <span>{isDe ? 'Routinen anlegen' : isLv ? 'Izveidot rutīnas' : 'Setup Routines'}</span>
              </button>
            </div>
          )}

          <section className="space-y-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5">
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-semibold text-[var(--text-main)]">
                {isDe ? 'Spielwerte' : isLv ? 'Spēles vērtības' : 'Game stats'}
              </h3>
              <span className="text-xs text-[var(--text-muted)]">
                {gameSummary.level.title} · {gameSummary.totalXp} XP
              </span>
            </div>
            <div className="grid grid-cols-2 gap-2.5">
              {(['body', 'mind', 'discipline', 'connection'] as const).map((stat) => {
                const label = {
                  body: isDe ? 'Körper' : isLv ? 'Ķermenis' : 'Body',
                  mind: isDe ? 'Geist' : isLv ? 'Prāts' : 'Mind',
                  discipline: isDe ? 'Disziplin' : isLv ? 'Disciplīna' : 'Discipline',
                  connection: isDe ? 'Verbindung' : isLv ? 'Saikne' : 'Connection',
                }[stat];
                return (
                  <div key={stat} className="space-y-1">
                    <div className="flex justify-between text-[11px] text-[var(--text-muted)]">
                      <span>{label}</span>
                      <span>{gameSummary.percentages[stat]}%</span>
                    </div>
                    <div
                      className="h-1.5 overflow-hidden rounded-full bg-[var(--bg-muted)]"
                      role="progressbar"
                      aria-label={label}
                      aria-valuemin={0}
                      aria-valuemax={100}
                      aria-valuenow={gameSummary.percentages[stat]}
                    >
                      <div
                        className="h-full rounded-full bg-[var(--accent)]"
                        style={{ width: `${gameSummary.percentages[stat]}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
            <ResetChallengePicker
              language={language}
              selectedIds={resetSettings.selectedChallengeIds}
              customChallenges={resetSettings.customChallenges || []}
              onChangeSelected={(selectedChallengeIds) => onUpdateResetSettings({ selectedChallengeIds })}
              onChangeCustom={(customChallenges) => onUpdateResetSettings({ customChallenges })}
              completedIds={completedMissions}
              onToggleComplete={handleToggleMission}
            />
          </section>

          {/* TRACK A: GEMEINSAMES MINIMUM & PERSÖNLICHER PLAN (Einklappbar, standardmäßig geschlossen) */}
          <div className="rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8]/80 overflow-hidden transition-all">
            {!isRulesExpanded ? (
              <div className="p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsRulesExpanded(true)}
                  className="flex items-center gap-2 text-left cursor-pointer group flex-1 min-w-0"
                  title={isDe ? 'Regeln & Standards aufklappen' : isLv ? 'Atvērt noteikumus' : 'Expand rules & standards'}
                >
                  <Shield className="w-4 h-4 text-[#2E4736] shrink-0 group-hover:scale-110 transition-transform" />
                  <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                      {isDe ? 'Gemeinsames Minimum & Praxis' : isLv ? 'Kopīgais minimums & Prakse' : 'Shared Minimum & Practice'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-700">
                      {isDe ? 'Gemeinsames Minimum' : isLv ? 'Kopīgais minimums' : 'Shared Minimum'}
                    </span>
                    <span className="text-[10px] text-[#556358] font-medium">
                      ({currentDayData.originalStandards.level1.length} {isDe ? 'Bausteine' : isLv ? 'punkti' : 'items'})
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {onOpenGuidelines && (
                    <button
                      type="button"
                      onClick={onOpenGuidelines}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#DDD6C8] hover:bg-stone-50 text-[11px] font-semibold text-[#2E4736] transition-colors cursor-pointer inline-flex items-center gap-1"
                      title={isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}
                    >
                      <Shield className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsRulesExpanded(true)}
                    className="px-2.5 py-1 rounded-lg bg-white border border-[#DDD6C8] hover:bg-stone-50 text-[11px] font-semibold text-stone-700 transition-colors cursor-pointer inline-flex items-center gap-1"
                  >
                    <span>{isDe ? 'Regeln anzeigen' : isLv ? 'Rādīt noteikumus' : 'Show rules'}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-stone-500" />
                  </button>
                </div>
              </div>
            ) : (
              <div className="p-4 space-y-3 animate-in fade-in duration-150">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#DDD6C8]/60 pb-2.5">
                  <div className="flex items-center gap-2">
                    <Shield className="w-4 h-4 text-[#2E4736]" />
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                      {isDe ? 'Gemeinsames Minimum & Praxis' : isLv ? 'Kopīgais minimums & prakse' : 'Shared Minimum & Practice'}
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setIsRulesExpanded(false)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#DDD6C8] hover:bg-stone-50 text-[10px] font-semibold text-stone-600 transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                      title={isDe ? 'Regelblock einklappen' : 'Collapse rules'}
                    >
                      <span>{isDe ? 'Einklappen' : isLv ? 'Aizvērt' : 'Collapse'}</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#556358] leading-relaxed">
                  {isDe
                    ? 'Das gemeinsame Minimum gilt für alle aktiven Reset-Tage. Darüber hinaus kannst du im persönlichen Plan freiwillig eigene Bausteine ergänzen, wenn sie dich tragen und sicher sind:'
                    : isLv
                    ? 'Kopīgais minimums ir spēkā visās aktīvajās Reset dienās. Personīgajā plānā vari brīvprātīgi pievienot papildu elementus, ja tie tevi atbalsta un ir droši:'
                    : 'The shared minimum applies to all active Reset days. Beyond that, you may voluntarily add personal plan modules if they support you and are safe:'}
                </p>

                <ul className="space-y-1.5 text-xs text-[#1C261F]">
                  {currentDayData.originalStandards.level1.map((item, idx) => (
                    <li key={`l1-${idx}`} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-1.5 shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                </ul>

                {currentDayData.originalStandards.note && (
                  <div className="p-2.5 rounded-xl bg-amber-50/70 border border-amber-200/80 text-[11px] text-amber-900 leading-snug">
                    <strong>{isDe ? 'Hinweis:' : isLv ? 'Piezīme:' : 'Note:'}</strong> {currentDayData.originalStandards.note}
                  </div>
                )}

                {/* Footer bar inside expanded rules */}
                <div className="pt-2 flex items-center justify-between border-t border-[#DDD6C8]/60 text-[11px]">
                  {onOpenGuidelines && (
                    <button
                      type="button"
                      onClick={onOpenGuidelines}
                      className="text-[#2E4736] hover:underline font-semibold inline-flex items-center gap-1 cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>{isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsRulesExpanded(false)}
                    className="text-stone-500 hover:text-stone-800 font-medium inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    <span>{isDe ? 'Weniger anzeigen' : isLv ? 'Rādīt mazāk' : 'Show less'}</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* MILESTONE CARD (Tag 1, 5, 10): INTENTION, VISION & REFLEXION */}
          {currentMilestone && (
            <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-br from-[#FAF7F2] via-white to-[#F4EFE6] border-2 border-[#BFD4C3] shadow-xs space-y-4 animate-in fade-in duration-200">
              {/* Header */}
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#DDD6C8]/70 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="p-2 rounded-xl bg-[#2E4736] text-white shadow-xs">
                    <Target className="w-4 h-4 text-emerald-300" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full border border-emerald-200">
                        {currentMilestone.badge}
                      </span>
                      <span className="text-[11px] font-semibold text-stone-500">
                        {isDe ? `Meilenstein Tag ${currentMilestone.dayNumber}` : isLv ? `Atskaites punkts ${currentMilestone.dayNumber}. diena` : `Milestone Day ${currentMilestone.dayNumber}`}
                      </span>
                    </div>
                    <h3 className="text-sm sm:text-base font-serif font-bold text-[#1C261F] mt-0.5">
                      {currentMilestone.title}
                    </h3>
                  </div>
                </div>

                {savedMilestoneDay === currentMilestone.dayNumber && (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-300 animate-in fade-in">
                    <BookmarkCheck className="w-3.5 h-3.5 text-emerald-700" />
                    <span>{isDe ? 'Meilenstein gespeichert!' : isLv ? 'Saglabāts!' : 'Milestone saved!'}</span>
                  </span>
                )}
              </div>

              {/* Explanation & Guiding Prompt */}
              <div className="space-y-2">
                <p className="text-xs text-[#556358] leading-relaxed">
                  {currentMilestone.explanation}
                </p>
                <div className="p-3 bg-white/80 rounded-xl border-l-3 border-[#2E4736] text-xs font-serif italic text-[#1C261F] leading-relaxed shadow-2xs">
                  „{currentMilestone.leitbildPrompt}“
                </div>
              </div>

              {/* Interactive Inputs */}
              <div className="space-y-3 pt-1">
                {/* Day 1 Inputs */}
                {currentMilestone.dayNumber === 1 && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Deine Intention / Warum machst du diesen Reset?' : 'Your Core Intention / Why this reset?'}
                      </label>
                      <textarea
                        rows={2}
                        value={day1Intention}
                        onChange={(e) => setDay1Intention(e.target.value)}
                        placeholder={isDe ? 'z. B. Ich möchte den Autopiloten stoppen, mehr innere Ruhe spüren und klarer für meine Familie da sein...' : 'e.g. Stop the autopilot, regain inner calm and grounded presence...'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] leading-relaxed shadow-2xs resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Verbundenes Ziel / Leitbild (aus deinem Kompass)' : 'Connected Goal / Guiding Star'}
                      </label>
                      <input
                        type="text"
                        value={day1LinkedGoal}
                        onChange={(e) => setDay1LinkedGoal(e.target.value)}
                        placeholder={isDe ? 'z. B. Ziel: Täglich 15 Minuten echte Präsenz ohne Smartphone' : 'e.g. Goal: Daily 15 min grounded presence without phone'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] shadow-2xs"
                      />
                      <p className="text-[11px] text-[#556358] italic">
                        {currentMilestone.goalVisionDescription}
                      </p>
                    </div>
                  </>
                )}

                {/* Day 5 Inputs */}
                {currentMilestone.dayNumber === 5 && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Was funktioniert in den ersten 5 Tagen spürbar gut für dich?' : 'What is working well in the first 5 days?'}
                      </label>
                      <textarea
                        rows={2}
                        value={day5WorkingWell}
                        onChange={(e) => setDay5WorkingWell(e.target.value)}
                        placeholder={isDe ? 'z. B. Die 5 Minuten Morgenstille tun mir überraschend gut und geben Klarheit...' : 'e.g. The 5 min morning stillness gives me surprising groundedness...'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] leading-relaxed shadow-2xs resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Was darf einfacher werden? (Die 2-Minuten-Version)' : 'What could be simplified? (The 2-minute version)'}
                      </label>
                      <textarea
                        rows={2}
                        value={day5SimplifyNote}
                        onChange={(e) => setDay5SimplifyNote(e.target.value)}
                        placeholder={isDe ? 'z. B. Bei der Kaltwasserdusche reichen 10 Sekunden; den Druck rausnehmen...' : 'e.g. 10 seconds of cold water is plenty; release perfectionism...'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] leading-relaxed shadow-2xs resize-none"
                      />
                      <p className="text-[11px] text-[#556358] italic">
                        {currentMilestone.goalVisionDescription}
                      </p>
                    </div>
                  </>
                )}

                {/* Day 10 Inputs */}
                {currentMilestone.dayNumber === 10 && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Deine Vision für die nächsten 30 Tage (Wer willst du sein?)' : 'Your Vision for the next 30 days (Who do you choose to be?)'}
                      </label>
                      <textarea
                        rows={2}
                        value={day10IdentityVision}
                        onChange={(e) => setDay10IdentityVision(e.target.value)}
                        placeholder={isDe ? 'z. B. Ein ruhiger, präsenter Mann, der aus innerer Stille handelt und seine Grenzen wahrt...' : 'e.g. A calm, grounded man acting from stillness and holding healthy boundaries...'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] leading-relaxed shadow-2xs resize-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-[11px] font-bold uppercase tracking-wider text-[#1C261F] block">
                        {isDe ? 'Deine EINE feste Anker-Praxis nach dem Reset' : 'Your ONE anchored practice after the reset'}
                      </label>
                      <input
                        type="text"
                        value={day10AnchoredPractice}
                        onChange={(e) => setDay10AnchoredPractice(e.target.value)}
                        placeholder={isDe ? 'z. B. Jeden Morgen 5 Minuten Stille vor dem ersten Bildschirmkontakt' : 'e.g. Every morning 5 min stillness before first screen contact'}
                        className="w-full px-3.5 py-2.5 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736] shadow-2xs"
                      />
                      <p className="text-[11px] text-[#556358] italic">
                        {currentMilestone.goalVisionDescription}
                      </p>
                    </div>
                  </>
                )}

                {/* Save Button */}
                <div className="pt-2 flex items-center justify-end">
                  <button
                    type="button"
                    onClick={() => handleSaveMilestone(currentMilestone.dayNumber)}
                    className="px-4 py-2 rounded-xl bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold inline-flex items-center gap-1.5 shadow-xs cursor-pointer interactive-spring transition-all"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>
                      {savedMilestoneDay === currentMilestone.dayNumber
                        ? (isDe ? 'Gespeichert' : isLv ? 'Saglabāts' : 'Saved')
                        : (isDe ? 'Meilenstein sichern' : isLv ? 'Saglabāt atskaiti' : 'Save milestone')}
                    </span>
                  </button>
                </div>
              </div>

              {/* Health & Safety Boundary Box (PDF S. 134–135) */}
              <div className="p-3.5 rounded-xl bg-[#FAF7F2] border border-[#BFD4C3] flex items-start gap-3">
                <div className="p-1.5 rounded-lg bg-[#EAF0EB] text-[#2E4736] shrink-0 mt-0.5">
                  <Shield className="w-4 h-4 text-[#2E4736]" />
                </div>
                <div className="space-y-1 flex-1">
                  <h5 className="text-[11px] font-bold uppercase tracking-wider text-[#2E4736] flex flex-wrap items-center gap-1.5">
                    <span>{currentMilestone.healthSafety.title}</span>
                    <span className="text-[9px] font-normal text-stone-500 normal-case">· {currentMilestone.healthSafety.notice}</span>
                  </h5>
                  <ul className="space-y-1 text-xs text-[#556358] leading-relaxed pt-1">
                    {currentMilestone.healthSafety.principles.map((principle, pIdx) => (
                      <li key={`hs-${pIdx}`} className="flex items-start gap-1.5">
                        <span className="text-emerald-700 font-bold shrink-0">•</span>
                        <span>{principle}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* TRACK B: COMPASS COMPANION */}
          <div className="p-4 rounded-2xl bg-white border border-[#DDD6C8] space-y-3">
            <div className="flex items-center gap-2">
              <Compass className="w-4 h-4 text-emerald-800" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C261F]">
                {isDe ? 'Kompass-Begleiter: Dein Impuls & Mikro-Schritt' : isLv ? 'Kompasa pavadonis: Impulss & Mikrosolis' : 'Compass Companion: Impulse & Micro-Action'}
              </h3>
            </div>

            {/* Impulse */}
            <blockquote className="p-3.5 bg-[#FAF7F2] rounded-xl border-l-3 border-[#2E4736] text-sm font-editorial italic text-stone-800 leading-relaxed shadow-2xs">
              {isDe ? `„${currentDayData.compassCompanion.impulse}“` : `"${currentDayData.compassCompanion.impulse}"`}
            </blockquote>

            {/* Reflection Prompt */}
            <div className="space-y-1">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#556358]">
                {isDe ? 'Reflexions-Frage' : isLv ? 'Refleksijas jautājums' : 'Reflection Question'}
              </div>
              <p className="text-xs text-[#1C261F] leading-relaxed">
                {currentDayData.compassCompanion.reflectionPrompt}
              </p>
            </div>

            {/* Micro-Action with Set Key Step Button */}
            <div className="p-3.5 bg-emerald-50/60 rounded-xl border border-emerald-200/70 space-y-2">
              <div className="text-[11px] font-bold uppercase tracking-wider text-emerald-900 flex items-center justify-between">
                <span>{isDe ? 'Konkreter Mikro-Schritt für heute' : isLv ? 'Konkrēts mikrosolis šodienai' : 'Concrete micro-action for today'}</span>
                <span className="text-[10px] font-normal text-emerald-700">
                  {isDe ? '1 machbare Tat' : isLv ? '1 reāla darbība' : '1 doable action'}
                </span>
              </div>
              <p className="text-xs text-emerald-950 font-medium leading-snug">
                {currentDayData.compassCompanion.microAction}
              </p>

              {onSetKeyStep && (
                <button
                  type="button"
                  onClick={() => {
                    hapticSuccess();
                    onSetKeyStep(currentDayData.compassCompanion.microAction);
                  }}
                  className="px-3.5 py-1.5 rounded-lg bg-[#2E4736] hover:bg-[#203626] text-white text-[11px] font-semibold transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-2xs interactive-spring"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                  <span>{isDe ? 'Als heutigen Kernfokus übernehmen' : isLv ? 'Pieņemt kā galveno fokusu' : 'Set as today’s core focus'}</span>
                </button>
              )}
            </div>

            {/* Sichere Alternative (bei Tag 5 Schattenarbeit und Tag 8 Vital Breathing) */}
            {currentDayData.compassCompanion.safeAlternative && (
              <div className="p-3 rounded-xl bg-sky-50 border border-sky-200 text-xs text-sky-900 leading-relaxed flex items-start gap-2.5">
                <Shield className="w-4 h-4 text-sky-700 mt-0.5 shrink-0" />
                <div className="space-y-1">
                  <span className="font-bold block text-[11px] uppercase tracking-wider text-sky-800">
                    Sicherer Ausweichpfad & Schutzgrenze
                  </span>
                  <p className="text-[11px]">
                    {currentDayData.compassCompanion.safeAlternative}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* TAG 10 SPEZIAL: PRIVATER COMMITMENT-BRIEF */}
          {currentDayData.isPrivateLetterDay && (
            <div className="p-4 rounded-2xl bg-[#FAF7F2] border border-[#DDD6C8] space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-[#2E4736]" />
                  <h3 className="text-xs font-bold text-[#1C261F]">
                    {isDe
                      ? 'Dein Brief und der Satz für den Kreis'
                      : isLv
                      ? 'Tava vēstule un teikums lokam'
                      : 'Your letter and the sentence for the circle'}
                  </h3>
                </div>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Lock className="w-3 h-3" />
                  {isDe ? 'Brief bleibt bei dir' : isLv ? 'Vēstule paliek pie tevis' : 'The letter stays with you'}
                </span>
              </div>

              <p className="text-xs text-[#556358] leading-relaxed">
                {isDe
                  ? 'Der Brief an dein zukünftiges Ich wird hier nicht gespeichert. Er bleibt bei dir. Für den Kreis wählst du einen Satz. Dieser Satz gehört zum Stand und wird nach der Anmeldung mit Google oder einem E-Mail-Link mit Supabase in der EU (Frankfurt) synchronisiert.'
                  : isLv
                  ? 'Vēstule tavam nākotnes es šeit netiek saglabāta. Tā paliek pie tevis. Lokam tu izvēlies vienu teikumu. Šis teikums ir daļa no stāvokļa un pēc pieteikšanās ar Google vai e-pasta saiti tiek sinhronizēts ar Supabase ES (Frankfurte).'
                  : 'The letter to your future self is not saved here. It stays with you. For the circle you choose one sentence. That sentence is part of the state and, after you sign in with Google or an email link, syncs with Supabase in the EU (Frankfurt).'}
              </p>

              <div className="space-y-2">
                <label className="text-[11px] font-bold text-[#1C261F] block">
                  Dein geteilter Satz für den Kreis (Snippet):
                </label>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={snippetInput}
                    onChange={(e) => setSnippetInput(e.target.value)}
                    placeholder="z. B. Ich vertraue meiner inneren Stille und handle aus Klarheit..."
                    className="flex-1 px-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                  />
                  <button
                    type="button"
                    onClick={handleSaveSnippet}
                    className="px-3.5 py-2 bg-[#2E4736] text-white text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Speichern
                  </button>
                </div>
              </div>
            </div>
          )}

          {currentDayNum >= 1 && currentDayNum <= 10 && (
            <section className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
              <p className="text-xs text-[var(--text-muted)]">{isDe ? 'Optional – wenn du tiefer einsteigen willst' : isLv ? 'Neobligāti – ja vēlies padziļināt' : 'Optional – if you want to explore further'}</p>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[var(--text-main)]">
                  {video?.title || (isDe ? `Video · Tag ${currentDayNum}` : isLv ? `Video · ${currentDayNum}. diena` : `Video · Day ${currentDayNum}`)}
                </h3>
                {onOpenResetVideo && (
                  <button
                    type="button"
                    onClick={() => onOpenResetVideo(currentDayNum)}
                    className="text-xs font-medium text-[var(--accent)] hover:underline"
                  >
                    {isDe ? 'In der Lernwelt öffnen' : isLv ? 'Atvērt mācību pasaulē' : 'Open in Learning World'}
                  </button>
                )}
              </div>
              {video && isYouTubeUrl(video.url) && extractYouTubeId(video.url) ? (
                <YouTubeEmbed
                  key={video.url}
                  url={video.url}
                  title={video.title || `Video · ${currentDayNum}`}
                />
              ) : video && !isYouTubeUrl(video.url) ? (
                <video
                  key={video.url}
                  controls
                  playsInline
                  preload="metadata"
                  src={video.url}
                  className="aspect-video w-full rounded-xl bg-[var(--bg-muted)]"
                />
              ) : (
                <p className="text-xs text-[var(--text-muted)]">
                  {isDe ? 'Video folgt' : isLv ? 'Video būs pieejams' : 'Video coming soon'}
                </p>
              )}
              <DayPracticeVideos videos={practiceVideos} day={currentDayNum} />
            </section>
          )}

          {/* 5. GRUPPEN-CHECK-IN & RESSOURCEN */}
          <div className="p-4 rounded-2xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-[#1C261F] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>
                  {isDe
                    ? 'WhatsApp-Gruppe, Männerkreis & Kursarchiv'
                    : isLv
                    ? 'WhatsApp grupa, vīru aplis & kursa arhīvs'
                    : 'WhatsApp Group, Men’s Circle & Course Archive'}
                </span>
              </div>
              <p className="text-[#556358] text-[11px]">
                {currentDayData.communityTopic}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {officialSkoolUrl ? (
                <button
                  type="button"
                  onClick={() => setShowSkoolModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:border-[#2E4736] text-[#2E4736] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>
                    {isDe ? 'Kursarchiv direkt öffnen' : isLv ? 'Atvērt arhīvu tieši' : 'Open archive directly'}
                  </span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-white/80 border border-[#DDD6C8] text-stone-500 text-[11px] font-medium inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-stone-400" />
                    <span>{isDe ? 'Material folgt' : isLv ? 'Materiāls drīzumā' : 'Material pending'}</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSettingSkoolUrl(true)}
                    className="text-[11px] text-[#2E4736] font-semibold underline hover:text-[#203626] cursor-pointer"
                  >
                    {isDe ? 'Link eintragen' : isLv ? 'Pievienot saiti' : 'Set link'}
                  </button>
                </div>
              )}
            </div>
            {currentDayData.materialStatusText && (
              <p className="mt-2 text-[11px] text-[var(--text-muted)]">
                {currentDayData.materialStatusText}
              </p>
            )}
          </div>

          {/* Inline Formular für Link */}
          {isSettingSkoolUrl && (
            <form onSubmit={handleSaveSkoolUrl} className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-2 text-xs">
              <label className="font-bold text-[#1C261F] block text-[11px]">
                {isDe
                  ? 'Gruppen- oder Kursarchiv-URL hinterlegen:'
                  : isLv
                  ? 'Pievienot grupas vai kursa arhīva URL:'
                  : 'Set Group or Course Archive URL:'}
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={tempSkoolUrl}
                  onChange={(e) => setTempSkoolUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-3 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-lg text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#2E4736] text-white font-semibold rounded-lg text-xs cursor-pointer"
                >
                  {isDe ? 'Speichern' : isLv ? 'Saglabāt' : 'Save'}
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingSkoolUrl(false)}
                  className="px-2 py-1.5 text-stone-500 hover:text-stone-700 text-xs cursor-pointer"
                >
                  {isDe ? 'Abbrechen' : isLv ? 'Atcelt' : 'Cancel'}
                </button>
              </div>
            </form>
          )}

          {/* 6. DAY COMPLETION ACTION */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#DDD6C8]/60">
            <div className="text-[11px] text-[#556358]">
              {isCompleted
                ? (isDe ? `Du hast Tag ${currentDayNum} abgeschlossen.` : isLv ? `Tu esi pabeidzis ${currentDayNum}. dienu.` : `You have completed Day ${currentDayNum}.`)
                : (isDe ? `Hake Tag ${currentDayNum} ab, wenn du dein gemeinsames Minimum abgeschlossen hast.` : isLv ? `Atzīmē ${currentDayNum}. dienu, kad kopīgais minimums ir izpildīts.` : `Check off Day ${currentDayNum} once you have completed your shared minimum.`)}
            </div>

            <button
              type="button"
              onClick={handleToggleCompleted}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer inline-flex items-center gap-2 shadow-xs ${
                isCompleted
                  ? 'bg-emerald-100 text-emerald-800 border border-emerald-300 hover:bg-emerald-200'
                  : 'bg-[#2E4736] text-white hover:bg-[#203626]'
              }`}
            >
              <Check className="w-4 h-4 stroke-[2.5]" />
              <span>
                {isCompleted
                  ? (isDe ? `Tag ${currentDayNum} vollendet (klicken zum Zurücknehmen)` : isLv ? `${currentDayNum}. diena pabeigta (atsaukt)` : `Day ${currentDayNum} completed (click to undo)`)
                  : (isDe ? `Tag ${currentDayNum} als abgeschlossen markieren` : isLv ? `Atzīmēt ${currentDayNum}. dienu kā pabeigtu` : `Mark Day ${currentDayNum} as completed`)}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 7. COMMUNITY PRIVACY MODAL */}
      {showSkoolModal && (
        <RootedSheet
          ariaLabel={isDe ? 'Community-Vertraulichkeit' : isLv ? 'Kopienas konfidencialitāte' : 'Community confidentiality'}
          onClose={() => setShowSkoolModal(false)}
        >
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200"
        >
          <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center gap-3 text-amber-800">
              <span className="p-2 rounded-2xl bg-amber-100 text-amber-900">
                <AlertTriangle className="w-5 h-5" />
              </span>
              <div>
                <h3 className="text-sm font-serif font-bold text-[#1C261F]">
                  {isDe ? 'Community-Vertraulichkeit' : isLv ? 'Kopienas konfidencialitāte' : 'Community Confidentiality'}
                </h3>
                <span className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                  {isDe ? 'Geschützter Raum der Brotherhood' : isLv ? 'Aizsargāta Brotherhood telpa' : 'Protected Space of the Brotherhood'}
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              {isDe
                ? 'Alles, was in der WhatsApp-Gruppe, im Männerkreis und im Kursbereich geteilt wird, bleibt vertraulich unter den Brüdern. Tiefe und Video sind freiwillig.'
                : isLv
                ? 'Viss, kas tiek kopīgots WhatsApp grupā, vīru aplī un kursa arhīvā, paliek starp brāļiem. Dziļums un video ir brīvprātīgi.'
                : 'Everything shared in the WhatsApp group, Men’s Circle, and course archive remains confidential among brothers. Depth and video are voluntary.'}
            </p>

            <ul className="space-y-1.5 text-[11px] text-stone-600 bg-white p-3 rounded-2xl border border-[#DDD6C8]">
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>
                  {isDe
                    ? 'Keine Screenshots von Beiträgen oder persönlichen Namen.'
                    : isLv
                    ? 'Nekādu ekrānuzņēmumu ar ierakstiem vai vārdiem.'
                    : 'No screenshots of posts or personal names.'}
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>
                  {isDe
                    ? 'Respektvoller, urteilsfreier Umgang in der Gruppe und im Männerkreis.'
                    : isLv
                    ? 'Cieņpilna un atbalstoša attieksme grupā un aplī.'
                    : 'Respectful, non-judgmental presence in the group and circle.'}
                </span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>
                  {isDe
                    ? 'Deine Rooted App übermittelt keine Daten automatisch nach außen.'
                    : isLv
                    ? 'Tava Rooted lietotne nesūta datus automātiski.'
                    : 'Your Rooted App does not transmit data automatically.'}
                </span>
              </li>
            </ul>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSkoolModal(false)}
                className="px-3.5 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                {isDe ? 'Abbrechen' : isLv ? 'Atcelt' : 'Cancel'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowSkoolModal(false);
                  if (officialSkoolUrl) {
                    window.open(officialSkoolUrl, '_blank', 'noopener,noreferrer');
                  }
                }}
                className="px-4 py-2 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-semibold rounded-xl inline-flex items-center gap-1.5 shadow-xs cursor-pointer"
              >
                <span>{isDe ? 'Verstanden, Link öffnen' : isLv ? 'Sapratu, atvērt saiti' : 'Understood, open link'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
        </RootedSheet>
      )}
    </div>
  );
};
export default ResetDayCard;
