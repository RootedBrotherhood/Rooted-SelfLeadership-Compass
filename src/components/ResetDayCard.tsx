import React, { useState } from 'react';
import {
  ResetSettings,
  Language,
} from '../types';
import {
  getResetCurriculum,
  ResetDayCurriculum,
} from '../data/resetCurriculum';
import {
  Shield,
  Sparkles,
  Check,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lock,
  AlertTriangle,
  RotateCcw,
  Compass,
  Flame,
  Layers,
  FileText,
} from 'lucide-react';
import { getLocalDateString } from '../utils/date';
import { hapticTap, hapticSuccess, hapticLevelUp, hapticSelection } from '../utils/haptics';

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
}) => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  const [isExpanded, setIsExpanded] = useState(true);
  const [isRulesExpanded, setIsRulesExpanded] = useState(false);
  const [showSkoolModal, setShowSkoolModal] = useState(false);
  const [snippetInput, setSnippetInput] = useState(
    resetSettings.closingLetterSnippet || ''
  );
  const officialSkoolUrl =
    resetSettings.skoolCommunityUrl || 'https://www.skool.com/rooted-brotherhood-9664/about';
  const [isSettingSkoolUrl, setIsSettingSkoolUrl] = useState(false);
  const [tempSkoolUrl, setTempSkoolUrl] = useState(officialSkoolUrl);

  const todayStr = getLocalDateString();
  const currentDayNum = Math.min(Math.max(resetSettings.currentDay ?? 0, 0), 10);
  const curriculum = getResetCurriculum(language);
  const currentDayData: ResetDayCurriculum =
    curriculum.find((d) => d.dayNumber === currentDayNum) ||
    curriculum[0];

  const isCompleted = resetSettings.completedDays?.includes(currentDayNum);
  const level = resetSettings.level ?? 1;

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

  const handleLevelChange = (newLevel: 1 | 2) => {
    hapticTap();
    onUpdateResetSettings({ level: newLevel });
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

  return (
    <div className="rooted-card-premium overflow-hidden bg-white border border-[#DDD6C8] shadow-sm transition-all">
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
                title={isDe ? 'Reset verstehen & Richtlinien' : isLv ? 'Izprast Reset & Vadlīnijas' : 'Understanding Reset & Guidelines'}
              >
                <Shield className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                <span className="hidden sm:inline">{isDe ? 'Richtlinien' : isLv ? 'Vadlīnijas' : 'Guidelines'}</span>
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
                    {isDe ? 'Empfohlene Reset-Routinen ins Cockpit übernehmen' : isLv ? 'Iestatīt ieteiktās reseta rutīnas' : 'Pre-fill Recommended Reset Routines'}
                  </h4>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Stille, Tagesimpuls, Clean Shield & Kaltwasser mit einem Klick einrichten.'
                      : isLv
                      ? 'Klusums, dienas impulss, tīrs vairogs un auksts ūdens vienā klikšķī.'
                      : 'Set up stillness, daily impulse, clean shield & cold water in one click.'}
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

          {/* TRACK A: ORIGINAL-RESET STANDARDS (Einklappbar, standardmäßig geschlossen) */}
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
                      {isDe ? 'Empfohlene Richtlinien & Praxis' : isLv ? 'Vadlīnijas & Prakse' : 'Recommended Guidelines & Practice'}
                    </span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-200/80 text-stone-700">
                      {level === 1 ? 'Level 1: Kern' : 'Level 2: Vertieft'}
                    </span>
                    <span className="text-[10px] text-[#556358] font-medium">
                      ({level === 1 ? currentDayData.originalStandards.level1.length : currentDayData.originalStandards.level1.length + currentDayData.originalStandards.level2.length} {isDe ? 'Standards' : 'standards'})
                    </span>
                  </div>
                </button>

                <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                  {onOpenGuidelines && (
                    <button
                      type="button"
                      onClick={onOpenGuidelines}
                      className="px-2.5 py-1 rounded-lg bg-white border border-[#DDD6C8] hover:bg-stone-50 text-[11px] font-semibold text-[#2E4736] transition-colors cursor-pointer inline-flex items-center gap-1"
                      title={isDe ? 'Reset-Richtlinien & Grenzen öffnen' : 'Open guidelines'}
                    >
                      <Shield className="w-3 h-3 text-[#2E4736]" />
                      <span>{isDe ? 'Richtlinien' : 'Guidelines'}</span>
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
                      {isDe ? 'Empfohlene Richtlinien & Praxis' : 'Recommended Guidelines & Practice'} ({level === 1 ? 'Level 1: Kern' : 'Level 2: Vertieft'})
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Level Umschalter */}
                    <div className="flex items-center gap-1 bg-white p-1 rounded-xl border border-[#DDD6C8]">
                      <button
                        type="button"
                        onClick={() => handleLevelChange(1)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          level === 1
                            ? 'bg-[#2E4736] text-white'
                            : 'text-stone-500 hover:text-stone-800'
                        }`}
                      >
                        Level 1 (Kern)
                      </button>
                      <button
                        type="button"
                        onClick={() => handleLevelChange(2)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold transition-colors cursor-pointer ${
                          level === 2
                            ? 'bg-[#8E644D] text-white'
                            : 'text-stone-500 hover:text-stone-800'
                        }`}
                      >
                        {isDe ? 'Level 2 (Vertieft)' : isLv ? '2. līmenis (Padziļināts)' : 'Level 2 (Deepened)'}
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsRulesExpanded(false)}
                      className="px-2 py-1 rounded-lg bg-white border border-[#DDD6C8] hover:bg-stone-50 text-[10px] font-semibold text-stone-600 transition-colors cursor-pointer inline-flex items-center gap-1 shrink-0"
                      title={isDe ? 'Regelblock einklappen' : 'Collapse rules'}
                    >
                      <span>{isDe ? 'Einklappen' : 'Collapse'}</span>
                      <ChevronUp className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <p className="text-[11px] text-[#556358] leading-relaxed">
                  {isDe
                    ? 'Erprobte Richtlinien aus dem Rooted-Curriculum von Lasse. Sie dienen als Orientierung und Inspiration – wähle und passe sie frei an deine persönliche Lebenssituation an:'
                    : isLv
                    ? 'Pārbaudītas vadlīnijas no Lasses Rooted programmas. Tās kalpo kā orientieris un iedvesma — brīvi pielāgo tās savai situācijai:'
                    : "Proven guidelines from Lasse's Rooted curriculum. They serve as orientation and inspiration — freely choose and adapt them to your personal life situation:"}
                </p>

                <ul className="space-y-1.5 text-xs text-[#1C261F]">
                  {currentDayData.originalStandards.level1.map((item, idx) => (
                    <li key={`l1-${idx}`} className="flex items-start gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-1.5 shrink-0" />
                      <span className="leading-snug">{item}</span>
                    </li>
                  ))}
                  {level === 2 &&
                    currentDayData.originalStandards.level2.map((item, idx) => (
                      <li key={`l2-${idx}`} className="flex items-start gap-2 text-stone-800">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#8E644D] mt-1.5 shrink-0" />
                        <span className="leading-snug">
                          <strong>[Level 2]</strong> {item}
                        </span>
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
                      <span>{isDe ? 'Vollständige Reset-Richtlinien & Schutzgrenzen' : 'Full Reset Guidelines & Boundaries'}</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setIsRulesExpanded(false)}
                    className="text-stone-500 hover:text-stone-800 font-medium inline-flex items-center gap-1 cursor-pointer ml-auto"
                  >
                    <span>{isDe ? 'Weniger anzeigen' : 'Show less'}</span>
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </div>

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
                    Dein privater Brief & das Snippet für die Brüder
                  </h3>
                </div>
                <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full flex items-center gap-1">
                  <Lock className="w-3 h-3" /> 100% Privat
                </span>
              </div>

              <p className="text-xs text-[#556358] leading-relaxed">
                Der Brief an dein zukünftiges Ich bleibt vollständig dein Geheimnis. Für den Abschlusskreis wählst du nur einen einzigen prägnanten Satz (Snippet).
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

          {/* 5. SKOOL COMMUNITY & RESSOURCEN */}
          <div className="p-4 rounded-2xl bg-[#EDE8DE]/40 border border-[#DDD6C8]/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1">
              <div className="font-bold text-[#1C261F] flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-[#2E4736]" />
                <span>Skool-Classroom & Brotherhood</span>
              </div>
              <p className="text-[#556358] text-[11px]">
                {currentDayData.communityTopic}
              </p>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              {officialSkoolUrl ? (
                <button
                  type="button"
                  onClick={() => setShowSkoolModal(true)}
                  className="px-3 py-1.5 rounded-xl bg-white border border-[#DDD6C8] hover:border-[#2E4736] text-[#2E4736] font-semibold text-xs inline-flex items-center gap-1.5 transition-colors cursor-pointer shadow-2xs"
                >
                  <ExternalLink className="w-3.5 h-3.5" />
                  <span>Classroom öffnen</span>
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-1 rounded-xl bg-white/80 border border-[#DDD6C8] text-stone-500 text-[11px] font-medium inline-flex items-center gap-1">
                    <Lock className="w-3 h-3 text-stone-400" />
                    <span>Material folgt</span>
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsSettingSkoolUrl(true)}
                    className="text-[11px] text-[#2E4736] font-semibold underline hover:text-[#203626] cursor-pointer"
                  >
                    Link eintragen
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Inline Formular für Skool Link */}
          {isSettingSkoolUrl && (
            <form onSubmit={handleSaveSkoolUrl} className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-2 text-xs">
              <label className="font-bold text-[#1C261F] block text-[11px]">
                Skool Community / Classroom URL hinterlegen:
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={tempSkoolUrl}
                  onChange={(e) => setTempSkoolUrl(e.target.value)}
                  placeholder="https://www.skool.com/..."
                  className="flex-1 px-3 py-1.5 bg-[#FAF7F2] border border-[#DDD6C8] rounded-lg text-xs"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 bg-[#2E4736] text-white font-semibold rounded-lg text-xs cursor-pointer"
                >
                  Speichern
                </button>
                <button
                  type="button"
                  onClick={() => setIsSettingSkoolUrl(false)}
                  className="px-2 py-1.5 text-stone-500 hover:text-stone-700 text-xs cursor-pointer"
                >
                  Abbrechen
                </button>
              </div>
            </form>
          )}

          {/* 6. DAY COMPLETION ACTION */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-[#DDD6C8]/60">
            <div className="text-[11px] text-[#556358]">
              {isCompleted
                ? `Du hast Tag ${currentDayNum} abgeschlossen.`
                : `Hake Tag ${currentDayNum} ab, wenn du deine Praxis getan hast.`}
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
                  ? `Tag ${currentDayNum} vollendet (klicken zum Zurücknehmen)`
                  : `Tag ${currentDayNum} als abgeschlossen markieren`}
              </span>
            </button>
          </div>
        </div>
      )}

      {/* 7. SKOOL PRIVACY MODAL */}
      {showSkoolModal && (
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
                  Community-Vertraulichkeit
                </h3>
                <span className="text-[10px] text-stone-500 uppercase tracking-wider font-semibold">
                  Geschützter Raum der Brotherhood
                </span>
              </div>
            </div>

            <p className="text-xs text-stone-700 leading-relaxed">
              Alles, was im Skool-Klassenzimmer, im Forum und in Live-Calls geteilt wird, bleibt vertraulich unter den Brüdern.
            </p>

            <ul className="space-y-1.5 text-[11px] text-stone-600 bg-white p-3 rounded-2xl border border-[#DDD6C8]">
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>Keine Screenshots von Beiträgen oder persönlichen Namen.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>Respektvoller, urteilsfreier Umgang im geschützten Kreis.</span>
              </li>
              <li className="flex items-start gap-1.5">
                <Check className="w-3.5 h-3.5 text-[#2E4736] mt-0.5 shrink-0" />
                <span>Deine Rooted App übermittelt keine Daten automatisch an Skool.</span>
              </li>
            </ul>

            <div className="flex items-center justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowSkoolModal(false)}
                className="px-3.5 py-1.5 text-xs text-stone-500 hover:text-stone-800 cursor-pointer"
              >
                Abbrechen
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
                <span>Verstanden, zu Skool</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
export default ResetDayCard;
