import React, { useState } from 'react';
import {
  Compass,
  Sun,
  Moon,
  ChevronDown,
  ChevronUp,
  Target,
  CheckCircle2,
  X,
} from 'lucide-react';
import { Language } from '../types';

interface RootedWorkflowGuideProps {
  language: Language;
  onClose?: () => void;
  isModal?: boolean;
}

export const RootedWorkflowGuide: React.FC<RootedWorkflowGuideProps> = ({
  language,
  onClose,
  isModal = false,
}) => {
  const [activeWorkflow, setActiveWorkflow] = useState<'morning' | 'day' | 'evening'>('morning');
  const [isCollapsed, setIsCollapsed] = useState<boolean>(false);

  const isDe = language === 'de';
  const isLv = language === 'lv';

  const t = {
    guideBadge: isDe ? 'Rooted Leitfaden' : isLv ? 'Rooted rokasgrāmata' : 'Rooted Daily Flow',
    title: isDe
      ? 'Wie funktioniert ein Tag mit Rooted?'
      : isLv
      ? 'Kā darbojas diena ar Rooted?'
      : 'How Does a Day with Rooted Work?',
    subtitle: isDe
      ? 'Drei einfache Zyklen für Klarheit, Fokus und erholsamen Feierabend.'
      : isLv
      ? 'Trīs vienkārši cikli skaidrībai, fokusam un mierīgam vakaram.'
      : 'Three simple cycles for presence, focused action, and restful closure.',
    morningTitle: isDe ? '1. Morgen: Ausrichtung' : isLv ? '1. Rīts: Virziens' : '1. Morning: Grounding',
    morningTime: isDe ? '2 Minuten' : isLv ? '2 minūtes' : '2 minutes',
    dayTitle: isDe ? '2. Tag: Wirksamkeit' : isLv ? '2. Diena: Rīcība' : '2. Day: Action',
    dayTime: isDe ? 'Tagsüber' : isLv ? 'Dienas gaitā' : 'Throughout day',
    eveningTitle: isDe ? '3. Abend: 90s Abschluss' : isLv ? '3. Vakars: 90s noslēgums' : '3. Evening: 90s Closure',
    eveningTime: isDe ? '90 Sekunden' : isLv ? '90 sekundes' : '90 seconds',
  };

  const content = (
    <div className="rooted-card p-4 sm:p-5 bg-white border border-[#DDD6C8] shadow-xs space-y-4">
      {/* Header */}
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-2.5">
          <span className="p-2 rounded-xl bg-[#EAF0EB] text-[#2E4736] shrink-0 mt-0.5">
            <Compass className="w-5 h-5" />
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#2E4736] bg-[#EAF0EB] px-2 py-0.5 rounded-full">
                {t.guideBadge}
              </span>
              <span className="text-[10px] text-stone-500 font-medium">
                Calm Productivity
              </span>
            </div>
            <h3 className="text-base font-serif font-bold text-[#1C261F] mt-1">
              {t.title}
            </h3>
            <p className="text-xs text-stone-600">
              {t.subtitle}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          {!isModal && (
            <button
              type="button"
              onClick={() => setIsCollapsed(!isCollapsed)}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#FAF7F2] transition-colors cursor-pointer"
              title={isCollapsed ? 'Aufklappen' : 'Einklappen'}
            >
              {isCollapsed ? <ChevronDown className="w-4 h-4" /> : <ChevronUp className="w-4 h-4" />}
            </button>
          )}
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 rounded-lg text-stone-400 hover:text-stone-700 hover:bg-[#FAF7F2] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </div>

      {!isCollapsed && (
        <div className="space-y-4 pt-1">
          {/* Phase Tabs */}
          <div className="grid grid-cols-3 gap-2 p-1 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8]/60">
            <button
              type="button"
              onClick={() => setActiveWorkflow('morning')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                activeWorkflow === 'morning'
                  ? 'bg-white text-[#2E4736] shadow-xs border border-[#BFD4C3]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Sun className="w-3.5 h-3.5 text-amber-600" />
              <span>{t.morningTitle}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveWorkflow('day')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                activeWorkflow === 'day'
                  ? 'bg-white text-[#2E4736] shadow-xs border border-[#BFD4C3]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Target className="w-3.5 h-3.5 text-emerald-700" />
              <span>{t.dayTitle}</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveWorkflow('evening')}
              className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex flex-col sm:flex-row items-center justify-center gap-1.5 cursor-pointer ${
                activeWorkflow === 'evening'
                  ? 'bg-white text-[#2E4736] shadow-xs border border-[#BFD4C3]'
                  : 'text-stone-600 hover:text-stone-900'
              }`}
            >
              <Moon className="w-3.5 h-3.5 text-indigo-700" />
              <span>{t.eveningTitle}</span>
            </button>
          </div>

          {/* Tab 1: Morgen */}
          {activeWorkflow === 'morning' && (
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8]/70 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1C261F] flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-600" />
                  <span>
                    {isDe
                      ? 'Schritt 1: Morgen-Ausrichtung (In 2 Minuten)'
                      : 'Step 1: Morning Grounding (2 Minutes)'}
                  </span>
                </span>
                <span className="text-[10px] text-stone-500 font-medium bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]">
                  {t.morningTime}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
                <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-1">
                  <div className="font-bold text-[#2E4736] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center text-[10px] font-bold">1</span>
                    <span>{isDe ? 'Check-in' : 'Check-in'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Klicke auf Energie & Bereitschaft. Nimm dein inneres Wetter wahr.'
                      : 'Tap your energy & readiness slider. Notice your inner weather without judging.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-1">
                  <div className="font-bold text-[#2E4736] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center text-[10px] font-bold">2</span>
                    <span>{isDe ? 'Tagesimpuls' : 'Daily Impulse'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Lies den heutigen Reset- oder Kompass-Impuls. Ein kurzer Gedanke für den Tag.'
                      : 'Read the day’s Reset or Compass impulse. A brief orienting anchor.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-1">
                  <div className="font-bold text-[#2E4736] flex items-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center text-[10px] font-bold">3</span>
                    <span>{isDe ? 'Ein Kernschritt' : 'One Key Step'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Definiere den wichtigsten Hebel für heute (Things 3 Prinzip). Mehr braucht es nicht.'
                      : 'Define the single most important lever for today (Things 3 clarity). That’s enough.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 2: Tag */}
          {activeWorkflow === 'day' && (
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8]/70 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1C261F] flex items-center gap-2">
                  <Target className="w-4 h-4 text-emerald-700" />
                  <span>
                    {isDe
                      ? 'Schritt 2: Wirksamkeit & Monotasking'
                      : 'Step 2: Focused Action & Monotasking'}
                  </span>
                </span>
                <span className="text-[10px] text-stone-500 font-medium bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]">
                  {t.dayTime}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 text-xs">
                <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-1">
                  <div className="font-bold text-[#2E4736] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>{isDe ? 'Fokus auf den Kernschritt' : 'Focus on the Key Step'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Nutze bei Bedarf den integrierten Fokus-Timer (25 Min). Eine einzige Sache zu Ende bringen.'
                      : 'Use the built-in focus timer (25 min) if helpful. Finish one single thing cleanly.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-1">
                  <div className="font-bold text-[#2E4736] flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E4736]" />
                    <span>{isDe ? 'Routinen abhaken' : 'Check Off Routines'}</span>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Kaltes Wasser, Stille oder Abstinenz: Ein Klick im Cockpit hält deinen Rhythmus sichtbar.'
                      : 'Cold water, stillness or abstinence: One tap logs your grounding rhythm.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Tab 3: Abend */}
          {activeWorkflow === 'evening' && (
            <div className="p-4 bg-[#FAF7F2] rounded-2xl border border-[#DDD6C8]/70 space-y-3 animate-in fade-in duration-200">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-[#1C261F] flex items-center gap-2">
                  <Moon className="w-4 h-4 text-indigo-700" />
                  <span>
                    {isDe
                      ? 'Schritt 3: 90-Sekunden Feierabend & Schlaffriede'
                      : 'Step 3: 90-Second Evening Closure & Rest'}
                  </span>
                </span>
                <span className="text-[10px] text-stone-500 font-medium bg-white px-2 py-0.5 rounded-full border border-[#DDD6C8]">
                  {t.eveningTime}
                </span>
              </div>

              <div className="p-3 bg-white rounded-xl border border-[#DDD6C8] space-y-2 text-xs">
                <div className="font-bold text-stone-800">
                  {isDe ? 'Die 4 Abschluss-Impulse:' : 'The 4 Closing Prompts:'}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px] text-stone-600">
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 mt-1 shrink-0" />
                    <span>{isDe ? 'Was hat heute geholfen?' : 'What helped today?'}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-600 mt-1 shrink-0" />
                    <span>{isDe ? 'Was habe ich beobachtet?' : 'What did I observe?'}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-blue-600 mt-1 shrink-0" />
                    <span>{isDe ? 'Was darf morgen einfacher sein?' : 'What can be simpler tomorrow?'}</span>
                  </div>
                  <div className="flex items-start gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#2E4736] mt-1 shrink-0" />
                    <span>{isDe ? 'Impuls: Beibehalten, anpassen oder pausieren?' : 'Decision: Keep, adapt, or pause?'}</span>
                  </div>
                </div>
                <p className="text-[10px] text-[#2E4736] font-medium pt-1 border-t border-[#DDD6C8]/60">
                  {isDe
                    ? 'Der Tag ist abgeschlossen. Dein Nervensystem darf komplett zur Ruhe kommen.'
                    : 'The loop is closed. Your nervous system is free to deeply rest.'}
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );

  if (isModal) {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-label={t.title}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/75 backdrop-blur-xs animate-in fade-in duration-200"
      >
        <div className="max-w-xl w-full">
          {content}
        </div>
      </div>
    );
  }

  return content;
};
export default RootedWorkflowGuide;
