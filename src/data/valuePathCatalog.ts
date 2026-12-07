/**
 * Werte-Pfad. Eine geordnete Liste, Schlüssel ist die Lektions- oder Tageskennung.
 * Tag 11 und weiter: einen Eintrag anfügen und die Lektion mit derselben Kennung anlegen.
 * Kein Ablauf im Code muss dafür geändert werden. Siehe docs/product/VALUE_PATH.md.
 */

export type ValueLifeLayer = 'physiologie' | 'psychologie' | 'philosophie';

export interface ValuePathText {
  de: string;
  en: string;
  lv: string;
}

export interface ValuePathEntry {
  /** Stable lesson or day id. Completion of this lesson unlocks adoption. */
  lessonId: string;
  order: number;
  layer: ValueLifeLayer;
  /** File name in src/assets/icons/values/, without .svg. Optional. */
  icon?: string;
  value: {
    id: string;
    name: ValuePathText;
  };
  skill: {
    id: string;
    name: ValuePathText;
    practice: ValuePathText;
    shadow: ValuePathText;
    light: ValuePathText;
    lifeArea: ValueLifeLayer;
  };
}

const text = (de: string, en: string, lv: string): ValuePathText => ({ de, en, lv });

export const VALUE_PATH_CATALOG: readonly ValuePathEntry[] = [
  {
    lessonId: 'reset-video-day-1',
    order: 1,
    layer: 'physiologie',
    icon: 'truth',
    value: { id: 'wahrheit', name: text('Wahrheit', 'Truth', 'Patiesība') },
    skill: {
      id: 'ehrlicher-ist-check',
      name: text('Ehrlicher Ist-Check', 'Honest check', 'Godīga pārbaude'),
      practice: text(
        'Sechzig Sekunden Körper, Gefühl, Gedanke.',
        'Sixty seconds: body, feeling, thought.',
        'Sešdesmit sekundes: ķermenis, sajūta, doma.'
      ),
      shadow: text('Wegsehen', 'Looking away', 'Novērsties'),
      light: text('Hinsehen', 'Looking at it', 'Ielūkoties'),
      lifeArea: 'physiologie',
    },
  },
  {
    lessonId: 'reset-video-day-2',
    order: 2,
    layer: 'physiologie',
    icon: 'presence',
    value: { id: 'praesenz', name: text('Präsenz', 'Presence', 'Klātbūtne') },
    skill: {
      id: 'stille-aushalten',
      name: text('Stille aushalten', 'Stay with silence', 'Izturēt klusumu'),
      practice: text('Zwei Minuten ohne Reiz.', 'Two minutes without a stimulus.', 'Divas minūtes bez kairinājuma.'),
      shadow: text('Ablenkung', 'Distraction', 'Novēršanās'),
      light: text('Dableiben', 'Staying', 'Palikt'),
      lifeArea: 'physiologie',
    },
  },
  {
    lessonId: 'reset-video-day-3',
    order: 3,
    layer: 'physiologie',
    icon: 'care',
    value: { id: 'fuersorge', name: text('Fürsorge', 'Care', 'Rūpes') },
    skill: {
      id: 'koerper-zuwenden',
      name: text('Körper zuwenden', 'One act of care', 'Viena rūpe par ķermeni'),
      practice: text('Eine Pflege, ohne Leistungsziel.', 'One act of care, no performance goal.', 'Viena rūpe, bez snieguma mērķa.'),
      shadow: text('Übergehen', 'Passing over', 'Paiet garām'),
      light: text('Zuwendung', 'Care', 'Pievēršanās'),
      lifeArea: 'physiologie',
    },
  },
  {
    lessonId: 'reset-video-day-4',
    order: 4,
    layer: 'psychologie',
    icon: 'freedom',
    value: { id: 'freiheit', name: text('Freiheit', 'Freedom', 'Brīvība') },
    skill: {
      id: 'impuls-welle',
      name: text('Impuls-Welle reiten', 'Ride the impulse', 'Impulsa vilnis'),
      practice: text('Das Verlangen neunzig Sekunden fühlen.', 'Feel the craving for ninety seconds.', 'Sajust vēlmi deviņdesmit sekundes.'),
      shadow: text('Nachgeben', 'Giving in', 'Padoties'),
      light: text('Welle reiten', 'Riding the wave', 'Jāt vilnim'),
      lifeArea: 'psychologie',
    },
  },
  {
    lessonId: 'reset-video-day-5',
    order: 5,
    layer: 'psychologie',
    icon: 'authenticity',
    value: { id: 'authentizitaet', name: text('Authentizität', 'Authenticity', 'Autentiskums') },
    skill: {
      id: 'muster-benennen',
      name: text('Muster benennen', 'Name one pattern', 'Nosaukt paraugu'),
      practice: text('Ein Muster in einem Satz.', 'One pattern, in one sentence.', 'Viens paraugs vienā teikumā.'),
      shadow: text('Verstecken', 'Hiding', 'Slēpt'),
      light: text('Benennen', 'Naming', 'Nosaukt'),
      lifeArea: 'psychologie',
    },
  },
  {
    lessonId: 'reset-video-day-6',
    order: 6,
    layer: 'psychologie',
    icon: 'responsibility',
    value: { id: 'verantwortung', name: text('Verantwortung', 'Responsibility', 'Atbildība') },
    skill: {
      id: 'entscheidung-treffen',
      name: text('Entscheidung treffen', 'Make the decision', 'Pieņemt lēmumu'),
      practice: text('Eine liegen gebliebene Entscheidung.', 'One decision you have left lying.', 'Viens atlikts lēmums.'),
      shadow: text('Aufschieben', 'Postponing', 'Atlikt'),
      light: text('Entscheiden', 'Deciding', 'Izlemt'),
      lifeArea: 'psychologie',
    },
  },
  {
    lessonId: 'reset-video-day-7',
    order: 7,
    layer: 'psychologie',
    icon: 'clarity',
    value: { id: 'klarheit', name: text('Klarheit', 'Clarity', 'Skaidrība') },
    skill: {
      id: 'drei-schichten',
      name: text('Drei-Schichten-Check', 'Three-layer check', 'Trīs slāņu pārbaude'),
      practice: text('Körper, Gefühl, Gedanke nacheinander.', 'Body, feeling, thought, one after another.', 'Ķermenis, sajūta, doma pēc kārtas.'),
      shadow: text('Vermischen', 'Mixing', 'Sajaukt'),
      light: text('Trennen', 'Separating', 'Šķirt'),
      lifeArea: 'psychologie',
    },
  },
  {
    lessonId: 'reset-video-day-8',
    order: 8,
    layer: 'philosophie',
    icon: 'courage',
    value: { id: 'mut', name: text('Mut', 'Courage', 'Drosme') },
    skill: {
      id: 'ehrliches-wort',
      name: text('Ehrliches Wort', 'The honest word', 'Godīgais vārds'),
      practice: text('Das ehrliche Wort, klar und warm.', 'The honest word, clear and warm.', 'Godīgais vārds, skaidrs un silts.'),
      shadow: text('Schlucken', 'Swallowing it', 'Norīt'),
      light: text('Aussprechen', 'Saying it', 'Izrunāt'),
      lifeArea: 'philosophie',
    },
  },
  {
    lessonId: 'reset-video-day-9',
    order: 9,
    layer: 'philosophie',
    icon: 'integrity',
    value: { id: 'integritaet', name: text('Integrität', 'Integrity', 'Integritāte') },
    skill: {
      id: 'versprechen-halten',
      name: text('Versprechen halten', 'Keep one promise', 'Turēt solījumu'),
      practice: text('Ein Versprechen mit Wann und Wo.', 'One promise, with when and where.', 'Viens solījums ar laiku un vietu.'),
      shadow: text('Verwässern', 'Watering it down', 'Atšķaidīt'),
      light: text('Halten', 'Keeping it', 'Turēt'),
      lifeArea: 'philosophie',
    },
  },
  {
    lessonId: 'reset-video-day-10',
    order: 10,
    layer: 'philosophie',
    icon: 'connection',
    value: { id: 'verbundenheit', name: text('Verbundenheit', 'Connection', 'Saikne') },
    skill: {
      id: 'zeigen-und-annehmen',
      name: text('Zeigen und annehmen', 'Be seen and receive', 'Parādīties un pieņemt'),
      practice: text('Dich zeigen und Unterstützung annehmen.', 'Show yourself and accept support.', 'Parādīties un pieņemt atbalstu.'),
      shadow: text('Alleinmachen', 'Doing it alone', 'Darīt vienam'),
      light: text('Annehmen', 'Receiving', 'Pieņemt'),
      lifeArea: 'philosophie',
    },
  },
];
