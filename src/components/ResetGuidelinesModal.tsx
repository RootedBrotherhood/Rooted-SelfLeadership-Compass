import React, { useState } from 'react';
import { Info, X } from 'lucide-react';
import { Language } from '../types';
import { ResetOverview } from './ResetOverview';
import { RootedSheet } from './RootedSheet';

interface ResetGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenKickoff?: () => void;
}

type GuidelineArea = 'overview' | 'minimum' | 'personal' | 'safety';
type DetailArea = Exclude<GuidelineArea, 'overview'>;

export const ResetGuidelinesModal: React.FC<ResetGuidelinesModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  onOpenKickoff,
}) => {
  const [activeArea, setActiveArea] = useState<GuidelineArea>('overview');
  const [detail, setDetail] = useState<{ title: string; text: string } | null>(null);
  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const content: Record<DetailArea, { title: string; bullets: string[] }> = isDe
    ? {
        minimum: {
          title: 'Gemeinsames Minimum',
          bullets: [
            'Zehn aktive Tage in zwei Wochen; Sonntag ist der gemeinsame Auftakt.',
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
            'Desmit aktīvas dienas divās nedēļās; kopīgais sākums ir svētdien.',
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
            'Ten active days over two weeks; the shared kickoff is Sunday.',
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
    overview: isDe ? 'Ablauf' : isLv ? 'Norise' : 'Overview',
    minimum: isDe ? 'Gemeinsames Minimum' : isLv ? 'Kopīgais minimums' : 'Shared minimum',
    personal: isDe ? 'Persönlicher Plan' : isLv ? 'Personīgais plāns' : 'Personal plan',
    safety: isDe ? 'Schutz / Gesundheit' : isLv ? 'Drošība / veselība' : 'Safety / health',
  };
  const bulletTitles: Record<DetailArea, string[]> = isDe
    ? {
        minimum: ['Zwei Wochen', 'Gemeinsamer Rahmen', 'Gruppen-Check-in', 'Clean Shield'],
        personal: ['Herausforderungen', 'Sanfte Schritte', 'Verpasste Tage', 'Deine Routinen'],
        safety: ['Medizinische Begleitung', 'Medikamente und Entzug', 'Freiwilligkeit', 'Vertraulichkeit', 'Sync und KI'],
      }
    : isLv
    ? {
        minimum: ['Divas nedēļas', 'Kopīgais ietvars', 'Grupas čekins', 'Tīrs vairogs'],
        personal: ['Izaicinājumi', 'Saudzīgi soļi', 'Izlaistas dienas', 'Tavi ieradumi'],
        safety: ['Medicīniskā aprūpe', 'Zāles un abstinence', 'Brīvprātība', 'Konfidencialitāte', 'Sinhronizācija un MI'],
      }
    : {
        minimum: ['Two weeks', 'Shared frame', 'Group check-in', 'Clean Shield'],
        personal: ['Challenges', 'Gentle steps', 'Missed days', 'Your routines'],
        safety: ['Medical care', 'Medication and withdrawal', 'Choice', 'Confidentiality', 'Sync and AI'],
      };

  return (
    <RootedSheet ariaLabel={isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset'} onClose={onClose}>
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

        <nav className="grid grid-cols-4 gap-1 border-b border-[var(--border-subtle)] px-3 py-2">
          {(Object.keys(labels) as GuidelineArea[]).map((area) => (
            <button
              key={area}
              type="button"
              onClick={() => { setActiveArea(area); setDetail(null); }}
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
          {activeArea === 'overview' ? <ResetOverview language={language} /> : (
            <>
              <h3 className="font-serif text-base font-semibold text-[var(--text-main)]">{content[activeArea].title}</h3>
              <ul className="space-y-2 text-sm text-[var(--text-main)]">
                {content[activeArea].bullets.map((bullet, index) => {
                  const title = bulletTitles[activeArea][index];
                  return (
                    <li key={title} className="flex items-center justify-between gap-2">
                      <span>{title}</span>
                      <button
                        type="button"
                        onClick={() => setDetail({ title, text: bullet })}
                        aria-label={`${isDe ? 'Info' : isLv ? 'Informācija' : 'Info'}: ${title}`}
                        className="rounded-lg p-2 text-[var(--accent)] hover:bg-[var(--bg-muted)]"
                      >
                        <Info className="h-4 w-4" />
                      </button>
                    </li>
                  );
                })}
              </ul>
            </>
          )}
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
      {detail && (
        <div role="dialog" aria-modal="true" aria-label={detail.title} className="fixed inset-0 z-[60] flex items-end justify-center bg-black/50 sm:items-center sm:p-4">
          <div className="w-full max-w-xl rounded-t-3xl border border-[var(--border-subtle)] bg-[var(--bg-app)] p-4 sm:rounded-3xl">
            <div className="flex items-center justify-between gap-2">
              <h3 className="font-serif font-semibold text-[var(--text-main)]">{detail.title}</h3>
              <button type="button" onClick={() => setDetail(null)} aria-label={isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close'} className="rounded-lg p-2 text-[var(--text-muted)]">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-2 text-sm text-[var(--text-muted)]">{detail.text}</p>
          </div>
        </div>
      )}
    </div>
    </RootedSheet>
  );
};
