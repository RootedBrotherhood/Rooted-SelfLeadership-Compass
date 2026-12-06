import { Habit, Commitment, Language } from '../types';
import { getLocalDateString } from './date';
import { RESET_CHALLENGES } from './resetGame';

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
        ? 'Gemeinsames Minimum: 15 Minuten Meditation oder Stille am Morgen (Form darf sanft sein), um den Tag in zentrierter Klarheit zu beginnen.'
        : isLv
        ? 'Kopīgais minimums: 15 minūtes meditācijas vai klusuma no rīta (forma drīkst būt saudzīga), lai sāktu dienu skaidrībā.'
        : 'Shared minimum: 15 minutes of meditation or stillness in the morning (form may be gentle) to start your day in centered clarity.',
      routineType: 'grounding',
      category: 'grounding',
      frequency: 'daily',
      smallVersion: isDe ? '2 Minuten ruhiges, tiefes Atmen in sanfter Form' : isLv ? '2 minūtes apzinātas elpošanas saudzīgā formā' : '2 minutes of conscious, gentle breathing',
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
        ? 'Gemeinsames Minimum: 15 Minuten Meditation/Stille am Abend, kurzer Abend-Rückblick mit den 3 Fragen (Wie fühle ich mich gerade? Wofür bin ich dankbar? Was habe ich heute gelernt?) & täglicher Check-in in der WhatsApp-Gruppe.'
        : isLv
        ? 'Kopīgais minimums: 15 minūtes meditācijas/klusuma vakarā, īss vakara atskats ar 3 jautājumiem (Kā es šobrīd jūtos? Par ko es esmu pateicīgs? Ko es šodien iemācījos?) un ikdienas čekins WhatsApp grupā.'
        : 'Shared minimum: 15 minutes of evening meditation/stillness, brief review with the 3 questions (How am I feeling right now? What am I grateful for? What did I learn today?) & daily check-in in the WhatsApp group.',
      routineType: 'clarity',
      category: 'mind',
      frequency: 'daily',
      smallVersion: isDe ? '2 Minuten ruhiges Ausatmen, 3 Abendfragen kurz beantworten & Lebenszeichen in WhatsApp' : isLv ? '2 minūtes mierīgas elpas, 3 vakara jautājumi & īsa ziņa WhatsApp' : '2 minutes of calm breathing, brief 3 evening questions & quick WhatsApp check-in',
      returnPlan: isDe ? 'Einfach heute Abend vor dem Schlafen kurz innehalten und die 3 Fragen beantworten' : isLv ? 'Vienkārši šovakar pirms miega īsi apstāties un atbildēt uz 3 jautājumiem' : 'Simply pause tonight before sleep for a brief breath and the 3 evening questions',
      minLevel: 1,
    },
    {
      id: 'reset-habit-abstinence',
      title: isDe
        ? 'Clean Shield (Gemeinsame Stimulationsgrenze)'
        : isLv
        ? 'Tīrs vairogs (Kopīgā stimulu robeža)'
        : 'Clean Shield (Shared Stimulus Boundary)',
      description: isDe
        ? 'Gemeinsames Minimum für die 10 aktiven Tage: kein Pornografiekonsum; kein privates Social-Media-Scrolling & keine Kurzvideos (Reels/Shorts/TikTok); kein Unterhaltungs-Streaming & keine Videospiele. Arbeit & Kursmaterial sind ausgenommen. Musik ist erlaubt.'
        : isLv
        ? 'Kopīgais minimums 10 aktīvajām dienām: bez pornogrāfijas; bez privātas sociālo tīklu ritināšanas un īsvideo (Reels/Shorts/TikTok); bez izklaides straumēšanas un videospēlēm. Darbs un kursa materiāli ir izņēmums. Mūzika ir atļauta.'
        : 'Shared minimum for the 10 active days: no pornography; no private social media scrolling & no short-form video (Reels/Shorts/TikTok); no entertainment streaming & no video games. Work & course material are exempt. Music is allowed.',
      routineType: 'abstinence',
      category: 'focus',
      frequency: 'daily',
      isAbstinenceTracker: true,
      smallVersion: isDe ? 'Bei Reiz 3 tiefe Atemzüge nehmen und kurz innehalten' : isLv ? 'Pie impulsa 3 dziļas elpas un apstāšanās' : 'Take 3 deep breaths and pause when an urge arises',
      returnPlan: isDe ? 'Sofort wieder in den geschützten Rahmen zurückkehren, kein Schamgefühl' : isLv ? 'Nekavējoties atgriezies savā ritmā bez vainas sajūtas' : 'Return immediately to your center, zero shame',
      minLevel: 1,
    },
    {
      id: 'reset-habit-morningpages',
      title: isDe
        ? 'Morning Pages (Freies Schreiben am Morgen)'
        : isLv
        ? 'Rīta lappuses (Morning Pages)'
        : 'Morning Pages (Free Morning Writing)',
      description: isDe
        ? 'Gemeinsames Minimum jeden Morgen: frei schreiben, ohne es schön machen zu müssen (3 Seiten sind eine Empfehlung, freies Schreiben oder 1 kurze Seite als sanfte Form — kein Zwang zu genau 3 handschriftlichen Seiten).'
        : isLv
        ? 'Kopīgais minimums katru rītu: brīvi rakstīt bez vajadzības rakstīt skaisti (3 lappuses kā ieteikums, brīva rakstīšana vai 1 īsa lappuse kā saudzīga forma).'
        : 'Shared minimum every morning: write freely without needing to make it pretty (3 pages recommended, or free writing / 1 short page as a gentle form — no rigid 3-handwritten-page requirement).',
      routineType: 'clarity',
      category: 'mind',
      frequency: 'daily',
      smallVersion: isDe ? '1 kurze Seite oder 3 Minuten freies Schreiben ohne Schönheitsdruck' : isLv ? '1 īsa lappuse vai 3 minūtes brīvas rakstīšanas' : '1 short page or 3 minutes of free writing without pressure',
      returnPlan: isDe ? 'Notizheft oder Schreibfeld für morgen früh bereitlegen' : isLv ? 'Šovakar sagatavot piezīmju bloku rītdienai' : 'Prepare your journal or writing space for tomorrow morning',
      minLevel: 1,
    },
    {
      id: 'reset-habit-coldwater',
      title: isDe
        ? 'Kälte, Bewegung & Körper (Persönlicher Plan)'
        : isLv
        ? 'Auksts ūdens, kustība & ķermenis (Personīgais plāns)'
        : 'Cold Water, Movement & Body (Personal Plan)',
      description: isDe
        ? 'Optionaler Baustein im persönlichen Plan: Kalt abduschen, kühles Wasser über Gesicht/Nacken, tägliche Bewegung oder Lesen — nur wenn es dich trägt und sicher ist.'
        : isLv
        ? 'Izvēles elements personīgajā plānā: auksta duša, vēss ūdens uz sejas/kakla, ikdienas kustība vai lasīšana — tikai tad, ja tas tevi atbalsta un ir droši.'
        : 'Optional module in your personal plan: cold shower, cool water over face/neck, daily movement, or reading — only if it supports you and is safe.',
      routineType: 'grounding',
      category: 'body',
      frequency: 'daily',
      smallVersion: isDe ? 'Kaltes Wasser über Handgelenke und Gesicht oder 5 Min Bewegung' : isLv ? 'Auksts ūdens uz plaukstu locītavām un sejas vai 5 min kustība' : 'Cold water splash on face and wrists or 5 min gentle movement',
      returnPlan: isDe ? 'Morgen früh sanft starten oder Baustein ohne Druck pausieren' : isLv ? 'Rīt no rīta sākt saudzīgi vai bez spiediena iepauzēt' : 'Start gently tomorrow morning or pause this optional module without pressure',
      minLevel: 2,
    },
    {
      id: 'reset-habit-digitalsunset',
      title: isDe
        ? 'Digital Sunset & Eigene Verzichtspunkte (Persönlicher Plan)'
        : isLv
        ? 'Digitālais saulriets & papildu atturība (Personīgais plāns)'
        : 'Digital Sunset & Personal Abstinence (Personal Plan)',
      description: isDe
        ? 'Optionaler Baustein im persönlichen Plan: Bildschirmfreier Abend, Buddy-Kontakt oder weitere persönliche Verzichtspunkte (z. B. Alkohol, Zucker/Junkfood, Freizeit-Cannabis, weniger Koffein/Nikotin) — nur wenn es trägt und sicher ist.'
        : isLv
        ? 'Izvēles elements personīgajā plānā: vakars bez ekrāna, Buddy kontakts vai papildu personīgie atturības punkti (piem., alkohols, cukurs/neveselīga pārtika, mazāk kofeīna/nikotīna) — tikai tad, ja tas ir droši.'
        : 'Optional module in your personal plan: screen-free evening, buddy check-in, or personal abstinence points (e.g. alcohol, sugar/junk food, recreational cannabis, less caffeine/nicotine) — only when supportive and safe.',
      routineType: 'wellbeing',
      category: 'focus',
      frequency: 'daily',
      smallVersion: isDe ? '15 Minuten vor dem Schlafen Smartphone weglegen' : isLv ? '15 minūtes pirms miega nolikt telefonu' : 'Put phone away 15 minutes before sleep',
      returnPlan: isDe ? 'Persönlichen Plan entspannt anpassen, sodass er im Alltag trägt' : isLv ? 'Mierīgi pielāgot personīgo plānu savai ikdienai' : 'Calmly adapt your personal plan so it genuinely supports your daily life',
      minLevel: 2,
    },
  ];
};

export const RESET_GOAL_ID = 'reset-goal-10day';

export const hasGivenCorePromise = (commitments: readonly Commitment[] | undefined): boolean =>
  commitments?.some((commitment) => commitment.id === 'reset-commitment-core') ?? false;

export const canStartReset = (step: number, acknowledgedSafety: boolean, acceptedCommitments: Commitment[]): boolean =>
  step === 4 && acknowledgedSafety && hasGivenCorePromise(acceptedCommitments);

export const shouldOpenOnboardingKickoff = (startReset: boolean | undefined, resetEnabled: boolean | undefined): boolean =>
  Boolean(startReset && !resetEnabled);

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

export const getResetChallengeHabits = (
  challengeIds: string[],
  customChallenges: import('../types').ResetCustomChallenge[],
  language: Language
): Habit[] => {
  const selectedIds = new Set(challengeIds);
  const todayStr = getLocalDateString();
  const createdDate = new Date().toISOString();
  const baseHabits = getResetHabitTemplates(language);

  return [
    ...RESET_CHALLENGES.filter((challenge) => selectedIds.has(challenge.id)).map((challenge) => {
      const base = baseHabits.find((habit) => habit.id === challenge.habitId);
      return {
        id: challenge.habitId,
        title: challenge.title[language],
        description: base?.description || challenge.title[language],
        routineType: base?.routineType || 'wellbeing',
        category: base?.category || 'focus',
        frequency: 'daily' as const,
        goalId: RESET_GOAL_ID,
        linkedSkillId: 'skill-grounding',
        completedDates: [],
        abstinenceStartDate: challenge.id === 'clean-shield' ? todayStr : undefined,
        cleanDaysTarget: challenge.id === 'clean-shield' ? 10 : undefined,
        reasonWhy: base?.description || challenge.title[language],
        smallVersion: base?.smallVersion || challenge.title[language],
        returnPlan: base?.returnPlan || challenge.title[language],
        createdAt: createdDate,
      };
    }),
    ...customChallenges.map((challenge) => ({
      id: challenge.id,
      title: challenge.title,
      description: challenge.title,
      routineType: 'personal' as const,
      category: 'focus' as const,
      frequency: 'daily' as const,
      goalId: RESET_GOAL_ID,
      linkedSkillId: 'skill-grounding',
      completedDates: [],
      reasonWhy: challenge.title,
      smallVersion: challenge.title,
      returnPlan: challenge.title,
      createdAt: createdDate,
    })),
  ];
};

const LEGACY_CHALLENGE_TITLES: Record<string, string> = {
  'Morgenstille & Meditation (15 Min)': 'morning-routine',
  'Morning Stillness & Meditation (15 min)': 'morning-routine',
  'Rīta klusums & meditācija (15 min)': 'morning-routine',
  'Abend-Check-in & Meditation (15 Min)': 'evening-checkin',
  'Evening Check-In & Meditation (15 min)': 'evening-checkin',
  'Vakara pārskats & meditācija (15 min)': 'evening-checkin',
  'Clean Shield (Gemeinsame Stimulationsgrenze)': 'clean-shield',
  'Clean Shield (Shared Stimulus Boundary)': 'clean-shield',
  'Tīrs vairogs (Kopīgā stimulu robeža)': 'clean-shield',
};

export const resolveResetChallengeId = (habit: Pick<Habit, 'id' | 'title'>): string | undefined => {
  const legacyIds: Record<string, string> = {
    'reset-habit-stillness': 'morning-routine',
    'reset-habit-reflection': 'evening-checkin',
    'reset-habit-abstinence': 'clean-shield',
    'reset-challenge-cold-shower': 'cold-shower',
    'reset-challenge-reading': 'reading',
    'reset-challenge-yoga': 'yoga',
    'reset-challenge-walk': 'walk',
    'reset-challenge-breathing': 'breathing',
  };
  return legacyIds[habit.id] || LEGACY_CHALLENGE_TITLES[habit.title];
};

export const getResetDefaultGoal = (language: Language): import('../types').Goal => {
  const isDe = language === 'de';
  const isLv = language === 'lv';
  return {
    id: RESET_GOAL_ID,
    title: isDe
      ? 'Zwei-Wochen-Reset: Reizreduktion, Stille & innere Klarheit'
      : isLv
      ? 'Divu nedēļu Reset: Stimulu mazināšana, klusums un skaidrība'
      : 'Two-Week Reset: Stimulus Reduction, Stillness & Inner Clarity',
    whyItMatters: isDe
      ? 'Gemeinsames Minimum über 10 aktive Tage (2× 15 Min Meditation/Stille, Morning Pages, 3 Abendfragen, täglicher WhatsApp-Check-in & schlanke Stimulationsgrenze), um meinen inneren Kompass klar wahrzunehmen.'
      : isLv
      ? 'Kopīgais minimums 10 aktīvajās dienās (2× 15 min meditācija/klusums, Morning Pages, 3 vakara jautājumi, ikdienas WhatsApp čekins un stimulu robeža), lai skaidri sajustu savu iekšējo kompasu.'
      : 'Shared minimum across 10 active days (2× 15 min meditation/stillness, Morning Pages, 3 evening questions, daily WhatsApp check-in & lean stimulus boundary) to reconnect with my inner compass.',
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
        ? 'Zwei-Wochen-Reset: Gemeinsames Minimum & Selbstführung'
        : isLv
        ? 'Divu nedēļu Reset: Kopīgais minimums & pašvadība'
        : 'Two-Week Reset: Shared Minimum & Self-Leadership',
      description: isDe
        ? 'Verpflichtung für die 10 aktiven Reset-Tage: 2× 15 Min Meditation/Stille, Morning Pages, kurzer Abend-Rückblick (3 Fragen), täglicher Check-in in der WhatsApp-Gruppe und die gemeinsame Stimulationsgrenze.'
        : isLv
        ? 'Apņemšanās 10 aktīvajām Reset dienām: 2× 15 min meditācija/klusums, Morning Pages, īss vakara atskats (3 jautājumi), ikdienas čekins WhatsApp grupā un kopīgā stimulu robeža.'
        : 'Commitment for the 10 active Reset days: 2× 15 min meditation/stillness, Morning Pages, brief evening review (3 questions), daily WhatsApp group check-in, and the shared stimulus boundary.',
      reasonWhy: isDe
        ? 'Um meinen inneren Kompass wieder klar wahrzunehmen und nicht länger reaktiv im Autopiloten zu leben.'
        : isLv
        ? 'Lai skaidri sajustu iekšējo kompasu un vairs nedzīvotu reaktīvi autopilotā.'
        : 'To clearly reconnect with my inner compass and stop drifting on reactive autopilot.',
      frequency: 'daily',
      status: 'active',
      category: 'wellbeing',
      smallVersion: isDe
        ? 'Sanfte Form der Stille, 1 kurze Seite schreiben, die 3 Abendfragen und ein kurzes Lebenszeichen in der WhatsApp-Gruppe'
        : isLv
        ? 'Saudzīgs klusums, 1 īsa lappuse, 3 vakara jautājumi un īsa ziņa WhatsApp grupā'
        : 'Gentle stillness, 1 short page of writing, the 3 evening questions, and a brief check-in in the WhatsApp group',
      returnPlan: isDe
        ? 'Ohne Schuldgefühle sofort beim nächsten Tagesimpuls wieder anknüpfen'
        : isLv
        ? 'Bez vainas sajūtas nekavējoties turpināt ar nākamo dienas impulsu'
        : 'Re-engage cleanly with the next daily impulse without self-condemnation',
      nextConcreteAction: isDe
        ? 'Tagesimpuls lesen & Abend-Check-in mit den 3 Fragen ausfüllen'
        : isLv
        ? 'Izlasīt šodienas impulsu un aizpildīt 3 vakara jautājumus'
        : 'Read today’s impulse & complete the 3 evening review questions',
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
  // Non-destructive: Preserve existing habits, append only missing reset habits
  const existingHabitIds = new Set(existingHabits.map((h) => h.id));
  const habitsToAdd = newHabits.filter((h) => !existingHabitIds.has(h.id));

  const existingCommitmentIds = new Set(existingCommitments.map((c) => c.id));
  const commitmentsToAdd = newCommitments.filter((c) => !existingCommitmentIds.has(c.id));

  return {
    habits: [...habitsToAdd, ...existingHabits],
    commitments: [...commitmentsToAdd, ...existingCommitments],
  };
};
