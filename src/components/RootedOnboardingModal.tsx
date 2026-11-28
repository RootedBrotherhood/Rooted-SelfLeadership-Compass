import React, { useState } from 'react';
import {
  Check,
  ArrowRight,
  ArrowLeft,
  Minimize2,
  Maximize2,
  Sprout,
  Sparkles,
  Mail,
  Lock,
  Loader2,
  AlertCircle,
  UserCheck,
  Compass,
  Shield,
  Target,
  Repeat,
  Heart,
  CalendarCheck,
  HelpCircle,
} from 'lucide-react';
import { Language, AppMode, RootedState, SupabaseSettings } from '../types';
import {
  signUpWithEmail,
  signInWithEmail,
  downloadStateFromSupabase,
} from '../utils/supabaseClient';

interface RootedOnboardingModalProps {
  isOpen: boolean;
  initialLanguage?: Language;
  initialMode?: AppMode;
  supabaseSettings?: SupabaseSettings;
  onAuthSuccess?: (
    user: { email: string; id: string },
    downloadedState?: RootedState | null
  ) => void;
  onComplete: (language: Language, mode: AppMode, initialTodayStep?: string) => void;
  onClose?: () => void;
}

export const RootedOnboardingModal: React.FC<RootedOnboardingModalProps> = ({
  isOpen,
  initialLanguage = 'de',
  initialMode = 'minimal',
  supabaseSettings,
  onAuthSuccess,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);
  const [selectedLang, setSelectedLang] = useState<Language>(initialLanguage);
  const [selectedMode, setSelectedMode] = useState<AppMode>(initialMode);
  const [todayFocusInput, setTodayFocusInput] = useState<string>('');

  // Auth State
  const [authTab, setAuthTab] = useState<'signup' | 'login'>('signup');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [loggedInUser, setLoggedInUser] = useState<string | null>(
    supabaseSettings?.userEmail || null
  );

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
      ? 'Dein persönlicher Selbstführungs-Kompass. Wähle deine Sprache.'
      : isLv
      ? 'Tavs personīgais pašvadības kompass. Izvēlies valodu.'
      : 'Your personal self-leadership compass. Choose your language.',
    step2Title: isDe
      ? 'Dein sicherer Speicherort'
      : isLv
      ? 'Tava drošā datu krātuve'
      : 'Your Secure Storage',
    step2Subtitle: isDe
      ? 'Möchtest du deine Daten verschlüsselt in der Cloud synchronisieren oder 100% lokal bleiben?'
      : isLv
      ? 'Vai vēlies sinhronizēt datus mākonī vai palikt 100% lokāli šajā ierīcē?'
      : 'Would you like to sync across devices in the cloud or keep everything 100% local?',
    step3Title: isDe
      ? 'Die Landkarte & der Baum'
      : isLv
      ? 'Dzīves karte un koks'
      : 'The Life Map & The Tree',
    step3Subtitle: isDe
      ? 'Ein lebendiges Reflexionsmodell für deine Selbstführung – ohne Scham und ohne Druck.'
      : isLv
      ? 'Dzīvs refleksijas modelis tavai pašvadībai – bez kauna un bez spiediena.'
      : 'A living reflection model for self-leadership – with no shame and no pressure.',
    step4Title: isDe
      ? 'Was dich in der App erwartet'
      : isLv
      ? 'Kas tevi sagaida lietotnē'
      : 'What Awaits You in the App',
    step4Subtitle: isDe
      ? 'Fünf echte, klar aufeinander abgestimmte Bereiche für deinen Alltag.'
      : isLv
      ? 'Piecas skaidras jomas tavai ikdienas skaidrībai.'
      : 'Five clear, interconnected areas designed for your real life.',
    step5Title: isDe
      ? 'Dein erster Schritt & Modus'
      : isLv
      ? 'Tavs pirmais solis un režīms'
      : 'Your First Step & Mode',
    step5Subtitle: isDe
      ? 'Beginne mit einer kleinen machbaren Handlung und wähle dein Tempo.'
      : isLv
      ? 'Sāc ar vienu mazu, reālu soli un izvēlies savu ritmu.'
      : 'Start with one manageable action and choose your focus.',
    btnNext: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    btnBack: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    btnStart: isDe ? 'Reise beginnen' : isLv ? 'Sākt ceļojumu' : 'Begin Journey',
    skip: isDe ? 'Überspringen' : isLv ? 'Izlaist' : 'Skip',
    guestBtn: isDe
      ? 'Als Gast fortfahren (lokal & ohne Account)'
      : isLv
      ? 'Turpināt kā viesis (lokāli bez konta)'
      : 'Continue as guest (local only, no account)',
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);

    const cleanEmail = email.trim();
    if (!cleanEmail || !cleanEmail.includes('@')) {
      setAuthError(isDe ? 'Bitte gib eine gültige E-Mail-Adresse ein.' : 'Please enter a valid email.');
      return;
    }
    if (!password || password.length < 6) {
      setAuthError(isDe ? 'Das Passwort muss mindestens 6 Zeichen lang sein.' : 'Password must be at least 6 characters.');
      return;
    }

    setAuthLoading(true);

    try {
      if (authTab === 'signup') {
        const res = await signUpWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setAuthError(res.message || 'Registrierung fehlgeschlagen.');
          setAuthLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setLoggedInUser(cleanEmail);
        if (onAuthSuccess) {
          onAuthSuccess({ email: cleanEmail, id: userId }, null);
        }
        setStep(3);
      } else {
        const res = await signInWithEmail(cleanEmail, password, supabaseSettings);
        if (!res.success) {
          setAuthError(res.message || 'Anmeldung fehlgeschlagen.');
          setAuthLoading(false);
          return;
        }

        const userId = res.user?.id || `user_${cleanEmail.replace(/[^a-zA-Z0-9]/g, '_')}`;
        setLoggedInUser(cleanEmail);

        // Vorhandene Cloud-Daten laden
        const syncKey = `user_${userId}`;
        let dlState: RootedState | null = null;
        try {
          const dlRes = await downloadStateFromSupabase(syncKey, supabaseSettings);
          if (dlRes.success && dlRes.state) {
            dlState = dlRes.state;
          }
        } catch {}

        if (onAuthSuccess) {
          onAuthSuccess({ email: cleanEmail, id: userId }, dlState);
        }
        setStep(3);
      }
    } catch (err: any) {
      setAuthError(err.message || 'Ein unerwarteter Fehler ist aufgetreten.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleFinish = () => {
    onComplete(selectedLang, selectedMode, todayFocusInput);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-[#1C261F]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="bg-[#FAF7F2] border border-[#DDD6C8] rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Progress & Header */}
        <div className="px-5 sm:px-6 pt-5 pb-3.5 border-b border-[#DDD6C8]/60 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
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
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 rounded-full transition-all duration-300 ${
                  s === step ? 'w-5 bg-[#2E4736]' : s < step ? 'w-2.5 bg-[#BFD4C3]' : 'w-1.5 bg-[#DDD6C8]'
                }`}
              />
            ))}
            {onClose && (
              <button
                type="button"
                onClick={onClose}
                className="ml-2 text-xs text-stone-600 hover:text-stone-800 underline cursor-pointer"
              >
                {t.skip}
              </button>
            )}
          </div>
        </div>

        {/* Content Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-5 flex-1">
          {/* STEP 1: Sprache wählen & Ankommen */}
          {step === 1 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-[#EAF0EB] text-[#2E4736] rounded-full text-[11px] font-semibold">
                  <Compass className="w-3.5 h-3.5" />
                  <span>Game of Life — 7-Tage-Test</span>
                </div>
                <h2 className="text-xl font-bold font-serif text-[#1C261F] pt-1">
                  {t.step1Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed max-w-sm mx-auto">
                  {t.step1Subtitle}
                </p>
              </div>

              <div className="space-y-2 pt-1">
                {[
                  {
                    code: 'de' as const,
                    name: 'Deutsch',
                    flag: '🇩🇪',
                    desc: 'Verwurzelte Klarheit, täglicher Fokus & Selbstführung',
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
                      className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer flex items-center justify-between ${
                        isSelected
                          ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                          : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3] hover:bg-[#FAF7F2]'
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-2xl">{lang.flag}</span>
                        <div>
                          <div className="text-sm font-bold text-[#1C261F]">
                            {lang.name}
                          </div>
                          <div className="text-[11px] text-stone-600">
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

              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 leading-relaxed text-center">
                {isDe
                  ? '„Es geht nicht darum, mehr Zeit in der App zu verbringen – sondern sich im echten Leben mit dem zu verbinden, was zählt.“'
                  : isLv
                  ? '„Mērķis nav pavadīt vairāk laika lietotnē, bet gan reālajā dzīvē saistīties ar to, kas patiešām svarīgs.“'
                  : '"The point is not to spend more time in the app – it is to remember what matters and act in real life."'}
              </div>
            </div>
          )}

          {/* STEP 2: Account & Cloud-Sync vs Gast */}
          {step === 2 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step2Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step2Subtitle}
                </p>
              </div>

              {loggedInUser ? (
                <div className="p-4 bg-white rounded-2xl border border-[#DDD6C8] space-y-2.5 text-center">
                  <div className="w-10 h-10 rounded-full bg-[#EAF0EB] text-[#2E4736] flex items-center justify-center mx-auto">
                    <UserCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-bold text-[#1C261F]">
                      {isDe ? 'Bereits angemeldet' : 'Signed In'}
                    </h4>
                    <p className="text-xs text-emerald-800 font-medium mt-0.5">
                      {loggedInUser}
                    </p>
                  </div>
                  <p className="text-[11px] text-stone-500">
                    {isDe
                      ? 'Deine Daten werden automatisch isoliert in deinem Account synchronisiert.'
                      : 'Your data is automatically synced to your isolated account.'}
                  </p>
                </div>
              ) : (
                <div className="space-y-3.5">
                  <div className="p-1 bg-[#EDE8DE] rounded-xl flex">
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('signup');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        authTab === 'signup'
                          ? 'bg-white text-[#1C261F] shadow-xs'
                          : 'text-stone-600'
                      }`}
                    >
                      {isDe ? 'Account erstellen' : 'Sign Up'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setAuthTab('login');
                        setAuthError(null);
                      }}
                      className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                        authTab === 'login'
                          ? 'bg-white text-[#1C261F] shadow-xs'
                          : 'text-stone-600'
                      }`}
                    >
                      {isDe ? 'Einloggen' : 'Log In'}
                    </button>
                  </div>

                  <form onSubmit={handleAuthSubmit} className="space-y-2.5">
                    {authError && (
                      <div className="p-2.5 bg-red-50 border border-red-200 text-red-800 rounded-xl text-xs flex items-center gap-2">
                        <AlertCircle className="w-4 h-4 shrink-0 text-red-600" />
                        <span>{authError}</span>
                      </div>
                    )}

                    <div>
                      <div className="relative">
                        <Mail className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="email"
                          required
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="deine.email@beispiel.de"
                          className="w-full pl-9 pr-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                        />
                      </div>
                    </div>

                    <div>
                      <div className="relative">
                        <Lock className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                        <input
                          type="password"
                          required
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Passwort (min. 6 Zeichen)"
                          className="w-full pl-9 pr-3 py-2 bg-white border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                        />
                      </div>
                    </div>

                    <button
                      type="submit"
                      disabled={authLoading}
                      className="w-full py-2.5 bg-[#2E4736] hover:bg-[#203626] text-white text-xs font-bold rounded-xl shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
                    >
                      {authLoading ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <span>{authTab === 'signup' ? (isDe ? 'Account erstellen & weiter' : 'Create & Continue') : (isDe ? 'Anmelden & weiter' : 'Log In & Continue')}</span>
                      )}
                    </button>
                  </form>

                  <div className="text-center pt-1.5 border-t border-[#DDD6C8]/60">
                    <button
                      type="button"
                      onClick={() => setStep(3)}
                      className="text-xs text-stone-600 hover:text-stone-900 underline cursor-pointer"
                    >
                      {t.guestBtn}
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* STEP 3: Die Landkarte & der Baum (Reflexionsmodell ohne Pathologisierung) */}
          {step === 3 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step3Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step3Subtitle}
                </p>
              </div>

              <div className="space-y-2.5">
                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-amber-50 text-amber-800 shrink-0">
                    <Shield className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '1. Wurzeln (State & Identität)' : '1. Roots (State & Identity)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Wer bin ich, wenn der Sturm tobt? Deine 3 Kernwerte und Commitments, die dich am Boden halten.'
                        : 'Who am I in the storm? Your values and foundational commitments.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-emerald-50 text-emerald-800 shrink-0">
                    <Repeat className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '2. Stamm (Pattern & Rhythmus)' : '2. Trunk (Patterns & Routines)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Deine tägliche Beständigkeit: Morgen-Erdung, gesunde Gewohnheiten und bewusster Abend-Rückblick.'
                        : 'Your daily cadence: morning grounding, healthy routines, and evening reflection.'}
                    </p>
                  </div>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8] flex items-start gap-3">
                  <div className="p-2 rounded-xl bg-blue-50 text-blue-800 shrink-0">
                    <Target className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? '3. Krone (Direction & Vision)' : '3. Crown (Direction & Goals)'}
                    </h4>
                    <p className="text-[11px] text-stone-600 leading-relaxed mt-0.5">
                      {isDe
                        ? 'Wohin wächst du? Dein Buch, Brotherhood, YouTube und echte Selbstfürsorge.'
                        : 'Where are you growing? Your book, brotherhood, creative work, and true self-care.'}
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-3 bg-[#EAF0EB]/80 border border-[#BFD4C3] rounded-2xl text-[11px] text-[#203626] leading-relaxed">
                <span className="font-bold block mb-0.5">
                  {isDe ? '🌿 Das Rooted-Versprechen:' : '🌿 The Rooted Promise:'}
                </span>
                {isDe
                  ? 'Der Baum ist kein diagnostischer Test und keine Bestrafung. Wenn du einen Tag verpasst, bricht nichts zusammen. Es zählt nur deine sanfte Rückkehr ohne Scham.'
                  : 'The tree is not a clinical test. If you miss a day, nothing breaks. All that matters is a gentle return without guilt.'}
              </div>
            </div>
          )}

          {/* STEP 4: Die echten Bereiche der App */}
          {step === 4 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step4Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step4Subtitle}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <CalendarCheck className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Heute (Tagesfokus)' : 'Today (Focus)'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Der wichtigste Kernschritt des Tages, 3 Non-Negotiables und sanfter Check-in.'
                      : 'Today’s main focus step, 3 non-negotiables, and gentle check-in.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Shield className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Commitments' : 'Commitments'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Buch, YouTube, Männer & Ich-Zeit – mit Mini-Versionen für schwere Tage.'
                      : 'Book, YouTube, Men & Self-time – with mini versions for tough days.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Repeat className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Routinen' : 'Habits'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Morgen- und Abendabläufe für Körper, Geist und mentale Klarheit.'
                      : 'Morning & evening routines for body, mind, and calm focus.'}
                  </p>
                </div>

                <div className="p-3 bg-white rounded-2xl border border-[#DDD6C8]">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="p-1 rounded-lg bg-stone-100 text-[#2E4736]">
                      <Sprout className="w-3.5 h-3.5" />
                    </span>
                    <h4 className="text-xs font-bold text-[#1C261F]">
                      {isDe ? 'Vision & Identität' : 'Vision & Tree'}
                    </h4>
                  </div>
                  <p className="text-[11px] text-stone-600 leading-snug">
                    {isDe
                      ? 'Dein Vision-Ankerbild und der mitwachsende Lebensbaum.'
                      : 'Your anchor image, identity values, and growing tree.'}
                  </p>
                </div>
              </div>

              <div className="p-3 bg-[#EDE8DE]/70 rounded-2xl border border-[#DDD6C8]/80 text-[11px] text-stone-600 text-center">
                {isDe
                  ? 'Alle Bereiche sind bereits mit deinen persönlichen Daten vorbefüllt und jederzeit anpassbar.'
                  : 'All areas are preloaded with your personal foundation and fully editable.'}
              </div>
            </div>
          )}

          {/* STEP 5: Erster Schritt & Einstiegsmodus */}
          {step === 5 && (
            <div className="space-y-4 animate-in fade-in slide-in-from-right-4 duration-200">
              <div className="text-center space-y-1.5">
                <h2 className="text-xl font-bold font-serif text-[#1C261F]">
                  {t.step5Title}
                </h2>
                <p className="text-xs text-stone-600 leading-relaxed">
                  {t.step5Subtitle}
                </p>
              </div>

              {/* Optional: Erste konkrete Handlung heute */}
              <div className="p-3.5 bg-white rounded-2xl border border-[#DDD6C8] space-y-2">
                <label className="text-xs font-bold text-[#1C261F] block">
                  {isDe
                    ? 'Was ist heute dein wichtigster Fokus-Schritt? (Optional)'
                    : isLv
                    ? 'Kas šodien ir tavs svarīgākais fokusa solis? (Neobligāti)'
                    : 'What is your single most important step today? (Optional)'}
                </label>
                <input
                  type="text"
                  value={todayFocusInput}
                  onChange={(e) => setTodayFocusInput(e.target.value)}
                  placeholder={
                    isDe
                      ? 'z. B. 1 Seite im Buch schreiben oder 10 Min durchatmen...'
                      : 'e.g. Write 1 page or take a 10 min mindful walk...'
                  }
                  className="w-full px-3 py-2 bg-[#FAF7F2] border border-[#DDD6C8] rounded-xl text-xs text-[#1C261F] focus:outline-hidden focus:border-[#2E4736]"
                />
                <span className="text-[10px] text-stone-500 block">
                  {isDe
                    ? 'Dieser Schritt erscheint direkt auf deiner heutigen Startseite.'
                    : 'This step will appear directly on your daily home screen.'}
                </span>
              </div>

              {/* Modus-Auswahl */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="button"
                  onClick={() => setSelectedMode('minimal')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    selectedMode === 'minimal'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-[#2E4736] text-white">
                        <Minimize2 className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1C261F]">
                          {isDe ? 'Minimalistischer Fokus' : 'Minimalist Focus'}
                        </div>
                        <span className="text-[9px] uppercase font-bold tracking-wider text-emerald-800 bg-emerald-100 px-2 py-0.5 rounded-full inline-block mt-0.5">
                          {isDe ? 'Empfohlen für 7 Tage' : 'Recommended for 7 days'}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center border mt-1 ${
                        selectedMode === 'minimal'
                          ? 'bg-[#2E4736] border-[#2E4736] text-white'
                          : 'border-stone-300'
                      }`}
                    >
                      {selectedMode === 'minimal' && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600 mt-2 leading-relaxed">
                    {isDe
                      ? 'Reiner Fokus auf 3 Prioritäten, Tages-Kernschritt und sanften Abendrückblick. Weniger als 2 Minuten am Tag.'
                      : 'Clean focus on 3 priorities, daily main action, and peaceful evening review.'}
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedMode('dashboard')}
                  className={`w-full text-left p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    selectedMode === 'dashboard'
                      ? 'border-[#2E4736] bg-[#EAF0EB]/90 shadow-xs'
                      : 'border-[#DDD6C8] bg-white hover:border-[#BFD4C3]'
                  }`}
                >
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-2">
                      <span className="p-1.5 rounded-lg bg-[#EDE8DE] text-[#2E4736]">
                        <Maximize2 className="w-3.5 h-3.5" />
                      </span>
                      <div>
                        <div className="text-xs font-bold text-[#1C261F]">
                          {isDe ? 'Vollständiges Dashboard' : 'Full Dashboard'}
                        </div>
                        <span className="text-[10px] text-stone-500 block">
                          {isDe ? 'Komplettes System' : 'Full system'}
                        </span>
                      </div>
                    </div>
                    <div
                      className={`w-4 h-4 rounded-full flex items-center justify-center border mt-1 ${
                        selectedMode === 'dashboard'
                          ? 'bg-[#2E4736] border-[#2E4736] text-white'
                          : 'border-stone-300'
                      }`}
                    >
                      {selectedMode === 'dashboard' && <Check className="w-3 h-3" />}
                    </div>
                  </div>
                  <p className="text-[11px] text-stone-600 mt-2 leading-relaxed">
                    {isDe
                      ? 'Zugriff auf alle Reiter: Zeitleiste, Vision Board, Routinen-Raster, Baum und Ziele.'
                      : 'Access to timeline, Vision Board, habits matrix, tree, and goals.'}
                  </p>
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer Navigation */}
        <div className="p-4 bg-[#EDE8DE]/40 border-t border-[#DDD6C8] flex items-center justify-between shrink-0">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5)}
              className="px-3.5 py-2 rounded-xl border border-[#DDD6C8] bg-white hover:bg-[#FAF7F2] text-xs font-semibold text-stone-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{t.btnBack}</span>
            </button>
          ) : (
            <div />
          )}

          {step < 5 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5)}
              className="px-4 py-2 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-1.5 shadow-xs transition-all cursor-pointer ml-auto"
            >
              <span>{t.btnNext}</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="px-5 py-2.5 rounded-xl bg-[#2E4736] hover:bg-[#24382B] text-white text-xs font-bold flex items-center gap-2 shadow-md transition-all cursor-pointer ml-auto"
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
