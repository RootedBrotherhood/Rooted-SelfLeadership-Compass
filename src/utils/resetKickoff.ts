import { Habit, Commitment, Language } from '../types';
import { getLocalDateString } from './date';

export interface ResetRoutineTemplate {
  id: string;
  title: string;
  description: string;
  routineType: Habit['routineType'];
  category: Habit['category'];
  frequency: Habit['frequency'];
  smallVersion: string;
  returnPlan: string;
  isAbstinenceTracker?: boolean;
  minLevel: 1 | 2;
}

export const getResetHabitTemplates = (language: Language): ResetRoutineTemplate[] => {
  const isDe = language === 'de';
  const isLv = language === 'lv';

  return [
    {
      id: 'reset-habit-stillness',
      title: isDe
        ? 'Morgenstille & Meditation (15 Min)'
        : isLv
        ? 'Rīta klusums & meditācija (15 min)'
        : 'Morning Stillness & Meditation (15 min)',
      description: isDe
        ? 'Verankert deinen Tag in zentrierter Klarheit. Wie du deinen Tag beginnst, gibt den Ton für alles Weitere an.'
        : isLv
        ? 'Noenkuro tavu dienu centrētā skaidrībā. Tas, kā tu sāc savu dienu, ir ļoti svarīgi.'
        : 'Anchors your day in centered clarity. How you start your day sets the tone for everything that follows.',
      routineType: 'grounding',
      category: 'grounding',
      frequency: 'daily',
      smallVersion: isDe ? '2 Minuten ruhiges, tiefes Atmen' : isLv ? '2 minūtes apzinātas elpošanas' : '2 minutes of conscious, deep breathing',
      returnPlan: isDe ? 'Morgen früh sanft für 5 Minuten hinsetzen ohne Bewertung' : isLv ? 'Rīt no rīta apsēsties uz 5 minūtēm bez vērtējuma' : 'Sit tomorrow morning for 5 minutes without self-judgment',
      minLevel: 1,
    },
    {
      id: 'reset-habit-reflection',
      title: isDe
        ? 'Abend-Check-in & Meditation (15 Min)'
        : isLv
        ? 'Vakara pārskats & meditācija (15 min)'
        : 'Evening Check-In & Meditation (15 min)',
      description: isDe
        ? 'Schließe den Tag mit 15 Minuten Stille und deiner kurzen Abend-Reflexion ab, um das Nervensystem vor dem Schlaf zu beruhigen.'
        : isLv
        ? 'Noslēdz dienu ar 15 minūšu klusumu un īsu vakara refleksiju mierīgam miegam.'
        : 'Close your day with 15 minutes of evening meditation and your brief check-in to let go of the day in calm clarity.',
      routineType: 'clarity',
      category: 'mind',
      frequency: 'daily',
      smallVersion: isDe ? '2 Minuten ruhiges Ausatmen & 1 ehrlicher Satz im Abend-Check-in' : isLv ? '2 minūtes mierīgas elpas & 1 godīgs teikums vakara pārskatā' : '2 minutes of calm breathing & 1 honest sentence in the evening check-in',
      returnPlan: isDe ? 'Einfach heute Abend vor dem Schlafen kurz innehalten und den Haken setzen' : isLv ? 'Vienkārši šovakar pirms miega īsi apstāties un atzīmēt' : 'Simply pause tonight before sleep for a brief check-in and breath',
      minLevel: 1,
    },
    {
      id: 'reset-habit-abstinence',
      title: isDe
        ? 'Clean Shield (Bewusste Abstinenz)'
        : isLv
        ? 'Tīrs vairogs (Apzināta atturība)'
        : 'Clean Shield (Conscious Abstinence)',
      description: isDe
        ? '10 Tage frei von gewählten Ablenkungen (z. B. Alkohol, Reizüberflutung, Pornografie).'
        : isLv
        ? '10 dienas brīvība no izvēlētām kairinājumu formām (alkohols, digitālais troksnis, utt.).'
        : '10 days free from your chosen distractions (e.g. alcohol, compulsive stimulation, porn).',
      routineType: 'abstinence',
      category: 'focus',
      frequency: 'daily',
      isAbstinenceTracker: true,
      smallVersion: isDe ? 'Bei Reiz 3 tiefe Atemzüge nehmen und kurz innehalten' : isLv ? 'Pie impulsa 3 dziļas elpas un apstāšanās' : 'Take 3 deep breaths and pause when an urge arises',
      returnPlan: isDe ? 'Sofort wieder in den geschützten Kreis zurückkehren, kein Schamgefühl' : isLv ? 'Nekavējoties atgriezies savā ritmā bez vainas sajūtas' : 'Return immediately to your center, zero shame',
      minLevel: 1,
    },
    {
      id: 'reset-habit-morningpages',
      title: isDe
        ? 'Morning Pages (Morgenseiten)'
        : isLv
        ? 'Rīta lappuses (Morning Pages)'
        : 'Morning Pages (Uncensored Writing)',
      description: isDe
        ? 'Morgens 3 Seiten ungefilterte Gedanken niederschreiben, um den mentalen Raum zu klären.'
        : isLv
        ? 'No rīta uzraksti 3 nefiltrētu domu lappuses, lai atbrīvotu mentālo telpu.'
        : 'Write 3 pages of stream-of-consciousness thoughts every morning to clear mental clutter.',
      routineType: 'clarity',
      category: 'mind',
      frequency: 'daily',
      smallVersion: isDe ? '1 kurze Seite oder 3 Minuten freies Schreiben' : isLv ? '1 īsa lappuse vai 3 minūtes brīvas rakstīšanas' : '1 page or 3 minutes of uncensored free-writing',
      returnPlan: isDe ? 'Notizheft heute Abend direkt ans Bett legen' : isLv ? 'Šovakar novietot piezīmju bloku pie gultas' : 'Place journal by your bed tonight',
      minLevel: 1,
    },
    {
      id: 'reset-habit-coldwater',
      title: isDe
        ? 'Kaltes Wasser & Körper-Aktivierung'
        : isLv
        ? 'Auksts ūdens & ķermeņa aktivizācija'
        : 'Cold Water & Body Grounding',
      description: isDe
        ? 'Mindestens 60 Sekunden kalt abduschen oder kühles Wasser über Gesicht und Nacken.'
        : isLv
        ? 'Vismaz 60 sekundes auksta duša vai auksts ūdens uz sejas un kakla.'
        : 'At least 60 seconds cold shower or cold water over face and neck to reset nervous system tone.',
      routineType: 'grounding',
      category: 'body',
      frequency: 'daily',
      smallVersion: isDe ? 'Kaltes Wasser über Handgelenke und Gesicht' : isLv ? 'Auksts ūdens uz plaukstu locītavām un sejas' : 'Cold water splash on face and wrists',
      returnPlan: isDe ? 'Morgen früh mit lauwarmem Wasser starten und kurz kühl abklingen' : isLv ? 'Rīt no rīta noslēgt dušu ar īsu vēsu strūklu' : 'Tomorrow morning finish shower with 15 seconds cool water',
      minLevel: 2,
    },
    {
      id: 'reset-habit-digitalsunset',
      title: isDe
        ? 'Digital Sunset (60 Min vor Schlaf)'
        : isLv
        ? 'Digitālais saulriets (60 min pirms miega)'
        : 'Digital Sunset (60 min Before Sleep)',
      description: isDe
        ? '1 Stunde vor dem Schlafen keine Bildschirme und Benachrichtigungen stummschalten.'
        : isLv
        ? '1 stundu pirms miega nekādu ekrānu un izslēgti paziņojumi.'
        : 'Zero screens 60 minutes before bed; notifications muted for restorative nervous system rest.',
      routineType: 'wellbeing',
      category: 'focus',
      frequency: 'daily',
      smallVersion: isDe ? '15 Minuten vor dem Lichtlöschen Smartphone weglegen' : isLv ? '15 minūtes pirms gaismas izslēgšanas nolikt telefonu' : 'Put phone away 15 minutes before sleep',
      returnPlan: isDe ? 'Heute Abend das Ladekabel bewusst außerhalb des Bettes platzieren' : isLv ? 'Šovakar novietot lādētāju ārpus gultas zonas' : 'Place phone charger away from bed tonight',
      minLevel: 2,
    },
  ];
};

export const RESET_GOAL_ID = 'reset-goal-10day';

const RESET_SKILL_MAP: Record<string, string> = {
  'reset-habit-stillness': 'skill-grounding',
  'reset-habit-reflection': 'skill-evening',
  'reset-habit-abstinence': 'skill-return',
  'reset-habit-morningpages': 'skill-morning',
  'reset-habit-coldwater': 'skill-selfcare',
  'reset-habit-digitalsunset': 'skill-evening',
};

export const getResetHabitsForLevel = (level: 1 | 2, language: Language): Habit[] => {
  const templates = getResetHabitTemplates(language);
  const todayStr = getLocalDateString();
  const createdDate = new Date().toISOString();

  return templates
    .filter((t) => t.minLevel <= level)
    .map((t) => ({
      id: t.id,
      title: t.title,
      description: t.description,
      routineType: t.routineType,
      category: t.category,
      frequency: t.frequency,
      goalId: RESET_GOAL_ID,
      linkedSkillId: RESET_SKILL_MAP[t.id] || 'skill-grounding',
      completedDates: [],
      abstinenceStartDate: t.isAbstinenceTracker ? todayStr : undefined,
      cleanDaysTarget: t.isAbstinenceTracker ? 10 : undefined,
      reasonWhy: t.description,
      smallVersion: t.smallVersion,
      returnPlan: t.returnPlan,
      createdAt: createdDate,
    }));
};

export const getResetDefaultGoal = (language: Language): import('../types').Goal => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  return {
    id: RESET_GOAL_ID,
    title: isDe
      ? '10-Tage-Reset: Reizreduktion, Stille & innere Klarheit'
      : isLv
      ? '10 dienu Reset: Stimulu mazināšana, klusums un skaidrība'
      : '10-Day Reset: Stimulus Reduction, Stillness & Inner Clarity',
    whyItMatters: isDe
      ? '10 Tage bewusste Reizreduktion, Morgenstille, Clean Shield und ehrliche Selbstreflexion, um meinen inneren Kompass klar wahrzunehmen.'
      : isLv
      ? '10 dienas apzināta stimulu mazināšana, rīta klusums un pašrefleksija iekšējam kompasam.'
      : '10 days of conscious stimulus reduction, morning stillness, Clean Shield, and honest reflection to reconnect with my inner compass.',
    color: '#56705A',
    linkedSkillId: 'skill-grounding',
    createdAt: new Date().toISOString(),
  };
};

export const mergeResetGoal = (
  existingGoals: import('../types').Goal[],
  language: Language
): import('../types').Goal[] => {
  if (existingGoals.some((g) => g.id === RESET_GOAL_ID)) {
    return existingGoals;
  }
  return [getResetDefaultGoal(language), ...existingGoals];
};

export const getResetCommitments = (language: Language): Commitment[] => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  const createdDate = new Date().toISOString();

  return [
    {
      id: 'reset-commitment-core',
      title: isDe
        ? '10-Tage Reset: Radikale Ehrlichkeit & Selbstführung'
        : isLv
        ? '10 dienu resets: Radikāls godīgums & pašvadība'
        : '10-Day Reset: Radical Honesty & Self-Leadership',
      description: isDe
        ? 'Verpflichtung gegenüber mir selbst: 10 Tage Reizreduktion, bewusste Ausrichtung und tägliche Orientierung.'
        : isLv
        ? 'Apņemšanās pret sevi: 10 dienu kairinājumu samazināšana, apzināts fokuss un ikdienas orientācija.'
        : 'A sacred commitment to myself: 10 days of sensory calming, intentional focus, and daily presence.',
      reasonWhy: isDe
        ? 'Um meinen inneren Kompass wieder klar wahrzunehmen und nicht länger reaktiv im Autopiloten zu leben.'
        : isLv
        ? 'Lai skaidri sajustu iekšējo kompasu un vairs nedzīvotu reaktīvi autopilotā.'
        : 'To clearly reconnect with my inner compass and stop drifting on reactive autopilot.',
      frequency: 'daily',
      status: 'active',
      category: 'wellbeing',
      smallVersion: isDe
        ? 'Mindestens 1 ehrlicher Moment der Stille und 1 Notiz im Tages-Cockpit'
        : isLv
        ? 'Vismaz 1 godīgs klusuma mirklis un 1 atzīme dienas kabīnē'
        : 'At least 1 honest stillness moment and 1 check-in note in the daily cockpit',
      returnPlan: isDe
        ? 'Ohne Schuldgefühle sofort beim nächsten Tagesimpuls wieder anknüpfen'
        : isLv
        ? 'Bez vainas sajūtas nekavējoties turpināt ar nākamo dienas impulsu'
        : 'Re-engage cleanly with the next daily impulse without self-condemnation',
      nextConcreteAction: isDe
        ? 'Tagesimpuls in der Rooted App lesen'
        : isLv
        ? 'Izlasīt šodienas impulsu Rooted lietotnē'
        : 'Read today’s impulse in the Rooted App',
      logs: {},
      createdAt: createdDate,
    },
  ];
};

export const mergeResetHabitsAndCommitments = (
  existingHabits: Habit[],
  existingCommitments: Commitment[],
  newHabits: Habit[],
  newCommitments: Commitment[]
): { habits: Habit[]; commitments: Commitment[] } => {
  // Non-destructive: Preserve existing habits (and their completedDates), refresh reset template copy, and append missing reset habits
  const newHabitMap = new Map(newHabits.map((h) => [h.id, h]));
  const updatedExistingHabits = existingHabits.map((h) => {
    const template = newHabitMap.get(h.id);
    if (!template) return h;
    return {
      ...h,
      title: template.title,
      description: template.description,
      reasonWhy: template.reasonWhy,
      smallVersion: template.smallVersion,
      returnPlan: template.returnPlan,
    };
  });
  const existingHabitIds = new Set(existingHabits.map((h) => h.id));
  const habitsToAdd = newHabits.filter((h) => !existingHabitIds.has(h.id));

  const existingCommitmentIds = new Set(existingCommitments.map((c) => c.id));
  const commitmentsToAdd = newCommitments.filter((c) => !existingCommitmentIds.has(c.id));

  return {
    habits: [...habitsToAdd, ...updatedExistingHabits],
    commitments: [...commitmentsToAdd, ...existingCommitments],
  };
};
