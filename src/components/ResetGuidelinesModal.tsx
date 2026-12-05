import React, { useState } from 'react';
import { Compass, Heart, Shield, X } from 'lucide-react';
import { Language } from '../types';

interface ResetGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenKickoff?: () => void;
}

type GuidelineArea = 'minimum' | 'personal' | 'safety';

export const ResetGuidelinesModal: React.FC<ResetGuidelinesModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  onOpenKickoff,
}) => {
  const [activeArea, setActiveArea] = useState<GuidelineArea>('minimum');
  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const content: Record<GuidelineArea, { title: string; bullets: string[] }> = isDe
    ? {
        minimum: {
          title: 'Gemeinsames Minimum',
          bullets: [
            'Zehn aktive Tage in zwei Wochen; Sonntagabend ist der gemeinsame Auftakt.',
            'Morgenroutine, Abend-Check-in und Clean Shield bilden den gemeinsamen Rahmen.',
            'Gruppen-Check-ins sind freiwillig in Tiefe und Format.',
            'Kursmaterial und Arbeit sind vom Clean Shield ausgenommen; Musik ist erlaubt.',
          ],
        },
        personal: {
          title: 'Persönlicher Plan',
          bullets: [
            'Optionale Herausforderungen wählst du selbst und kannst sie anpassen.',
            'Eine sanfte Form zählt; kleine Schritte sind willkommen.',
            'Ein stiller oder verpasster Tag kostet keine XP und keinen Fortschritt.',
            'Deine eigenen Routinen und ihre Historie bleiben erhalten.',
          ],
        },
        safety: {
          title: 'Schutz / Gesundheit',
          bullets: [
            'Rooted ersetzt keine medizinische oder psychotherapeutische Behandlung.',
            'Medikamente nie selbst ändern; Entzug nur mit medizinischer Begleitung.',
            'Pausiere jederzeit; Kälte, Bewegung und Verzicht bleiben freiwillig.',
            'Keine Screenshots oder Namen; persönliche Beiträge bleiben vertraulich.',
            'Sync braucht ein Konto; optionale KI/Transkription braucht eigenen Schlüssel und Einwilligung.',
          ],
        },
      }
    : isLv
    ? {
        minimum: {
          title: 'Kopīgais minimums',
          bullets: [
            'Desmit aktīvas dienas divās nedēļās; kopīgais sākums ir svētdienas vakarā.',
            'Rīta rutīna, vakara pārskats un Tīrs vairogs veido kopīgo ietvaru.',
            'Grupas čekina dziļums un formāts ir brīvprātīgi.',
            'Darbs un kursa materiāli ir ārpus Tīra vairoga; mūzika ir atļauta.',
          ],
        },
        personal: {
          title: 'Personīgais plāns',
          bullets: [
            'Izvēlies papildu izaicinājumus pats un pielāgo tos.',
            'Saudzīga forma ir pietiekama; mazi soļi ir vērtīgi.',
            'Par izlaistu dienu nav XP vai progresa zaudējuma.',
            'Esošie ieradumi un to vēsture paliek neskarti.',
          ],
        },
        safety: {
          title: 'Drošība / veselība',
          bullets: [
            'Rooted neaizstāj medicīnisku vai psihoterapeitisku aprūpi.',
            'Nemaini zāles patstāvīgi; abstinencei vajadzīga medicīniska uzraudzība.',
            'Atpūties; aukstums, kustība un atturība ir brīvprātīgi.',
            'Bez ekrānuzņēmumiem un vārdiem; personīgais paliek konfidenciāls.',
            'Sinhronizācijai vajag kontu; izvēles MI/diktāts prasa atslēgu un piekrišanu.',
          ],
        },
      }
    : {
        minimum: {
          title: 'Shared minimum',
          bullets: [
            'Ten active days over two weeks; the shared kickoff is Sunday evening.',
            'Morning routine, evening check-in, and Clean Shield form the shared frame.',
            'Group check-ins are voluntary in depth and format.',
            'Work and course material are exempt from Clean Shield; music is allowed.',
          ],
        },
        personal: {
          title: 'Personal plan',
          bullets: [
            'Choose optional challenges yourself and adjust them as needed.',
            'A gentle version counts; small steps are welcome.',
            'A missed or quiet day costs no XP or progress.',
            'Your existing routines and their history remain intact.',
          ],
        },
        safety: {
          title: 'Safety / health',
          bullets: [
            'Rooted does not replace medical or psychotherapeutic care.',
            'Never change medication yourself; withdrawal needs medical supervision.',
            'Pause as needed; cold exposure, movement, and abstinence are voluntary.',
            'No screenshots or names; keep personal contributions confidential.',
            'Sync needs a configured account; optional AI/transcription needs a key and consent.',
          ],
        },
      };

  const labels: Record<GuidelineArea, string> = {
    minimum: isDe ? 'Gemeinsames Minimum' : isLv ? 'Kopīgais minimums' : 'Shared minimum',
    personal: isDe ? 'Persönlicher Plan' : isLv ? 'Personīgais plāns' : 'Personal plan',
    safety: isDe ? 'Schutz / Gesundheit' : isLv ? 'Drošība / veselība' : 'Safety / health',
  };
  const icons = { minimum: Compass, personal: Heart, safety: Shield };
  const ActiveIcon = icons[activeArea];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Reset verstehen"
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 p-0 backdrop-blur-sm sm:items-center sm:p-4"
    >
      <div className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] shadow-2xl sm:rounded-3xl">
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <div>
            <h2 className="font-serif text-base font-bold text-[var(--text-main)]">
              {isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isDe ? 'Gemeinsamer Rahmen, dein Plan, Schutz' : isLv ? 'Kopīgais ietvars, tavs plāns, drošība' : 'Shared frame, your plan, safety'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close'}
            className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        <nav className="grid grid-cols-3 gap-1 border-b border-[var(--border-subtle)] px-3 py-2">
          {(Object.keys(labels) as GuidelineArea[]).map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => setActiveArea(area)}
              aria-current={activeArea === area ? 'page' : undefined}
              className={`rounded-lg px-2 py-2 text-xs font-medium ${
                activeArea === area
                  ? 'bg-[var(--accent)] text-[var(--accent-text)]'
                  : 'bg-[var(--bg-muted)] text-[var(--text-muted)]'
              }`}
            >
              {labels[area]}
            </button>
          ))}
        </nav>

        <main className="flex-1 space-y-3 overflow-y-auto p-4">
          <h3 className="flex items-center gap-2 font-serif text-base font-semibold text-[var(--text-main)]">
            <ActiveIcon className="h-4 w-4 text-[var(--accent)]" />
            {content[activeArea].title}
          </h3>
          <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-muted)]">
            {content[activeArea].bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
          </ul>
        </main>

        <footer className="flex justify-end gap-2 border-t border-[var(--border-subtle)] p-3">
          {onOpenKickoff && (
            <button
              type="button"
              onClick={onOpenKickoff}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)]"
            >
              {isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset'}
            </button>
          )}
        </footer>
      </div>
    </div>
  );
};
