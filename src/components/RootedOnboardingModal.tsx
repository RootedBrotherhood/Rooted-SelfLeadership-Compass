import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, X } from 'lucide-react';
import { AppMode, Language } from '../types';
import { RootedSheet } from './RootedSheet';

interface RootedOnboardingModalProps {
  isOpen: boolean;
  journey?: boolean;
  initialLanguage: Language;
  initialMode: AppMode;
  onComplete: (
    language: Language,
    mode: AppMode,
    initialTodayStep?: string,
    startReset?: boolean,
    name?: string
  ) => void;
  onClose: () => void;
}

type OnboardingStep = 'name' | 'reset' | 'today';

export const RootedOnboardingModal: React.FC<RootedOnboardingModalProps> = ({
  isOpen,
  journey = false,
  initialLanguage,
  initialMode,
  onComplete,
  onClose,
}) => {
  const [step, setStep] = useState<OnboardingStep>('name');
  const [name, setName] = useState('');
  const [startReset, setStartReset] = useState(false);
  const [todayFocus, setTodayFocus] = useState('');

  useEffect(() => {
    if (isOpen) setStep('name');
  }, [isOpen]);

  if (!isOpen) return null;

  const isDe = initialLanguage === 'de';
  const isLv = initialLanguage === 'lv';
  const copy = {
    nameTitle: isDe ? 'Wie dürfen wir dich nennen?' : isLv ? 'Kā jūs sauc?' : 'What should we call you?',
    namePlaceholder: isDe ? 'Dein Name' : isLv ? 'Jūsu vārds' : 'Your name',
    resetTitle: isDe ? 'Möchtest du jetzt mit dem Reset starten?' : isLv ? 'Vai sākt resetu tagad?' : 'Start the Reset now?',
    resetYes: isDe ? 'Jetzt starten' : isLv ? 'Sākt tagad' : 'Start now',
    resetLater: isDe ? 'Später' : isLv ? 'Vēlāk' : 'Later',
    todayTitle: isDe ? 'Was ist heute dein nächster Schritt?' : isLv ? 'Kāds ir tavs nākamais solis šodien?' : 'What is your next step today?',
    todayPlaceholder: isDe ? 'Ein kleiner Schritt genügt' : isLv ? 'Pietiek ar mazu soli' : 'One small step is enough',
    continue: isDe ? 'Weiter' : isLv ? 'Turpināt' : 'Continue',
    finish: isDe ? 'Heute beginnen' : isLv ? 'Sākt šodien' : 'Begin today',
    close: isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close',
  };
  const steps: OnboardingStep[] = journey ? ['name', 'today'] : ['name', 'reset', 'today'];
  const stepIndex = steps.indexOf(step);

  const advance = () => {
    if (step === 'name') setStep(journey ? 'today' : 'reset');
    else if (step === 'reset') setStep('today');
    else onComplete(initialLanguage, initialMode, todayFocus.trim(), startReset, name.trim());
  };

  return (
    <RootedSheet
      labelledBy="rooted-onboarding-title"
      onClose={onClose}
    >
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/50 sm:items-center sm:p-6">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="rooted-onboarding-title"
        className="flex min-h-[100dvh] w-full flex-col bg-[var(--bg-app)] p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:min-h-[min(34rem,85dvh)] sm:max-w-2xl sm:rounded-3xl sm:p-10"
      >
        <header className="flex items-center justify-between">
          <span className="text-sm text-[var(--text-muted)]">{stepIndex + 1} / {steps.length}</span>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="flex h-11 w-11 items-center justify-center rounded-full text-[var(--text-muted)] hover:bg-black/5"
          >
            <X size={20} />
          </button>
        </header>

        <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center">
          {step === 'name' && (
            <>
              <h1 id="rooted-onboarding-title" className="t-title-xl text-[var(--text-main)]">
                {copy.nameTitle}
              </h1>
              <input
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
                placeholder={copy.namePlaceholder}
                className="mt-8 w-full border-b border-[var(--border-subtle)] bg-transparent py-3 text-lg text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
              />
            </>
          )}

          {step === 'reset' && (
            <>
              <h1 id="rooted-onboarding-title" className="t-title-xl text-[var(--text-main)]">
                {copy.resetTitle}
              </h1>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  aria-pressed={startReset}
                  onClick={() => setStartReset(true)}
                  className={`rounded-2xl border p-5 text-left ${startReset ? 'border-[var(--accent)] bg-[var(--bg-accent-soft)]' : 'border-[var(--border-subtle)]'}`}
                >
                  {copy.resetYes}
                </button>
                <button
                  type="button"
                  aria-pressed={!startReset}
                  onClick={() => setStartReset(false)}
                  className={`rounded-2xl border p-5 text-left ${!startReset ? 'border-[var(--accent)] bg-[var(--bg-accent-soft)]' : 'border-[var(--border-subtle)]'}`}
                >
                  {copy.resetLater}
                </button>
              </div>
            </>
          )}

          {step === 'today' && (
            <>
              <h1 id="rooted-onboarding-title" className="t-title-xl text-[var(--text-main)]">
                {copy.todayTitle}
              </h1>
              <input
                autoFocus
                value={todayFocus}
                onChange={(event) => setTodayFocus(event.target.value)}
                placeholder={copy.todayPlaceholder}
                className="mt-8 w-full border-b border-[var(--border-subtle)] bg-transparent py-3 text-lg text-[var(--text-main)] outline-none focus:border-[var(--accent)]"
              />
            </>
          )}
        </div>

        <footer className="mx-auto flex w-full max-w-xl items-center justify-between pt-6">
          {stepIndex > 0 ? (
            <button
              type="button"
              onClick={() => setStep(steps[stepIndex - 1])}
              className="flex items-center gap-2 rounded-full px-4 py-3 text-[var(--text-main)] hover:bg-black/5"
            >
              <ArrowLeft size={18} />
              {isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back'}
            </button>
          ) : (
            <span />
          )}
          <button
            type="button"
            onClick={advance}
            className="flex items-center gap-2 rounded-full bg-[var(--accent)] px-6 py-3 font-medium text-[var(--accent-text)] hover:bg-[var(--accent-hover)]"
          >
            {step === 'today' ? copy.finish : copy.continue}
            <ArrowRight size={18} />
          </button>
        </footer>
      </section>
    </div>
    </RootedSheet>
  );
};
