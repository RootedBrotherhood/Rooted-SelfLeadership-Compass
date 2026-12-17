import { guidedDays } from './dialogue';

export interface Lake {
  answers?: Record<number, number>;
  mageGoodbye?: boolean;
  dates: string[];
  paused?: boolean;
  habitId?: string;
  completed: number[];
  goodbye?: boolean;
  choice?: number;
}

export const startLake = (date: string): Lake => ({ dates: [date], completed: [] });

// A day away costs nothing. Clock changes and reloads never advance the story.
export function arrive(lake: Lake, date: string): Lake {
  if (lake.paused || lake.dates.length > guidedDays || date <= lake.dates[lake.dates.length - 1]) return lake;
  return { ...lake, dates: [...lake.dates, date] };
}

export const lakeCopy = {
  de: {
    clothes: ['Mantel','Schal'],
    choices: ['Ja, ich habe Kraft dafür.', 'Ich bin noch unsicher.', 'Ich brauche Ruhe.'],
    responses: ['„Ich kann dir vormittags helfen.“ Auch ein Ja darf eine Grenze haben.', '„Ich melde mich heute Abend.“ Du darfst dir Zeit für die Antwort nehmen.', '„Morgen schaffe ich es nicht.“ Du kannst deinen Freund mögen und trotzdem Nein sagen.'],
    another: 'Andere Frage',
    placeholder: 'Dein Gedanke auf diesem Gerät …',
    save: 'Gedanken festhalten',
    custom: 'Eigene Routine',
    name: 'Meine Routine',
    smallest: 'Kleinste Version',
    create: 'Anlegen',
    day: 'Tag',
    lake: 'Am See',
    still: 'Der See wird still.',
    compass: 'Zum Kompass',
    end: 'Hier endet die Vorschau. In der App öffnet sich jetzt dein Kompass.',
    choose: 'Routine wählen',
    later: 'Später entscheiden',
    close: 'Schließen',
    first: 'Ersten Eintrag lesen',
    tomorrow: 'Morgen',
    bye: 'Bis bald, Liebender',
    today: 'Heute',
    undo: 'Rückgängig',
    done: 'Erledigt',
    mirror: 'Spiegel',
    breathe: 'Atempause',
    avatar: 'Meine Figur',
    pace: 'Atme in deinem Tempo.',
    empty: 'Dein erster Eintrag wartet auf dich.',
    all: 'Alle Bereiche zeigen',
    restart: 'Neu starten',
    back: 'Zurück',
    preview: 'Vorschau',
    nextDay: 'Nächster Tag',
    titles: ['Der Spiegel', 'An der Schwelle', 'Ein kleines Versprechen', 'Der erste Schluck', 'Das leise Ufer', 'Die Spur im Wasser', 'Dein Kompass'],
    lines: [
      'Am See ist es still. Ein Wort genügt.',
      'Ich bin der Liebende. Ich merke oft erst an der Tür, wie schnell ich unterwegs bin. Spür vor der nächsten Tür deine Füße. Lass dir einen Atemzug Zeit.',
      'Du würdest einem müden Freund einen Platz anbieten. Was kannst du dir selbst heute anbieten? Such dir eine tägliche Routine aus.',
      'Meine Tasse steht jeden Morgen am selben Platz. Sie erinnert mich ans Innehalten. Was könnte dich an deine Routine erinnern?',
      'Heute Morgen habe ich zum ersten Mal die Vögel hinter dem Straßenlärm gehört. Leg das Handy kurz weg. Welches Geräusch hörst du zuerst? Und welches dahinter?',
      'Erinnerst du dich an den ersten Moment am See? Lies ein paar deiner Worte von damals oder erinnere dich still. Was würdest du dir heute antworten?',
      'Eine Nachricht leuchtet auf. „Kannst du mir morgen beim Umzug helfen?“ Bevor du antwortest, spür kurz hin. Wie viel Kraft hast du gerade?'
    ],
    replies: [
      'Ein Kreis zieht übers Wasser. Du hast dir gerade zugehört. Morgen wartet jemand am Ufer.',
      'Das war Präsenz. Wenn du das nächste Mal durch diese Tür gehst, kannst du hierher zurückkehren.',
      'Dein Versprechen hat jetzt einen Platz. Auch die kleine Version zählt. Morgen suchen wir einen Moment dafür.',
      'Jetzt gehört die Pause zu etwas, das du ohnehin schon tust. Unter „Heute“ kannst du sie abhaken.',
      'Du hast zwischen zwei Geräuschen einen Moment für dich gefunden. Beim nächsten Gespräch kannst du genauso zuhören.',
      'Vielleicht klingt deine Antwort heute anders. Im Journal kannst du jederzeit zu deinen Worten zurückkehren.',
      'Ich bleibe am See. Morgen zeigt dir der Magier, wie du automatische Antworten erkennst.'
    ],
    habits: [['Ein Glas Wasser trinken','Ein Schluck'], ['Eine Minute still sitzen','Ein Atemzug'], ['Einmal um den Block gehen','Vor die Tür treten']],
    anchors: ['Nach dem ersten Schluck', 'Nach dem Zähneputzen', 'Wenn ich nach Hause komme'],
    actions: ['Still beantworten', 'Ich habe innegehalten', '', '', 'Ich habe zugehört', 'Ich habe nachgespürt', ''],
    next: ['Präsenz', 'Deine erste Routine', 'Heute', 'Zuhören', 'Journal', 'Deine Figur', 'Der Magier'],
  },
  en: {
    clothes: ['Coat','Scarf'],
    choices: ['Yes, I have the energy.', 'I’m not sure yet.', 'I need rest.'],
    responses: ['“I can help in the morning.” Even a yes can have a boundary.', '“I’ll get back to you tonight.” You can give yourself time to decide.', '“I can’t make it tomorrow.” You can care about your friend and still say no.'],
    another: 'Another question',
    placeholder: 'Your thought on this device …',
    save: 'Save my thought',
    custom: 'Custom routine',
    name: 'My routine',
    smallest: 'Smallest version',
    create: 'Create',
    day: 'Day',
    lake: 'By the lake',
    still: 'The lake grows still.',
    compass: 'Open Compass',
    end: 'End of preview. In the app your Compass opens here.',
    choose: 'Choose a routine',
    later: 'Decide later',
    close: 'Close',
    first: 'Read first entry',
    tomorrow: 'Tomorrow',
    bye: 'See you, Lover',
    today: 'Today',
    undo: 'Undo',
    done: 'Done',
    mirror: 'Mirror',
    breathe: 'Breathe',
    avatar: 'My character',
    pace: 'Breathe at your own pace.',
    empty: 'Your first entry awaits.',
    all: 'Show all areas',
    restart: 'Restart',
    back: 'Back',
    preview: 'Preview',
    nextDay: 'Next day',
    titles: ['The mirror', 'At the threshold', 'A small promise', 'The first sip', 'The quiet shore', 'Ripples', 'Your compass'],
    lines: [
      'The lake is still. One word is enough.',
      'I’m the Lover. I often only notice how fast I’m moving when I reach the door. Before you open the next door, feel your feet on the ground. Take one breath.',
      'You’d offer a tired friend a seat. What could you offer yourself today? Choose a daily routine.',
      'My cup sits in the same spot every morning. It reminds me to pause. What could remind you of your routine?',
      'This morning I heard birds behind the traffic for the first time. Put your phone down for a moment. What sound comes first? What can you hear behind it?',
      'Remember your first moment by the lake? Read a few words you wrote then or just remember. What would you say to yourself today?',
      'A message lights up your phone. “Can you help me move tomorrow?” Before you answer, pause. How much energy do you have right now?'
    ],
    replies: [
      'A ripple crosses the water. You just listened to yourself. Tomorrow someone will be waiting on the shore.',
      'That was presence. The next time you walk through that door, you can come back here.',
      'Your promise has a place now. The small version counts too. Tomorrow we’ll find a moment for it.',
      'Your pause now has a place in something you already do. Tick it off in Today.',
      'Between two sounds you found a moment for yourself. Try listening like that next time someone speaks.',
      'Your answer may sound different today. You can always return to your words in the journal.',
      'I’ll stay by the lake. Tomorrow the Magician will help you spot automatic replies.'
    ],
    habits: [['Drink a glass of water','One sip'], ['Sit quietly for a minute','One breath'], ['Walk around the block','Step outside']],
    anchors: ['After my first sip', 'After brushing my teeth', 'When I get home'],
    actions: ['Reflect silently', 'I paused', '', '', 'I listened', 'I reflected', ''],
    next: ['Presence', 'Your first routine', 'Today', 'Listening', 'Journal', 'Your character', 'The Magician'],
  }
};
