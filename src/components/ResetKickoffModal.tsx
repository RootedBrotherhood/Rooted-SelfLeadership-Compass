import React, { useEffect, useRef, useState } from 'react';
import { Info } from 'lucide-react';
import { Language, Habit, Commitment, ResetCustomChallenge } from '../types';
import { canStartReset, getResetChallengeHabits, getResetCommitments, getResetHabitsForLevel } from '../utils/resetKickoff';
import { getSelectedResetChallengeIds } from '../utils/resetGame';
import { ResetChallengePicker } from './ResetChallengePicker';
import { ResetOverview } from './ResetOverview';
import { ResetGuidelinesModal } from './ResetGuidelinesModal';
import { RootedSheet } from './RootedSheet';

// OFFEN: Lasse entscheidet
const CORE_PROMISE_TEXT = {
  de: 'Gemeinsame Basis und ehrliche Selbstführung.',
  en: 'Shared basis and honest self-leadership.',
  lv: 'Kopīgā bāze un godīga pašvadība.',
};

interface ResetKickoffModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: Language;
  currentLevel?: 1 | 2;
  initialSelectedChallengeIds?: string[];
  initialCustomChallenges?: ResetCustomChallenge[];
  purpose?: 'start' | 'extend';
  onConfirmKickoff: (
    level: 1 | 2,
    habitsToApply: Habit[],
    commitmentsToApply: Commitment[],
    selectedChallengeIds: string[],
    customChallenges: ResetCustomChallenge[]
  ) => void;
}

export const ResetKickoffModal: React.FC<ResetKickoffModalProps> = ({
  isOpen,
  onClose,
  language,
  currentLevel = 1,
  initialSelectedChallengeIds,
  initialCustomChallenges,
  purpose = 'start',
  onConfirmKickoff,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedLevel, setSelectedLevel] = useState<1 | 2>(currentLevel);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => getSelectedResetChallengeIds(initialSelectedChallengeIds)
  );
  const [customChallenges, setCustomChallenges] =
    useState<ResetCustomChallenge[]>(initialCustomChallenges || []);
  const [acceptedCommitments, setAcceptedCommitments] = useState<Commitment[]>([]);
  const [acknowledgedSafety, setAcknowledgedSafety] = useState(false);
  const [infoArea, setInfoArea] = useState<'minimum' | 'safety' | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement>(null);
  const finishRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSelectedLevel(currentLevel);
    setSelectedIds(getSelectedResetChallengeIds(initialSelectedChallengeIds));
    setCustomChallenges(initialCustomChallenges || []);
    setAcceptedCommitments([]);
    setAcknowledgedSafety(false);
    setInfoArea(null);
  }, [isOpen, currentLevel, initialSelectedChallengeIds, initialCustomChallenges]);

  useEffect(() => {
    if (isOpen && !infoArea && purpose === 'start') stepHeadingRef.current?.focus();
  }, [isOpen, infoArea, purpose, step]);

  useEffect(() => {
    if (isOpen && !infoArea && purpose === 'start' && step === 4 && acceptedCommitments.length > 0) {
      if (acknowledgedSafety) finishRef.current?.focus();
      else stepHeadingRef.current?.focus();
    }
  }, [isOpen, infoArea, purpose, step, acceptedCommitments, acknowledgedSafety]);

  if (!isOpen) return null;
  if (infoArea) {
    return <ResetGuidelinesModal isOpen onClose={() => setInfoArea(null)} language={language} initialArea={infoArea} closeAsBack />;
  }

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const titles = {
    modal: isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset',
    steps: [
      '',
      isDe ? 'Dein Plan' : isLv ? 'Tavs plāns' : 'Your plan',
      isDe ? 'Wähle deine Herausforderungen' : isLv ? 'Izvēlies savus izaicinājumus' : 'Choose your challenges',
      isDe ? 'Schutz und Start' : isLv ? 'Drošība un sākums' : 'Safety and start',
    ],
    next: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    back: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    finish: isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset',
  };
  const baseLine = isDe
    ? 'Die gemeinsamen Basis-Routinen sind schon für dich drin.'
    : isLv
      ? 'Kopīgās bāzes rutīnas tev jau ir iekšā.'
      : 'The shared base routines are already in for you.';
  const promiseLead = isDe
    ? 'Das Kernversprechen ist der eine Satz für diese zehn Tage. Du kommst jeden Tag darauf zurück.'
    : isLv
      ? 'Pamata solījums ir viens teikums šīm desmit dienām. Tu katru dienu pie tā atgriezies.'
      : 'The core promise is the one sentence for these ten days. You come back to it each day.';
  const safetyText = isDe
    ? 'Ich passe den Plan an; Medikamente nicht selbst ändern, Entzug nur mit medizinischer Begleitung.'
    : isLv
    ? 'Pielāgoju plānu; zāles nemainu patstāvīgi, abstinencei vajadzīga medicīniska uzraudzība.'
    : 'I will adapt the plan; no self-directed medication changes or unsupervised withdrawal.';
  const finish = () => {
    if (!canStartReset(step, acknowledgedSafety, acceptedCommitments)) return;
    const selected = getSelectedResetChallengeIds(selectedIds);
    const challengeHabits = getResetChallengeHabits(selected, customChallenges, language);
    onConfirmKickoff(
      selectedLevel,
      [...challengeHabits,
        ...getResetHabitsForLevel(selectedLevel, language).filter(
          (habit) => !challengeHabits.some((item) => item.id === habit.id)
        )],
      acceptedCommitments,
      selected,
      customChallenges
    );
    onClose();
  };

  if (purpose === 'extend') {
    const extendTitle = isDe ? 'Optionale Routinen' : isLv ? 'Izvēles rutīnas' : 'Optional routines';
    const save = () => {
      const selected = getSelectedResetChallengeIds(selectedIds);
      const challengeHabits = getResetChallengeHabits(selected, customChallenges, language);
      onConfirmKickoff(
        selectedLevel,
        [...challengeHabits,
          ...getResetHabitsForLevel(selectedLevel, language).filter(
            (habit) => !challengeHabits.some((item) => item.id === habit.id)
          )],
        [],
        selected,
        customChallenges
      );
      onClose();
    };
    return (
      <RootedSheet
        ariaLabel={extendTitle}
        title={extendTitle}
        closeLabel={isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close'}
        onClose={onClose}
        footer={
          <button type="button" onClick={save} className="min-h-[48px] flex-1 rounded-lg bg-[var(--accent)] px-4 text-sm text-[var(--accent-text)]">
            {isDe ? 'Übernehmen' : isLv ? 'Pārņemt' : 'Save'}
          </button>
        }
      >
        <main className="space-y-4 overflow-y-auto px-[max(1rem,env(safe-area-inset-right))] py-3 pl-[max(1rem,env(safe-area-inset-left))]">
          <p className="text-sm text-[var(--text-muted)]">
            {isDe ? 'Du kannst sie jederzeit ergänzen.' : isLv ? 'Tu vari tās pievienot jebkurā laikā.' : 'You can add them at any time.'}
          </p>
          <ResetChallengePicker
            language={language}
            selectedIds={selectedIds}
            customChallenges={customChallenges}
            onChangeSelected={setSelectedIds}
            onChangeCustom={setCustomChallenges}
          />
        </main>
      </RootedSheet>
    );
  }

  return (
    <RootedSheet
      ariaLabel={titles.modal}
      title={`${step} / 4`}
      closeLabel={isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close'}
      onClose={onClose}
      footer={<>
        <button type="button" onClick={() => step === 1 ? onClose() : setStep((step - 1) as 1 | 2 | 3 | 4)} className="min-h-[48px] px-3 text-sm text-[var(--text-muted)]">{titles.back}</button>
        {step < 4 ? (
          <button type="button" onClick={() => setStep((step + 1) as 1 | 2 | 3 | 4)} className="min-h-[48px] flex-1 rounded-lg bg-[var(--accent)] px-4 text-sm text-[var(--accent-text)]">{titles.next}</button>
        ) : (
          <button ref={finishRef} type="button" onClick={finish} disabled={!canStartReset(step, acknowledgedSafety, acceptedCommitments)} className="min-h-[48px] flex-1 rounded-lg bg-[var(--accent)] px-4 text-sm text-[var(--accent-text)] disabled:opacity-50">{titles.finish}</button>
        )}
      </>}
    >
      <main className="space-y-4 overflow-y-auto px-[max(1rem,env(safe-area-inset-right))] py-3 pl-[max(1rem,env(safe-area-inset-left))]">
          {step !== 1 && <h3 ref={stepHeadingRef} tabIndex={-1} className="font-serif text-[28px] font-normal leading-tight text-[var(--text-main)]">
            {titles.steps[step - 1]}
          </h3>}
          {step === 1 && <>
            <div className="flex justify-end">
              <button type="button" onClick={() => setInfoArea('minimum')} aria-label={isDe ? 'Informationen zur gemeinsamen Basis' : isLv ? 'Informācija par kopīgo bāzi' : 'Shared basis information'} className="grid h-11 w-11 place-items-center text-[var(--accent)]"><Info className="h-5 w-5" /></button>
            </div>
            <ResetOverview language={language} headingRef={stepHeadingRef} />
          </>}
          {step === 2 && (
            <p className="text-sm text-[var(--text-main)]">{baseLine}</p>
          )}
          {step === 3 && (
            <ResetChallengePicker
              language={language}
              selectedIds={selectedIds}
              customChallenges={customChallenges}
              onChangeSelected={setSelectedIds}
              onChangeCustom={setCustomChallenges}
            />
          )}
          {step === 4 && (
            <div className="space-y-3 text-sm text-[var(--text-muted)]">
              <div className="flex items-start gap-2">
                <p className="flex-1">{isDe ? 'Keine Heilversprechen; Rooted ersetzt keine medizinische Begleitung.' : isLv ? 'Bez ārstēšanas solījumiem; Rooted neaizstāj medicīnisku aprūpi.' : 'No treatment promises; Rooted does not replace medical care.'}</p>
                <button
                  type="button"
                  onClick={() => setInfoArea('safety')}
                  aria-label={isDe ? 'Info: Schutz / Gesundheit' : isLv ? 'Informācija: Drošība / veselība' : 'Info: Safety / health'}
                  className="grid h-11 w-11 shrink-0 place-items-center text-[var(--accent)]"
                >
                  <Info className="h-5 w-5" />
                </button>
              </div>
              <p>{isDe ? 'Bestehende Routinen bleiben erhalten.' : isLv ? 'Esošie ieradumi paliek neskarti.' : 'Existing routines remain intact.'}</p>
              <label className="flex min-h-[48px] items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                <input
                  type="checkbox"
                  checked={acknowledgedSafety}
                  onChange={(event) => setAcknowledgedSafety(event.target.checked)}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <span>{safetyText}</span>
              </label>
              <p className="text-[var(--text-main)]">{promiseLead}</p>
              <p>{CORE_PROMISE_TEXT[language]}</p>
              <button
                type="button"
                onClick={() => setAcceptedCommitments(getResetCommitments(language))}
                disabled={acceptedCommitments.length > 0}
                className="min-h-[48px] rounded-lg border border-[var(--accent)] px-3 py-2 text-[var(--text-main)] disabled:opacity-50"
              >
                {acceptedCommitments.length > 0
                  ? (isDe ? 'Kernversprechen abgegeben' : isLv ? 'Pamata solījums dots' : 'Core promise accepted')
                  : (isDe ? 'Ich gebe das Kernversprechen ab' : isLv ? 'Es dodu pamata solījumu' : 'I make the core promise')}
              </button>
            </div>
          )}
      </main>
    </RootedSheet>
  );
};
