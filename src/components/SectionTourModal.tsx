import React, { useEffect } from 'react';
import {
  BookOpen,
  CalendarDays,
  Compass,
  Flame,
  Repeat,
  Target,
  X,
} from 'lucide-react';
import { Language } from '../types';

export type TourSectionKey = 'today' | 'reset' | 'habits' | 'goals' | 'tree' | 'book';

interface SectionTourModalProps {
  isOpen: boolean;
  section: TourSectionKey;
  language: Language;
  onClose: () => void;
}

const sectionIcons = {
  today: CalendarDays,
  reset: Flame,
  habits: Repeat,
  goals: Target,
  tree: Compass,
  book: BookOpen,
};

export const sectionContent = (
  section: TourSectionKey,
  language: Language
): { title: string; description: string; entries?: string[] } => {
  const isEn = language === 'en';
  const isLv = language === 'lv';

  switch (section) {
    case 'today':
      return {
        title: isEn ? 'Today' : isLv ? 'Šodien' : 'Heute',
        description: isEn
          ? 'One doable step brings calm direction to your day.'
          : isLv
          ? 'Viens paveicams solis ienes dienā mieru un virzienu.'
          : 'Ein machbarer Schritt gibt deinem Tag Richtung und Ruhe.',
      };
    case 'reset':
      return {
        title: isEn ? '10-Day Reset' : isLv ? '10 dienu Reset' : '10-Tage-Reset',
        description: isEn
          ? 'A voluntary practice for grounding, clarity, and fresh routines.'
          : isLv
          ? 'Brīvprātīga prakse līdzsvaram, skaidrībai un jauniem ieradumiem.'
          : 'Freiwillige Praxis für Erdung, Klarheit und neue Routinen.',
      };
    case 'habits':
      return {
        title: isEn ? 'Routines' : isLv ? 'Rutīnas' : 'Routinen',
        description: isEn
          ? 'Small rituals support your day, without pressure to perform.'
          : isLv
          ? 'Nelieli rituāli atbalsta ikdienu bez spiediena.'
          : 'Kleine Rituale geben deinem Alltag Halt – ohne Versagensdruck.',
      };
    case 'goals':
      return {
        title: isEn ? 'Goals & Vision' : isLv ? 'Mērķi un vīzija' : 'Ziele & Vision',
        description: isEn
          ? 'Connect your next step with what matters to you.'
          : isLv
          ? 'Saisti nākamo soli ar to, kas tev ir svarīgs.'
          : 'Verbinde deinen nächsten Schritt mit dem, was dir wichtig ist.',
      };
    case 'tree':
      return {
        title: isEn ? 'Compass' : isLv ? 'Kompass' : 'Kompass',
        description: isEn
          ? 'Explore identity, values, and growth through the tree.'
          : isLv
          ? 'Atklāj identitāti, vērtības un izaugsmi caur koku.'
          : 'Entdecke Identität, Werte und Entwicklung im Baum.',
      };
    case 'book':
      return {
        title: isEn ? 'Learning World' : isLv ? 'Mācību pasaule' : 'Lernwelt',
        description: isEn
          ? 'Choose a path to explore.'
          : isLv
          ? 'Izvēlies, ko vēlies izpētīt.'
          : 'Wähle deinen Lernweg.',
        entries: isEn
          ? ['Lessons', 'Wiki & Glossary', 'Reset Videos', 'Book']
          : isLv
          ? ['Lekcijas', 'Wiki un glosārijs', 'Reset video', 'Grāmata']
          : ['Lektionen', 'Wiki & Glossar', 'Reset-Videos', 'Buch'],
      };
  }
};

export const SectionTourModal: React.FC<SectionTourModalProps> = ({
  isOpen,
  section,
  language = 'de',
  onClose,
}) => {
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const Icon = sectionIcons[section];
  const content = sectionContent(section, language);
  const closeLabel =
    language === 'en' ? 'Close' : language === 'lv' ? 'Aizvērt' : 'Schließen';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="section-tour-title"
        className="w-full max-w-lg rounded-3xl border border-[#D7CCB8] bg-[#FAF7F2] p-6 shadow-2xl sm:p-8"
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <span className="rounded-2xl bg-[#2E4736] p-2.5 text-white">
              <Icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2
                id="section-tour-title"
                className="font-serif text-xl font-bold text-[#1C261F]"
              >
                {content.title}
              </h2>
              <p className="mt-1 text-sm leading-relaxed text-[#556358]">
                {content.description}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={closeLabel}
            className="rounded-xl p-2 text-[#556358] transition-colors hover:bg-[#EDE8DE]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {content.entries && (
          <ul className="mt-6 grid grid-cols-2 gap-3">
            {content.entries.map((entry) => (
              <li
                key={entry}
                className="rounded-2xl border border-[#DDD6C8] bg-white px-4 py-5 text-center text-sm font-semibold text-[#2E4736]"
              >
                {entry}
              </li>
            ))}
          </ul>
        )}

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-xl bg-[#2E4736] px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#203626]"
        >
          {closeLabel}
        </button>
      </section>
    </div>
  );
};
