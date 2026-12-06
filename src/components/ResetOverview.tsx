import React from 'react';
import { Language } from '../types';

export const ResetOverview: React.FC<{ language: Language; headingRef?: React.Ref<HTMLHeadingElement> }> = ({ language, headingRef }) => {
  const content = language === 'de'
    ? {
        title: 'Zwei Wochen, zehn aktive Tage',
        time: 'Der Reset braucht mindestens 1½ Stunden am Tag.',
        bullets: [
          'Sonntag: gemeinsamer Auftakt.',
          'Mo–Fr: zehn aktive Tage in zwei Arbeitswochen.',
          'Samstag: bewusste Lockerung, ohne Pflicht.',
          'Sonntag: Regeln gelten wieder; Meditation ist nicht Pflicht.',
          'Sonntagabend: Männerkreis in Woche 1, Abschluss in Woche 2.',
          'An aktiven Tagen: täglicher Check-in in der WhatsApp-Gruppe.',
        ],
      }
    : language === 'lv'
    ? {
        title: 'Divas nedēļas, desmit aktīvas dienas',
        time: 'Reset prasa vismaz 1½ stundas dienā.',
        bullets: [
          'Svētdien: kopīgs sākums.',
          'Pirmdien–piektdien: desmit aktīvas dienas divās darba nedēļās.',
          'Sestdien: apzināta atslodze, bez pienākumiem.',
          'Svētdien: noteikumi atkal spēkā; meditācija nav obligāta.',
          'Svētdienas vakarā: vīru aplis 1. nedēļā, noslēgums 2. nedēļā.',
          'Aktīvajās dienās: ikdienas čekins WhatsApp grupā.',
        ],
      }
    : {
        title: 'Two weeks, ten active days',
        time: 'The Reset takes at least 1½ hours a day.',
        bullets: [
          'Sunday: shared kickoff.',
          'Mon–Fri: ten active days over two working weeks.',
          'Saturday: a conscious break, with no obligations.',
          'Sunday: rules apply again; meditation is optional.',
          'Sunday evening: men’s circle in week 1, closing in week 2.',
          'On active days: daily check-in in the WhatsApp group.',
        ],
      };

  return (
    <section className="space-y-3">
      <h3 ref={headingRef} tabIndex={headingRef ? -1 : undefined} className="font-serif text-[28px] font-normal leading-tight text-[var(--text-main)]">{content.title}</h3>
      <p className="text-sm text-[var(--text-main)]">{content.time}</p>
      <ul className="list-disc space-y-2 pl-5 text-sm text-[var(--text-muted)]">
        {content.bullets.map((bullet) => <li key={bullet}>{bullet}</li>)}
      </ul>
    </section>
  );
};
