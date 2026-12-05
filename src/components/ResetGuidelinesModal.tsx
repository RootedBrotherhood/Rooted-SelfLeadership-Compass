import React, { useEffect, useRef, useState } from 'react';
import { Info, X } from 'lucide-react';
import { Language } from '../types';
import { ResetOverview } from './ResetOverview';
import { RootedSheet } from './RootedSheet';

interface ResetGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenKickoff?: () => void;
  initialArea?: 'overview' | 'minimum';
}

type GuidelineArea = 'overview' | 'minimum' | 'personal' | 'safety';
type DetailArea = Exclude<GuidelineArea, 'overview'>;

export const ResetGuidelinesModal: React.FC<ResetGuidelinesModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  onOpenKickoff,
  initialArea = 'overview',
}) => {
  const [activeArea, setActiveArea] = useState<GuidelineArea>(initialArea);
  const [detail, setDetail] = useState<{ title: string; text: string } | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const infoRef = useRef<HTMLButtonElement | null>(null);
  const infoTitleRef = useRef<string | null>(null);
  useEffect(() => {
    if (detail) closeRef.current?.focus();
    else if (infoRef.current) {
      infoRef.current.focus();
      infoRef.current = null;
      infoTitleRef.current = null;
    }
  }, [detail]);
  if (!isOpen) return null;

  const isDe = language === 'de';
  const isLv = language === 'lv';
  const content: Record<DetailArea, { title: string; bullets: string[] }> = isDe
    ? {
        minimum: {
          title: 'Gemeinsames Minimum',
          bullets: [
            '15 Minuten morgens und abends; die Form darf sanft sein.',
            'Frei schreiben; drei Seiten sind eine Empfehlung, eine kurze Seite ist möglich.',
            'Wie fühle ich mich? Wofür bin ich dankbar? Was habe ich gelernt?',
            'An aktiven Tagen in der WhatsApp-Gruppe; Tiefe und Format sind freiwillig.',
            'Keine Pornografie, privates Social-Media-Scrolling, Kurzvideos, Unterhaltungs-Streaming oder Videospiele. Arbeit und Kursmaterial sind ausgenommen; Musik ist erlaubt.',
          ],
        },
        personal: {
          title: 'Persönlicher Plan',
          bullets: [
            'Optionale Herausforderungen wählst du selbst und kannst sie anpassen.',
            'Eine sanfte Form zählt; kleine Schritte sind willkommen.',
            'Deine eigenen Routinen und ihre Historie bleiben erhalten.',
          ],
        },
        safety: {
          title: 'Schutz / Gesundheit',
          bullets: [
            'Rooted ersetzt keine medizinische oder psychotherapeutische Behandlung.',
            'Medikamente nie selbst ändern; Entzug nur mit medizinischer Begleitung.',
            'Bewegung und Kälte bleiben freiwillig; passe deinen Plan an.',
            'Du entscheidest über die Tiefe deines Gruppen-Check-ins.',
          ],
        },
      }
    : isLv
    ? {
        minimum: {
          title: 'Kopīgais minimums',
          bullets: [
            '15 minūtes no rīta un vakarā; forma drīkst būt saudzīga.',
            'Brīva rakstīšana; trīs lappuses ir ieteikums, der arī viena īsa lappuse.',
            'Kā es jūtos? Par ko esmu pateicīgs? Ko iemācījos?',
            'Aktīvajās dienās WhatsApp grupā; dziļumu un formātu izvēlies pats.',
            'Bez pornogrāfijas, privātas sociālo tīklu ritināšanas, īsvideo, izklaides straumēšanas un videospēlēm. Darbs un kursa materiāli ir izņēmums; mūzika ir atļauta.',
          ],
        },
        personal: {
          title: 'Personīgais plāns',
          bullets: [
            'Izvēlies papildu izaicinājumus pats un pielāgo tos.',
            'Saudzīga forma ir pietiekama; mazi soļi ir vērtīgi.',
            'Esošie ieradumi un to vēsture paliek neskarti.',
          ],
        },
        safety: {
          title: 'Drošība / veselība',
          bullets: [
            'Rooted neaizstāj medicīnisku vai psihoterapeitisku aprūpi.',
            'Nemaini zāles patstāvīgi; abstinencei vajadzīga medicīniska uzraudzība.',
            'Kustība un aukstums ir brīvprātīgi; pielāgo savu plānu.',
            'Tu izvēlies, cik daudz dalīties grupas čekinā.',
          ],
        },
      }
    : {
        minimum: {
          title: 'Shared minimum',
          bullets: [
            '15 minutes in the morning and evening; a gentle form is welcome.',
            'Write freely; three pages are a recommendation, one short page is welcome.',
            'How do I feel? What am I grateful for? What did I learn?',
            'On active days in the WhatsApp group; choose your depth and format.',
            'No pornography, private social media scrolling, short videos, entertainment streaming or video games. Work and course material are exempt; music is allowed.',
          ],
        },
        personal: {
          title: 'Personal plan',
          bullets: [
            'Choose optional challenges yourself and adjust them as needed.',
            'A gentle version counts; small steps are welcome.',
            'Your existing routines and their history remain intact.',
          ],
        },
        safety: {
          title: 'Safety / health',
          bullets: [
            'Rooted does not replace medical or psychotherapeutic care.',
            'Never change medication yourself; withdrawal needs medical supervision.',
            'Movement and cold exposure are optional; adapt your plan.',
            'Choose how much to share in your group check-in.',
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
        minimum: ['Meditation und Stille', 'Morning Pages', 'Abend-Rückblick', 'Gruppen-Check-in', 'Clean Shield'],
        personal: ['Herausforderungen', 'Sanfte Schritte', 'Deine Routinen'],
        safety: ['Medizinische Begleitung', 'Medikamente und Entzug', 'Freiwilligkeit', 'Teilen'],
      }
    : isLv
    ? {
        minimum: ['Meditācija un klusums', 'Rīta lappuses', 'Vakara pārskats', 'Grupas čekins', 'Tīrs vairogs'],
        personal: ['Izaicinājumi', 'Saudzīgi soļi', 'Tavi ieradumi'],
        safety: ['Medicīniskā aprūpe', 'Zāles un abstinence', 'Brīvprātība', 'Dalīšanās'],
      }
    : {
        minimum: ['Meditation and stillness', 'Morning Pages', 'Evening review', 'Group check-in', 'Clean Shield'],
        personal: ['Challenges', 'Gentle steps', 'Your routines'],
        safety: ['Medical care', 'Medication and withdrawal', 'Choice', 'Sharing'],
      };

  const close = () => {
    if (detail) {
      setDetail(null);
    } else {
      setActiveArea(initialArea);
      onClose();
    }
  };

  return (
    <RootedSheet ariaLabel={detail?.title || (isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset')} onClose={close}>
    <div>
      <div className="flex w-full flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-app)]">
        <header className="flex items-center justify-between border-b border-[var(--border-subtle)] px-4 py-3">
          <div>
            <h2 className="font-serif text-base font-bold text-[var(--text-main)]">
              {detail?.title || (isDe ? 'Reset verstehen' : isLv ? 'Izprast Reset' : 'Understand Reset')}
            </h2>
            {!detail && <p className="text-xs text-[var(--text-muted)]">
              {isDe ? 'Gemeinsamer Rahmen, dein Plan, Schutz' : isLv ? 'Kopīgais ietvars, tavs plāns, drošība' : 'Shared frame, your plan, safety'}
            </p>}
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label={detail ? (isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back') : (isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close')}
            className="rounded-lg p-2 text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
          >
            <X className="h-4 w-4" />
          </button>
        </header>

        {!detail && <nav className="grid grid-cols-4 gap-1 border-b border-[var(--border-subtle)] px-3 py-2">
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
        </nav>}

        <main className="flex-1 space-y-3 overflow-y-auto p-4">
          {detail ? <p className="text-sm text-[var(--text-muted)]">{detail.text}</p> : activeArea === 'overview' ? <ResetOverview language={language} /> : (
            <>
              <h3 className="font-serif text-base font-semibold text-[var(--text-main)]">{content[activeArea].title}</h3>
              <ul className="space-y-2 text-sm text-[var(--text-main)]">
                {content[activeArea].bullets.map((bullet, index) => {
                  const title = bulletTitles[activeArea][index];
                  return (
                    <li key={title} className="flex items-center justify-between gap-2">
                      <span>{title}</span>
                      <button
                        ref={(element) => {
                          if (element && infoTitleRef.current === title) infoRef.current = element;
                        }}
                        type="button"
                        onClick={() => {
                          infoRef.current = null;
                          infoTitleRef.current = title;
                          setDetail({ title, text: bullet });
                        }}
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
          {onOpenKickoff && !detail && (
            <button
              type="button"
              onClick={() => { setActiveArea(initialArea); onOpenKickoff(); }}
              className="rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-text)]"
            >
              {isDe ? 'Reset starten' : isLv ? 'Sākt Reset' : 'Start Reset'}
            </button>
          )}
        </footer>
      </div>
    </div>
    </RootedSheet>
  );
};
