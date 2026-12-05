import React, { useEffect, useState } from 'react';
import { ArrowLeft, ArrowRight, Flame } from 'lucide-react';
import { Language, Habit, Commitment, ResetCustomChallenge } from '../types';
import { getResetChallengeHabits, getResetCommitments } from '../utils/resetKickoff';
import { getSelectedResetChallengeIds } from '../utils/resetGame';
import { ResetChallengePicker } from './ResetChallengePicker';
import { RootedSheet } from './RootedSheet';

interface ResetKickoffModalProps {
  isOpen: boolean;
  onClose: () => void;
  canCancel: boolean;
  language: Language;
  currentLevel?: 1 | 2;
  initialSelectedChallengeIds?: string[];
  initialCustomChallenges?: ResetCustomChallenge[];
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
  canCancel,
  language,
  currentLevel = 1,
  initialSelectedChallengeIds,
  initialCustomChallenges,
  onConfirmKickoff,
}) => {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [selectedIds, setSelectedIds] = useState<string[]>(
    () => getSelectedResetChallengeIds(initialSelectedChallengeIds)
  );
  const [customChallenges, setCustomChallenges] =
    useState<ResetCustomChallenge[]>(initialCustomChallenges || []);
  const [includeCommitment, setIncludeCommitment] = useState(true);
  const [acknowledgedSafety, setAcknowledgedSafety] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    setStep(1);
    setSelectedIds(getSelectedResetChallengeIds(initialSelectedChallengeIds));
    setCustomChallenges(initialCustomChallenges || []);
    setIncludeCommitment(true);
    setAcknowledgedSafety(false);
  }, [isOpen, initialSelectedChallengeIds, initialCustomChallenges]);

  useEffect(() => {
    if (!isOpen || canCancel) return;
    const preventEscapeClose = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
      }
    };
    document.addEventListener('keydown', preventEscapeClose, true);
    return () => document.removeEventListener('keydown', preventEscapeClose, true);
  }, [isOpen, canCancel]);

  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const commitments = getResetCommitments(language);
  const titles = {
    modal: isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset',
    subtitle: isDe ? 'Zehn Tage. Dein Rhythmus.' : isLv ? 'Desmit dienas. Tavā ritmā.' : 'Ten days. Your rhythm.',
    steps: [
      isDe ? 'Gemeinsames Minimum' : isLv ? 'Kopīgais minimums' : 'Shared minimum',
      isDe ? 'Wähle deine Herausforderungen' : isLv ? 'Izvēlies savus izaicinājumus' : 'Choose your challenges',
      isDe ? 'Schutz und Start' : isLv ? 'Drošība un sākums' : 'Safety and start',
    ],
    next: isDe ? 'Weiter' : isLv ? 'Tālāk' : 'Next',
    back: isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back',
    cancel: isDe ? 'Abbrechen' : isLv ? 'Atcelt' : 'Cancel',
    finish: isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset',
  };
  const safetyText = isDe
    ? 'Ich passe den Plan an; Medikamente nicht selbst ändern, Entzug nur mit medizinischer Begleitung.'
    : isLv
    ? 'Pielāgoju plānu; zāles nemainu patstāvīgi, abstinencei vajadzīga medicīniska uzraudzība.'
    : 'I will adapt the plan; no self-directed medication changes or unsupervised withdrawal.';
  const bullets = [
    isDe ? 'Zehn aktive Tage in zwei Wochen.' : isLv ? 'Desmit aktīvas dienas divās nedēļās.' : 'Ten active days over two weeks.',
    isDe ? 'Morgenroutine, Abend-Check-in und Clean Shield sind Pflicht.' : isLv ? 'Rīta rutīna, vakara pārskats un Tīrs vairogs ir obligāti.' : 'Morning routine, evening check-in, and Clean Shield are required.',
    isDe ? 'Workout Mo–Fr Pflicht, am Wochenende freiwillig.' : isLv ? 'Treniņš darba dienās obligāts, nedēļas nogalē brīvprātīgs.' : 'Workout required Monday–Friday, optional at weekends.',
    isDe ? 'Verpasste Tage kosten keinen Fortschritt.' : isLv ? 'Izlaistas dienas nemazina progresu.' : 'Missed days do not reduce progress.',
    isDe ? 'Bestehende Routinen und Historie bleiben erhalten.' : isLv ? 'Esošie ieradumi un vēsture paliek neskarti.' : 'Existing routines and history remain intact.',
  ];

  const finish = () => {
    if (step !== 3 || !acknowledgedSafety) return;
    const selected = getSelectedResetChallengeIds(selectedIds);
    onConfirmKickoff(
      currentLevel,
      getResetChallengeHabits(selected, customChallenges, language),
      includeCommitment ? commitments : [],
      selected,
      customChallenges
    );
    onClose();
  };

  return (
    <RootedSheet ariaLabel={titles.modal} onClose={onClose}>
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] shadow-2xl sm:rounded-3xl">
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <div className="flex items-center gap-2">
            <Flame className="h-4 w-4 text-[var(--accent)]" />
            <div>
              <h2 className="font-serif text-base font-bold text-[var(--text-main)]">{titles.modal}</h2>
              <p className="text-[11px] text-[var(--text-muted)]">{titles.subtitle}</p>
            </div>
          </div>
          {canCancel && (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-1.5 text-xs text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
            >
              {titles.cancel}
            </button>
          )}
        </header>

        <div className="flex gap-2 px-4 pt-3" aria-label={`${step} / 3`}>
          {[1, 2, 3].map((number) => (
            <span
              key={number}
              aria-current={number === step ? 'step' : undefined}
              className={`h-1.5 flex-1 rounded-full ${
                number <= step ? 'bg-[var(--accent)]' : 'bg-[var(--bg-muted)]'
              }`}
            />
          ))}
        </div>

        <main className="flex-1 space-y-3 overflow-y-auto p-4">
          <h3 className="font-serif text-lg font-semibold text-[var(--text-main)]">
            {titles.steps[step - 1]}
          </h3>
          {step === 1 && (
            <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-muted)]">
              {bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
            </ul>
          )}
          {step === 2 && (
            <ResetChallengePicker
              language={language}
              selectedIds={selectedIds}
              customChallenges={customChallenges}
              onChangeSelected={setSelectedIds}
              onChangeCustom={setCustomChallenges}
            />
          )}
          {step === 3 && (
            <div className="space-y-3 text-sm text-[var(--text-muted)]">
              <p>{isDe ? 'Keine Heilversprechen; Rooted ersetzt keine medizinische Begleitung.' : isLv ? 'Bez ārstēšanas solījumiem; Rooted neaizstāj medicīnisku aprūpi.' : 'No treatment promises; Rooted does not replace medical care.'}</p>
              <p>{isDe ? 'Bestehende Routinen bleiben erhalten.' : isLv ? 'Esošie ieradumi paliek neskarti.' : 'Existing routines remain intact.'}</p>
              <label className="flex items-start gap-2">
                <input
                  type="checkbox"
                  checked={includeCommitment}
                  onChange={(event) => setIncludeCommitment(event.target.checked)}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <span>{isDe ? 'Gemeinsames Reset-Commitment hinzufügen' : isLv ? 'Pievienot kopīgo Reset apņemšanos' : 'Add the shared Reset commitment'}</span>
              </label>
              <label className="flex items-start gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3">
                <input
                  type="checkbox"
                  checked={acknowledgedSafety}
                  onChange={(event) => setAcknowledgedSafety(event.target.checked)}
                  className="mt-0.5 accent-[var(--accent)]"
                />
                <span>{safetyText}</span>
              </label>
            </div>
          )}
        </main>

        <footer className="flex items-center justify-between border-t border-[var(--border-subtle)] p-3">
          {step > 1 ? (
            <button
              type="button"
              onClick={() => setStep((step - 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-1 rounded-lg px-3 py-2 text-xs text-[var(--text-muted)]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              {titles.back}
            </button>
          ) : canCancel ? (
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-3 py-2 text-xs text-[var(--text-muted)]"
            >
              {titles.cancel}
            </button>
          ) : <span />}
          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((step + 1) as 1 | 2 | 3)}
              className="inline-flex items-center gap-1 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)]"
            >
              {titles.next}
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          ) : (
            <button
              type="button"
              onClick={finish}
              disabled={!acknowledgedSafety}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)] disabled:opacity-50"
            >
              {titles.finish}
            </button>
          )}
        </footer>
      </div>
    </RootedSheet>
  );
};
