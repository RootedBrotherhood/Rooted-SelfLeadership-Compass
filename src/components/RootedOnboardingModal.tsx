import React, { useState } from 'react';
import {
  Check,
  Compass,
  ArrowRight,
  ArrowLeft,
  Minimize2,
  Maximize2,
  Sprout,
  Sparkles,
} from 'lucide-react';
import { Language, AppMode } from '../types';

interface RootedOnboardingModalProps {
  isOpen: boolean;
  initialLanguage?: Language;
  initialMode?: AppMode;
  onComplete: (language: Language, mode: AppMode) => void;
  onClose?: () => void;
}

export const RootedOnboardingModal: React.FC<RootedOnboardingModalProps> = ({
  isOpen,
  initialLanguage = 'de',
  initialMode = 'minimal',
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedLang, setSelectedLang] = useState<Language>(initialLanguage);
  const [selectedMode, setSelectedMode] = useState<AppMode>(initialMode);

  if (!isOpen) return null;

  const isDe = selectedLang === 'de';
  const isLv = selectedLang === 'lv';

  const t = {
    step1Title: isDe
      ? 'Willkommen bei Rooted'
      : isLv
      ? 'Laipni lūdzam Rooted'
      : 'Welcome to Rooted',
    step1Subtitle: isDe
      ? 'Wähle deine bevorzugte Sprache, um deine persönliche Reise zu beginnen.'
      : isLv
      ? 'Izvēlies valodu, lai sāktu savu personīgo ceļojumu.'
      : 'Choose your preferred language to begin your journey.',
    step2Title: isDe
      ? 'Die 4 Kernfragen der Selbstführung'
      : isLv
      ? '4 Pašvadības pamatjautājumi'
      : 'The 4 Core Questions of Self-Leadership',
    step2Subtitle: isDe
      ? 'Rooted hilft dir, täglich mit dem verbunden zu bleiben, was dir wirklich wichtig ist.'
      : isLv
      ? 'Rooted palīdz tev katru dienu palikt saiknē ar to, kas tev patiešām ir svarīgs.'
      : 'Rooted helps you stay connected every day to what truly matters to you.',
    step3Title: isDe
      ? 'Wähle deinen Einstieg'
      : isLv
      ? 'Izvēlies savu sākuma režīmu'
      : 'Choose Your Starting Experience',
    step3Subtitle: isDe
      ? 'Du kannst jederzeit zwischen beiden Ansichten wechseln.'
      : isLv
      ? 'Tu vari jebkurā brīdī pārslēgties starp abiem skatiem.'
      : 'You can switch between both views at any time.',
    btnNext: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnStart: isDe ? 'Reise beginnen' : isLv ? 'Sākt ceļojumu' : 'Begin Journey',
    skip: isDe ? 'Überspringen' : isLv ? 'Izlaist' : 'Skip',
  };

  const handleFinish = () => {
    onComplete(selectedLang, selectedMode);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Progress & Header */}
        <div className="px-6 pt-6 pb-4 border-b border-[#DDD6C8]/60 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-xl bg-[#EAF0EB] text-[#2E4736]">
              <Sprout className="w-5 h-5" />
            </span>
            <div>
              <span className="text-sm font-bold font-serif text-[#1C261F]">Rooted</span>
              <span className="text-[10px] text-stone-500 block uppercase tracking-wider">
                Self-Leadership Compass
              </span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {[1, 2, 3].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step ? 'w-6 bg-[#2E4736]' : s < step ? 'w-3 bg-[#BFD4C3]' : 'w-2 bg-[#DDD6C8]'
                }`}
              />
            ))}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="ml-3 text-xs text-stone-600 hover:text-stone-800 underline cursor-pointer"
              >
                {t.skip}
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6 flex-1">
          {/* STEP 1: Sprache wählen */}
          {step === 1 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-2">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step1Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step1Subtitle}
                </p>
              </div>

              <div className="space-y-2.5 pt-2">
                {[
                  {
                    code: 'de' as const,
                    name: 'Deutsch',
                    flag: '🇩🇪',
                    desc: 'Verwurzelte Klarheit, Fokus & Selbstführung',
                  },
                  {
                    code: 'en' as const,
                    name: 'English',
                    flag: '🇬🇧',
                    desc: 'Rooted clarity, daily focus & self-leadership',
                  },
                  {
                    code: 'lv' as const,
                    name: 'Latviešu',
                    flag: '🇱🇻',
                    desc: 'Sakņota skaidrība, ikdienas fokuss un pašvadība',
                  },
                ].map((lang) => {
                  const isSelected = selectedLang === lang.code;
                  return (
                    <button
                      key={lang.code}
                      type="button"
                      onClick={() => setSelectedLang(lang.code)}
                      className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                          : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3.5">
                        <span className="text-2xl">{lang.flag}</span>
                        <div>
                          <div className="text-sm font-bold text-[#1C261F]">
                            {lang.name}
                          </div>
                          <div className="text-xs text-stone-600">
                            {lang.desc}
                          </div>
                        </div>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-full flex items-center justify-center border transition-all ${
                          isSelected
                            ? 'bg-[#2E4736] border-[#2E4736] text-white'
                            : 'border-stone-300'
                        }`}
                      >
                        {isSelected && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </button>
                  );
                })}
              </div>

              <p className="text-[11px] text-center text-stone-600 pt-1">
                {isDe
                  ? 'Du kannst die Sprache jederzeit in den Einstellungen ändern.'
                  : isLv
                  ? 'Tu vari jebkurā laikā mainīt valodu iestatījumos.'
                  : 'You can change your language anytime in Settings.'}
              </p>
            </div>
          )}

          {/* STEP 2: Philosophie & Die 4 Fragen */}
          {step === 2 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step2Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step2Subtitle}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                {[
                  {
                    num: '1',
                    q: isDe ? 'Warum?' : isLv ? 'Kāpēc?' : 'Why?',
                    sub: isDe
                      ? 'Warum mache ich das? Was ist mir wirklich bedeutsam?'
                      : isLv
                      ? 'Kāpēc es to daru? Kas man ir patiesi nozīmīgs?'
                      : 'Why am I doing this? What is deeply meaningful to me?',
                  },
                  {
                    num: '2',
                    q: isDe ? 'Wer bin ich?' : isLv ? 'Kas es esmu?' : 'Who am I?',
                    sub: isDe
                      ? 'Welche Identität, Werte und Qualitäten möchte ich verkörpern?'
                      : isLv
                      ? 'Kādu identitāti, vērtības un īpašības es vēlos iemiesot?'
                      : 'What identity, values, and qualities do I want to embody?',
                  },
                  {
                    num: '3',
                    q: isDe ? 'Wohin gehe ich?' : isLv ? 'Kurp es eju?' : 'Where am I going?',
                    sub: isDe
                      ? 'Was ist meine Vision, und welches konkrete Ziel zählt jetzt?'
                      : isLv
                      ? 'Kāda ir mana vīzija, un kurš mērķis ir svarīgs tagad?'
                      : 'What is my vision, and which concrete goal matters right now?',
                  },
                  {
                    num: '4',
                    q: isDe ? 'Was heute?' : isLv ? 'Kas šodien?' : 'What today?',
                    sub: isDe
                      ? 'Was sind meine 3 Non-Negotiables und die nächste machbare Handlung?'
                      : isLv
                      ? 'Kādas ir manas 3 prioritātes un nākamais reālais solis?'
                      : 'What are my daily non-negotiables and the next concrete action?',
                  },
                ].map((item) => (
                  <div
                    key={item.num}
                    className="p-3 bg-white rounded-2xl border border-[#DDD6C8]/80 flex items-start gap-3"
                  >
                    <span className="w-6 h-6 rounded-xl bg-[#EDE8DE] text-[#2E4736] font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                      {item.num}
                    </span>
                    <div>
                      <h4 className="text-xs font-bold text-[#1C261F] font-serif">
                        {item.q}
                      </h4>
                      <p className="text-[11px] text-stone-600 leading-snug">
                        {item.sub}
                      </p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-3 bg-[#EAF0EB]/70 border border-[#BFD4C3] rounded-2xl text-[11px] text-[#203626] text-center font-medium">
                {isDe
                  ? 'Vision → Identität → Ziel → Commitment → Handlung → Reflexion → Rückkehr ohne Schuldgefühle'
                  : isLv
                  ? 'Vīzija → Identitāte → Mērķis → Apņemšanās → Rīcība → Refleksija → Atgriešanās'
                  : 'Vision → Identity → Goal → Commitment → Action → Reflection → Gentle Return'}
              </div>
            </div>
          )}

          {/* STEP 3: Modus wählen */}
          {step === 3 && (
            <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step3Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step3Subtitle}
                </p>
              </div>

              <div className="space-y-3 pt-1">
                {/* Modus 1: Minimalistischer Modus */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('minimal')}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedMode === 'minimal'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-xl bg-[#2E4736] text-white">
                        <Minimize2 className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[#1C261F]">
                          {isDe
                            ? 'Minimalistischer Fokus'
                            : isLv
                            ? 'Minimālais fokuss'
                            : 'Minimalist Focus'}
                        </div>
                        <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {isDe ? 'Empfohlen für 7 Tage' : isLv ? 'Ieteikts 7 dienām' : 'Recommended for 7 days'}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border mt-1 ${
                        selectedMode === 'minimal'
                          ? 'bg-[#2E4736] border-[#2E4736] text-white'
                          : 'border-stone-300'
                      }`}
                    >
                      {selectedMode === 'minimal' && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 mt-2.5 leading-relaxed">
                    {isDe
                      ? 'Konzentration auf das Wesentliche: 3 tägliche Prioritäten, machbarer Tagesplan & sanfter Abend-Rückblick.'
                      : isLv
                      ? 'Fokuss uz galveno: 3 prioritātes, dienas plāns un mierīga vakara atskats.'
                      : 'Zero clutter: 3 daily non-negotiables, focused schedule, and gentle evening review.'}
                  </p>
                </button>

                {/* Modus 2: Vollständiges Dashboard */}
                <button
                  type="button"
                  onClick={() => setSelectedMode('dashboard')}
                  className={`w-full text-left p-4 rounded-2xl border transition-all cursor-pointer ${
                    selectedMode === 'dashboard'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2.5">
                      <span className="p-2 rounded-xl bg-[#EDE8DE] text-[#2E4736]">
                        <Maximize2 className="w-4 h-4" />
                      </span>
                      <div>
                        <div className="text-sm font-bold text-[#1C261F]">
                          {isDe
                            ? 'Vollständiges Dashboard'
                            : isLv
                            ? 'Pilns panelis'
                            : 'Full Dashboard'}
                        </div>
                        <span className="text-[10px] text-stone-500 block">
                          {isDe ? 'Komplettes System' : isLv ? 'Pilna sistēma' : 'Full system'}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-5 h-5 rounded-full flex items-center justify-center border mt-1 ${
                        selectedMode === 'dashboard'
                          ? 'bg-[#2E4736] border-[#2E4736] text-white'
                          : 'border-stone-300'
                      }`}
                    >
                      {selectedMode === 'dashboard' && <Check className="w-3.5 h-3.5" />}
                    </div>
                  </div>
                  <p className="text-xs text-stone-600 mt-2.5 leading-relaxed">
                    {isDe
                      ? 'Zugriff auf Zeitleiste, Vision & Identity Board, Gewohnheits-Routinen, Identitätsbaum und Ziele.'
                      : isLv
                      ? 'Pieeja laika skalai, vīzijas dēlim, ieradumiem un koka identitātei.'
                      : 'Access to timeline, Vision & Identity Board, habits, identity tree, and goals.'}
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 bg-[#EDE8DE]/40 border-t border-[#DDD6C8] flex items-center justify-between">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="px-4 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="px-5 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-all cursor-pointer ml-auto"
            >
              <span>{t.btnNext}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer ml-auto"
            >
              <Sparkles className="w-3.5 h-3.5" />
              <span>{t.btnStart}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
