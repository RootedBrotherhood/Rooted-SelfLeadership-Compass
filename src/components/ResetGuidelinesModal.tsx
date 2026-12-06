import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Info, X } from 'lucide-react';
import { Language } from '../types';
import { ResetOverview } from './ResetOverview';
import { RootedSheet } from './RootedSheet';

interface ResetGuidelinesModalProps {
  isOpen: boolean;
  onClose: () => void;
  language?: Language;
  onOpenKickoff?: () => void;
  initialArea?: 'overview' | 'minimum' | 'personal' | 'safety';
  closeAsBack?: boolean;
}

type GuidelineArea = 'overview' | 'minimum' | 'personal' | 'safety';
type DetailArea = Exclude<GuidelineArea, 'overview'>;

export const getResetGuidelineContent = (language: Language): Record<DetailArea, { title: string; bullets: string[] }> => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  return isDe
    ? {
        minimum: {
          title: 'Gemeinsame Basis',
          bullets: [
            '15 Minuten morgens und abends; die Form darf sanft sein.',
            'Frei schreiben; drei Seiten sind eine Empfehlung, eine kurze Seite ist möglich.',
            'Wie fühle ich mich? Wofür bin ich dankbar? Was habe ich gelernt?',
            'An aktiven Tagen in der WhatsApp-Gruppe; Tiefe und Format sind freiwillig. Videos sind freiwillig, außer dem Workout Mo–Fr.',
            'Keine Pornografie, privates Social-Media-Scrolling, Kurzvideos, Unterhaltungs-Streaming oder Videospiele. Arbeit und Kursmaterial sind ausgenommen; Musik ist erlaubt.',
          ],
        },
        personal: {
          title: 'Persönlicher Plan',
          bullets: [
            'Optionale Herausforderungen wählst du selbst und kannst sie anpassen.',
            'Eine sanfte Form zählt; kleine Schritte sind willkommen.',
            'Deine eigenen Routinen und ihre Historie bleiben erhalten. Bestehende Routinen, Notizen und dein Profil werden nicht gelöscht und nicht still überschrieben.',
            'Alles Weitere gehört in deinen persönlichen Plan und ist nicht automatisch Pflicht: weitere Verzichtspunkte (z. B. Alkohol, Zucker/Junkfood, Freizeit-Cannabis), tägliches Lesen, Buddy-Kontakt, zusätzliche Bewegung, Kälte (kalte Dusche), Digital Sunset oder weniger Koffein/Nikotin — wähle nur, was dich im Alltag trägt und gesundheitlich sicher ist.',
          ],
        },
        safety: {
          title: 'Schutz / Gesundheit',
          bullets: [
            'Rooted ersetzt keine medizinische oder psychotherapeutische Behandlung.',
            'Medikamente nie selbst ändern; Entzug nur mit medizinischer Begleitung.',
            'Kälte und zusätzliche Bewegung bleiben freiwillig. Das kurze Morgen-Workout ist Mo–Fr Teil des Resets – passe es an deine Gesundheit an.',
            'Du entscheidest über die Tiefe deines Gruppen-Check-ins.',
            'Der tägliche Gruppen-Check-in findet in der WhatsApp-Gruppe statt. Nichts wird von selbst an Skool geschickt. Ohne Anmeldung bleiben Notizen, Check-ins und Reflexionen auf diesem Gerät; mit Konto werden sie auf dem Supabase-Server in der EU (Frankfurt) synchronisiert. Eigene API-Schlüssel bleiben lokal.',
          ],
        },
      }
    : isLv
    ? {
        minimum: {
          title: 'Kopīgā bāze',
          bullets: [
            '15 minūtes no rīta un vakarā; forma drīkst būt saudzīga.',
            'Brīva rakstīšana; trīs lappuses ir ieteikums, der arī viena īsa lappuse.',
            'Kā es jūtos? Par ko esmu pateicīgs? Ko iemācījos?',
            'Aktīvajās dienās WhatsApp grupā; dziļumu un formātu izvēlies pats. Video ir brīvprātīgi, izņemot treniņu pirmdien–piektdien.',
            'Bez pornogrāfijas, privātas sociālo tīklu ritināšanas, īsvideo, izklaides straumēšanas un videospēlēm. Darbs un kursa materiāli ir izņēmums; mūzika ir atļauta.',
          ],
        },
        personal: {
          title: 'Personīgais plāns',
          bullets: [
            'Izvēlies papildu izaicinājumus pats un pielāgo tos.',
            'Saudzīga forma ir pietiekama; mazi soļi ir vērtīgi.',
            'Esošie ieradumi un to vēsture paliek neskarti. Esošās rutīnas, piezīmes un profils netiek izdzēsti un netiek klusi pārrakstīti.',
            'Viss pārējais ietilpst tavā personīgajā plānā un nav automātiski obligāts: papildu atturības punkti (piem., alkohols, cukurs/neveselīga pārtika, kaņepes), ikdienas lasīšana, Buddy kontakts, papildu kustība, auksts ūdens, Digital Sunset vai mazāk kofeīna/nikotīna — izvēlies tikai to, kas tevi atbalsta un ir droši.',
          ],
        },
        safety: {
          title: 'Drošība / veselība',
          bullets: [
            'Rooted neaizstāj medicīnisku vai psihoterapeitisku aprūpi.',
            'Nemaini zāles patstāvīgi; abstinencei vajadzīga medicīniska uzraudzība.',
            'Aukstums un papildu kustība ir brīvprātīgi. Īsais rīta treniņš pirmdien–piektdien ir Reset daļa – pielāgo to savai veselībai.',
            'Tu izvēlies, cik daudz dalīties grupas čekinā.',
            'Ikdienas grupas čekins notiek WhatsApp grupā. Nekas pats netiek sūtīts uz Skool. Bez konta piezīmes, čekini un refleksijas paliek šajā ierīcē; ar kontu tās tiek sinhronizētas Supabase serverī ES (Frankfurte). Personīgās API atslēgas paliek lokāli ierīcē.',
          ],
        },
      }
    : {
        minimum: {
          title: 'Shared basis',
          bullets: [
            '15 minutes in the morning and evening; a gentle form is welcome.',
            'Write freely; three pages are a recommendation, one short page is welcome.',
            'How do I feel? What am I grateful for? What did I learn?',
            'On active days in the WhatsApp group; choose your depth and format. Videos are optional, except for the Monday–Friday workout.',
            'No pornography, private social media scrolling, short videos, entertainment streaming or video games. Work and course material are exempt; music is allowed.',
          ],
        },
        personal: {
          title: 'Personal plan',
          bullets: [
            'Choose optional challenges yourself and adjust them as needed.',
            'A gentle version counts; small steps are welcome.',
            'Your existing routines and their history remain intact. Your existing routines, notes, and profile are not deleted and not silently overwritten.',
            'Everything else belongs to your personal plan and is never automatically mandatory: additional abstinence items (e.g. alcohol, sugar/junk food, recreational cannabis), daily reading, buddy contact, additional movement, cold water, Digital Sunset, or less caffeine/nicotine — choose only what supports you and is safe.',
          ],
        },
        safety: {
          title: 'Safety / health',
          bullets: [
            'Rooted does not replace medical or psychotherapeutic care.',
            'Never change medication yourself; withdrawal needs medical supervision.',
            'Cold exposure and additional movement are optional. The short morning workout is part of the Reset Monday–Friday – adapt it to your health.',
            'Choose how much to share in your group check-in.',
            'The daily group check-in takes place in the WhatsApp group. Nothing is sent to Skool automatically. Without an account, notes, check-ins and reflections stay on this device; with an account, they sync to the Supabase server in the EU (Frankfurt). Personal API keys stay local on this device.',
          ],
        },
      };
};

export const ResetGuidelinesModal: React.FC<ResetGuidelinesModalProps> = ({
  isOpen,
  onClose,
  language = 'de',
  onOpenKickoff,
  initialArea = 'overview',
  closeAsBack = false,
}) => {
  const [activeArea, setActiveArea] = useState<GuidelineArea>(initialArea);
  useEffect(() => {
    if (isOpen) setActiveArea(initialArea);
  }, [isOpen, initialArea]);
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
  const content = getResetGuidelineContent(language);

  const labels: Record<GuidelineArea, string> = {
    overview: isDe ? 'Ablauf' : isLv ? 'Norise' : 'Overview',
    minimum: isDe ? 'Gemeinsame Basis' : isLv ? 'Kopīgā bāze' : 'Shared basis',
    personal: isDe ? 'Persönlicher Plan' : isLv ? 'Personīgais plāns' : 'Personal plan',
    safety: isDe ? 'Schutz / Gesundheit' : isLv ? 'Drošība / veselība' : 'Safety / health',
  };
  const bulletTitles: Record<DetailArea, string[]> = isDe
    ? {
        minimum: ['Meditation und Stille', 'Morning Pages', 'Abend-Rückblick', 'Gruppen-Check-in', 'Clean Shield'],
        personal: ['Herausforderungen', 'Sanfte Schritte', 'Deine Routinen', 'Beispiele'],
        safety: ['Medizinische Begleitung', 'Medikamente und Entzug', 'Freiwilligkeit', 'Teilen', 'Daten und Gruppe'],
      }
    : isLv
    ? {
        minimum: ['Meditācija un klusums', 'Rīta lappuses', 'Vakara pārskats', 'Grupas čekins', 'Tīrs vairogs'],
        personal: ['Izaicinājumi', 'Saudzīgi soļi', 'Tavi ieradumi', 'Piemēri'],
        safety: ['Medicīniskā aprūpe', 'Zāles un abstinence', 'Brīvprātība', 'Dalīšanās', 'Dati un grupa'],
      }
    : {
        minimum: ['Meditation and stillness', 'Morning Pages', 'Evening review', 'Group check-in', 'Clean Shield'],
        personal: ['Challenges', 'Gentle steps', 'Your routines', 'Examples'],
        safety: ['Medical care', 'Medication and withdrawal', 'Choice', 'Sharing', 'Data and group'],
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
    <div className="h-full">
      <div className="flex h-full w-full flex-col overflow-hidden border border-[var(--border-subtle)] bg-[var(--bg-app)]">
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
            aria-label={detail || closeAsBack ? (isDe ? 'Zurück' : isLv ? 'Atpakaļ' : 'Back') : (isDe ? 'Schließen' : isLv ? 'Aizvērt' : 'Close')}
            className="grid h-11 w-11 place-items-center rounded-lg text-[var(--text-muted)] hover:bg-[var(--bg-muted)]"
          >
            {detail || closeAsBack ? <ArrowLeft className="h-4 w-4" /> : <X className="h-4 w-4" />}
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
              {(activeArea === 'minimum' || activeArea === 'personal') && (
                <p className="text-sm text-[var(--text-muted)]">
                  {isDe
                    ? 'Das gemeinsame Programm gilt für alle in der Gruppe; dein persönlicher Plan kommt für deine eigenen Themen dazu.'
                    : isLv
                    ? 'Kopīgā programma attiecas uz visiem grupā; tavs personīgais plāns papildina to ar tavām tēmām.'
                    : 'The shared programme applies to everyone in the group; your personal plan adds your own topics.'}
                </p>
              )}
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
