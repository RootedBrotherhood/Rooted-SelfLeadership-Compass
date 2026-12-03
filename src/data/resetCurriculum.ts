import { Language } from '../types';

export interface ResetOriginalStandards {
  level1: string[];
  level2: string[];
  note?: string;
}

export interface ResetCompassCompanion {
  impulse: string;
  reflectionPrompt: string;
  microAction: string;
  safeAlternative?: string;
}

export interface ResetDayCurriculum {
  dayNumber: number;
  stage: 'roots' | 'trunk' | 'direction';
  stageTitle: string;
  title: string;
  subtitle: string;
  coreFocus: string;
  originalStandards: ResetOriginalStandards;
  compassCompanion: ResetCompassCompanion;
  communityTopic: string;
  hasVideoAudioMaterial: boolean;
  materialStatusText?: string;
  isPrivateLetterDay?: boolean;
}

export const RESET_CURRICULUM_EN: ResetDayCurriculum[] = [
  {
    dayNumber: 0,
    stage: 'roots',
    stageTitle: 'Phase 1: Roots & State (Days 0–3)',
    title: 'Day 0: Arrival, Alignment & Commitment',
    subtitle: 'Preparing for the 10-Day Reset',
    coreFocus: 'Clarify intention, connect with your buddy, and step into the container.',
    originalStandards: {
      level1: [
        'Commit to 10 days of radical honesty & chosen abstinence',
        'Reserve dedicated morning & evening practice slots (2x 15 min stillness/meditation)',
        'Prepare notebook for Morning Pages',
        'Reach out to your Reset Buddy & agree on daily check-in times',
      ],
      level2: [
        'Prepare Digital Detox: turn off notifications, remove social apps from phone',
        'Clear kitchen: remove refined sugar, alcohol, and ultra-processed food',
        'Prepare cold water / cold shower practice for the coming days',
      ],
      note: 'The Original Standards provide the battle-tested framework of the 10-Day Reset. Consciously choose Level 1 or Level 2.',
    },
    compassCompanion: {
      impulse: 'A reset doesn’t start with rushing; it begins with a quiet, decisive commitment.',
      reflectionPrompt: 'What is my deepest intention for these 10 days? Which area of my life calls most urgently for clarity?',
      microAction: 'Write down a single honest sentence as your guiding star for the next 10 days.',
    },
    communityTopic: 'Introductions in Skool Classroom: Share your Why & greet your buddy.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Kick-off call recording will be posted after the live session',
  },
  {
    dayNumber: 1,
    stage: 'roots',
    stageTitle: 'Phase 1: Roots & State (Days 0–3)',
    title: 'Day 1: Baseline & Radical Honesty',
    subtitle: 'Where do I truly stand?',
    coreFocus: 'Observe without sugarcoating and without judgment.',
    originalStandards: {
      level1: [
        '2x 15 minutes meditation / silent sitting',
        'Morning Pages (3 handwritten pages of unfiltered thoughts)',
        'Evening check-in with yourself',
        'Quick message to buddy: "Day 1 completed"',
        'Full adherence to your chosen abstinence',
      ],
      level2: [
        'Cold water in the morning (at least 60s cold shower)',
        'Clean eating: no refined sugar, whole foods',
        'Digital detox: no social media, screens strictly for focused work',
      ],
    },
    compassCompanion: {
      impulse: 'You have nothing to prove or fix today. Simply look at the forest of your life exactly as it is.',
      reflectionPrompt: 'Where do I stand across my three levels — Roots (energy & values), Trunk (rhythm & habits), and Crown (projects & creative output)?',
      microAction: 'Record your honest baseline in today’s check-in without judging yourself.',
    },
    communityTopic: 'Daily impulse in Skool Classroom: Radical honesty with oneself.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Daily audio will be made available in the classroom',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: 'Phase 1: Roots & State (Days 0–3)',
    title: 'Day 2: Sensory Reduction & Stillness',
    subtitle: 'Dopamine Reset & Sensory Deprivation',
    coreFocus: 'Recognize sensory overload and learn to sit with stillness.',
    originalStandards: {
      level1: [
        '2x 15 minutes stillness / meditation',
        'Morning Pages upon waking',
        'Mindful media fast during meals and transitions',
        'Buddy check-in in the evening',
        'Maintain abstinence',
      ],
      level2: [
        'Strict digital detox: phone exclusively for essential calls, grayscale mode active',
        'No audio input during walks or driving (no podcasts, no music)',
        'Cold water in the morning',
      ],
    },
    compassCompanion: {
      impulse: 'Silence is loud at first. When external distraction drops away, the nervous system speaks.',
      reflectionPrompt: 'How does my body react to the lack of quick dopamine hits and constant stimulation?',
      microAction: 'Treat yourself to 10 minutes of conscious sitting by the window or walking without headphones.',
    },
    communityTopic: 'Forum Discussion: First withdrawal symptoms, FOMO, and how we meet them with presence.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Meditation track will be provided in the course area',
  },
  {
    dayNumber: 3,
    stage: 'roots',
    stageTitle: 'Phase 1: Roots & State (Days 0–3)',
    title: 'Day 3: Body Appreciation & Tangible Care',
    subtitle: 'The body as foundation, not an instrument',
    coreFocus: 'Tangible physical care over purely sensory routines.',
    originalStandards: {
      level1: [
        '2x 15 minutes meditation',
        'Morning Pages',
        'At least 20 minutes of conscious movement in fresh air',
        'Buddy check-in & evening reflection',
        'Maintain abstinence',
      ],
      level2: [
        'Intensify cold water practice (e.g. 2 min cold plunge or cold shower)',
        'Sleep hygiene: zero screens 60 min before bed, cool dark room',
        'Nutritious whole foods, ample hydration (min. 2.5L water)',
      ],
    },
    compassCompanion: {
      impulse: 'Your body carries you through every storm. It is not an object that must simply perform, but your oldest and truest ally.',
      reflectionPrompt: 'What tangible physical care does my body genuinely need today (e.g. warm nourishing food, deep stretching, 30 min earlier to sleep, gentle walking)?',
      microAction: 'Offer your body one undivided act of care today — not a duty, but a genuine gift.',
    },
    communityTopic: 'Body impulse in Skool Classroom: Physical presence and grounding.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Practice video will be shared in classroom',
  },
  {
    dayNumber: 4,
    stage: 'trunk',
    stageTitle: 'Phase 2: Trunk & Patterns (Days 4–7)',
    title: 'Day 4: Craving, Resistance & Somatic Awareness',
    subtitle: 'Body Scan as Core Practice',
    coreFocus: 'Understanding cravings and escape impulses as signals from the nervous system.',
    originalStandards: {
      level1: [
        '2x 15 minutes meditation (Focus: Guided Body Scan)',
        'Morning Pages: observing cravings and inner resistance',
        'Evening check-in & buddy confirmation',
        'Maintain abstinence — observe escape impulses somatically rather than acting on them',
      ],
      level2: [
        'Cold water in the morning',
        'Deepened mindfulness pauses: take 3 conscious breaths into the body whenever resistance arises',
        'Continue digital detox & clean eating',
      ],
    },
    compassCompanion: {
      impulse: 'Cravings are not enemies; they are calls for soothing. Resistance shows you precisely where growth begins.',
      reflectionPrompt: 'Where in my body do I feel the impulse to run away or distract myself? Can I breathe with it for 3 minutes without acting?',
      microAction: 'Complete a 5-minute body scan today from the soles of your feet to the crown of your head.',
    },
    communityTopic: 'Live Q&A / Somatic Check-in in Zoom/Skool: Sitting with resistance.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Guided audio body scan coming soon',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: 'Phase 2: Trunk & Patterns (Days 4–7)',
    title: 'Day 5: Shadow Work Preparation & Projections',
    subtitle: 'Preparation for the Protected Circle',
    coreFocus: 'Reflection prior to the guided session — no forced solo trauma work, no pressure to disclose.',
    originalStandards: {
      level1: [
        '2x 15 minutes stillness / contemplation',
        'Morning Pages: preparation notes for the guided brotherhood call',
        'Evening check-in & exchange with buddy',
        'Maintain abstinence',
      ],
      level2: [
        'Cold water in the morning',
        'Deepened written reflection on projections in your journal',
      ],
      note: 'Shadow work takes place in the moderated, protected group call. Do not attempt unguided trauma inventory on your own.',
    },
    compassCompanion: {
      impulse: 'What triggers us most intensely in others often carries a disowned part of ourselves.',
      reflectionPrompt: 'What behavior in other men triggers immediate irritation or judgment in me? What part of that do I know or fear in myself?',
      microAction: 'Privately note down one projection without shame. This page belongs solely to you.',
      safeAlternative: 'Safe Alternative: If you cannot attend the live session or feel emotionally overwhelmed: Take a peaceful walk in nature instead and reflect on your healthy boundaries. No one is ever pressured to disclose personal trauma.',
    },
    communityTopic: 'Guided Brotherhood Live Call (Protected container without recording of private shares).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Zoom link available in Skool calendar',
  },
  {
    dayNumber: 6,
    stage: 'trunk',
    stageTitle: 'Phase 2: Trunk & Patterns (Days 4–7)',
    title: 'Day 6: Inner Leadership — The 4 Archetypes',
    subtitle: 'Symbolic perspectives: King, Warrior, Magician & Lover',
    coreFocus: 'Inner leadership and resolve as a symbolic map — no psychological diagnosis, no additional mandatory tasks.',
    originalStandards: {
      level1: [
        '2x 15 minutes meditation / silent sitting',
        'Morning Pages',
        'Maintain core baseline standards (no extra mandatory tasks)',
        'Evening check-in & brief message to buddy',
        'Maintain abstinence',
      ],
      level2: [
        'Cold water in the morning',
        'Continue nutrition & detox standards',
      ],
      note: 'The four archetypes serve as symbolic orientation, not psychological diagnosis or performance test.',
    },
    compassCompanion: {
      impulse: 'The archetypes are powers of inner leadership: The King brings order and vision. The Warrior sets boundaries and takes action. The Magician perceives deeper patterns. The Lover connects and feels life.',
      reflectionPrompt: 'Where in my life today do I need the calm dignity of the King, the clear boundary of the Warrior, the insight of the Magician, or the warmth of the Lover?',
      microAction: 'Choose one archetype quality today as a conscious guiding focus for a concrete situation.',
    },
    communityTopic: 'Classroom / Forum: Which archetypal perspective brings you the greatest clarity today?',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Theory module will be provided in course area',
  },
  {
    dayNumber: 7,
    stage: 'trunk',
    stageTitle: 'Phase 2: Trunk & Patterns (Days 4–7)',
    title: 'Day 7: The Architecture of the Self',
    subtitle: 'Body, Emotion, Thought & Witnessing Awareness',
    coreFocus: 'The four layers of experience as a reflection map — a gentle bridge to Day 8.',
    originalStandards: {
      level1: [
        '2x 15 minutes stillness',
        'Morning Pages',
        'Evening check-in & buddy confirmation',
        'Maintain abstinence',
      ],
      level2: [
        'Cold water in the morning',
        'Continue detox & clean eating',
      ],
      note: 'Your baseline standards continue without added pressure. Use the four layers as a map of pausing.',
    },
    compassCompanion: {
      impulse: 'You are not your fleeting thoughts, not your momentary emotions, and not your body sensations. You are the conscious awareness that witnesses them all.',
      reflectionPrompt: 'Take two minutes: What does the body feel? What emotion is present? What thought drifts by? And who is the calm observer behind them?',
      microAction: 'Pause three times today for 60 seconds and simply observe the four layers (body, emotion, thought, observer).',
    },
    communityTopic: 'Classroom discussion: The witness space — preparing for Day 8 (Mortality & Realignment).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Audio impulse on the Architecture of the Self coming in classroom',
  },
  {
    dayNumber: 8,
    stage: 'direction',
    stageTitle: 'Phase 3: Direction & Integration (Days 8–10)',
    title: 'Day 8: Mortality, Realignment & Vital Breathing',
    subtitle: 'Memento Mori & Breath of Renewal',
    coreFocus: 'Realignment to what truly matters through the lens of life’s finitude.',
    originalStandards: {
      level1: [
        '2x 15 minutes meditation',
        'Morning Pages: writing on mortality and priorities',
        'Breathwork practice (Vital Breathing only if medically suitable)',
        'Buddy call & evening check-in',
        'Maintain abstinence',
      ],
      level2: [
        'Cold water in the morning',
        'Intensive breath session or conscious fasting window',
      ],
      note: 'Important safety notice: Vital Breathing is a self-exploration practice, not a medical intervention.',
    },
    compassCompanion: {
      impulse: 'Your time is finite. What seems urgent today fades in the face of mortality. What remains?',
      reflectionPrompt: 'If I had exactly one year left to live: What would I stop doing immediately? What would I begin today without delay?',
      microAction: 'Breathe deeply and gently into your chest and belly for 5 minutes. Feel the gift of living breath.',
      safeAlternative: 'Gentle Safe Alternative: In case of dizziness, discomfort, pregnancy, or cardiovascular conditions, stop Vital Breathing immediately. Use gentle 4-4 box breathing instead (inhale 4s, hold 4s, exhale 4s, hold 4s) or rest comfortably with one hand on your heart.',
    },
    communityTopic: 'Live Breathwork Session / Video guidance in Skool Classroom.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Breathwork audio track will be available in Skool classroom',
  },
  {
    dayNumber: 9,
    stage: 'direction',
    stageTitle: 'Phase 3: Direction & Integration (Days 8–10)',
    title: 'Day 9: Self-Remembrance & The 30-Day Step',
    subtitle: 'Building the Bridge into Everyday Reality',
    coreFocus: 'The ONE concrete next step for the next 30 days — no unrealistic overload plan.',
    originalStandards: {
      level1: [
        '2x 15 minutes stillness / meditation',
        'Morning Pages: defining your 30-day step',
        'Buddy exchange: mirror your 30-day anchor to each other',
        'Evening check-in',
        'Maintain abstinence until the closing circle',
      ],
      level2: [
        'Cold water in the morning',
        'Planning post-reset routines (clean eating & digital boundaries in daily life)',
      ],
    },
    compassCompanion: {
      impulse: 'A reset is useless if it evaporates on Day 11. True mastery lies in anchoring a single habit unshakably into everyday life.',
      reflectionPrompt: 'Which SINGLE practice from these 10 days will I carry forward as a non-negotiable anchor into my next 30 days?',
      microAction: 'Formulate your 30-day step in one clear sentence and enter it into your Compass.',
    },
    communityTopic: 'Announcement and preparation for tomorrow’s closing ceremony.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Integration guide PDF coming in course area',
  },
  {
    dayNumber: 10,
    stage: 'direction',
    stageTitle: 'Phase 3: Direction & Integration (Days 8–10)',
    title: 'Day 10: Completion, Private Letter & Brotherhood',
    subtitle: 'Ceremonial Circle & Commitment to Yourself',
    coreFocus: 'Private letter to your future self — protecting intimacy within the circle.',
    originalStandards: {
      level1: [
        '2x 15 minutes stillness / gratitude',
        'Write your private commitment letter to your future self (seal or store privately)',
        'Attend the closing circle (Live Call)',
        'Closing conversation & honest feedback with your buddy',
        'Consciously and ceremoniously complete the 10-day abstinence',
      ],
      level2: [
        'Ceremonial cold plunge or cold water jump as a rite of passage',
        'Conscious break of fast with whole, nourishing foods',
      ],
      note: 'The letter to yourself is not saved in the app. In the circle, you share only one single voluntary sentence.',
    },
    compassCompanion: {
      impulse: 'You stayed the course for 10 days, looked honestly, and created space for clarity. Honor this path.',
      reflectionPrompt: 'What have I learned about my true strength in these 10 days? Who am I when I remain faithful to myself?',
      microAction: 'Finish your private letter. Then choose one resonant sentence (your snippet) to share with your brothers.',
    },
    communityTopic: 'Live Closing Ceremony in Zoom/Skool: Shared brotherhood circle.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Live call link in Skool calendar',
    isPrivateLetterDay: true,
  },
];

export const RESET_CURRICULUM_DE: ResetDayCurriculum[] = [
  {
    dayNumber: 0,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 0: Ankommen, Ausrichten & Selbstverpflichtung',
    subtitle: 'Vorbereitung auf den 10-Tage-Reset',
    coreFocus: 'Absicht klären, Buddy kontaktieren und den geschützten Raum betreten.',
    originalStandards: {
      level1: [
        'Selbstverpflichtung zu 10 Tagen radikaler Ehrlichkeit & Abstinenz festlegen',
        'Feste Zeiten für Morgen- & Abendpraxis reservieren (2x 15 Min Stille/Meditation)',
        'Notizbuch für die Morgenseiten bereitstellen',
        'Kontakt zum persönlichen Reset-Buddy aufnehmen & Check-in-Zeiten vereinbaren',
      ],
      level2: [
        'Bildschirmruhe vorbereiten: Benachrichtigungen deaktivieren, Social-Apps vom Startbildschirm nehmen',
        'Küche klären: Zucker, Alkohol und verarbeitete Nahrungsmittel entfernen',
        'Kaltwasserdusche / Kältepraxis für die kommenden Tage vorbereiten',
      ],
      note: 'Die Original-Standards sind das erprobte Gerüst des 10-Tage-Resets. Wähle bewusst Stufe 1 oder Stufe 2.',
    },
    compassCompanion: {
      impulse: 'Ein Reset beginnt nicht mit Hektik, sondern mit einer klaren, lautlosen Entscheidung.',
      reflectionPrompt: 'Was ist meine tiefste Absicht für diese 10 Tage? Welcher Lebensbereich ruft am lautesten nach Klarheit?',
      microAction: 'Schreibe einen einzigen ehrlichen Satz als Leitstern für die nächsten 10 Tage auf.',
    },
    communityTopic: 'Vorstellungsrunde im Skool-Classroom: Dein Warum teilen & Buddy grüßen.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Aufzeichnung des Auftakts folgt nach dem Live-Termin',
  },
  {
    dayNumber: 1,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 1: Ausgangslage & ehrliche Bestandsaufnahme',
    subtitle: 'Wo stehe ich wirklich?',
    coreFocus: 'Wahrnehmen ohne Beschönigung und ohne Verurteilung.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation / stilles Sitzen',
        'Morgenseiten (3 handschriftliche Seiten ungefilterte Gedanken)',
        'Abendlicher Check-in mit sich selbst',
        'Kurze Nachricht an den Buddy: „Tag 1 vollendet“',
        'Vollständige Einhaltung der vereinbarten Abstinenz',
      ],
      level2: [
        'Kaltes Wasser am Morgen (mind. 60 Sek. kalt duschen)',
        'Ernährung: einfach und ohne raffinierten Zucker',
        'Bildschirmruhe: Kein soziale Medien, Bildschirme nur für Arbeitsfokus',
      ],
    },
    compassCompanion: {
      impulse: 'Du musst heute nichts beweisen oder reparieren. Sieh den Wald deines Lebens einfach an, wie er ist.',
      reflectionPrompt: 'Wo stehe ich in meinen drei Ebenen – Wurzeln (Energie & Werte), Stamm (Rhythmus) und Krone (Projekte)?',
      microAction: 'Erfasse deine Ausgangslage heute im Check-in, ohne dich dafür zu verurteilen.',
    },
    communityTopic: 'Tagesimpuls im Skool-Klassenzimmer: Radikale Ehrlichkeit mit sich selbst.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Tages-Audio folgt im Kursbereich',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 2: Reizreduktion & Stille',
    subtitle: 'Reiz-Reset & Reizentzug',
    coreFocus: 'Reizüberflutung erkennen und lernen, Stille auszuhalten.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Meditation',
        'Morgenseiten am Morgen',
        'Bewusster Medienverzicht während Mahlzeiten und Übergängen',
        'Buddy-Check-in am Abend',
        'Abstinenz halten',
      ],
      level2: [
        'Strikter Bildschirmruhe: Smartphone nur für elementare Anrufe, Graustufenmodus',
        'Kein Audio-Input beim Gehen oder Autofahren (keine Podcasts, keine Musik)',
        'Kaltes Wasser am Morgen',
      ],
    },
    compassCompanion: {
      impulse: 'Stille ist am Anfang laut. Wenn die Ablenkung wegfällt, meldet sich das Nervensystem.',
      reflectionPrompt: 'Wie reagiert mein Körper auf den Mangel an schnellen Kicks und ständigen Reizen?',
      microAction: 'Gönne dir heute 10 Minuten bewusstes Sitzen am Fenster oder Gehen ohne Kopfhörer.',
    },
    communityTopic: 'Forum-Austausch: Erste Entzugserscheinungen, FOMO und wie wir damit umgehen.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Meditationstrack wird für die nächste Kohorte bereitgestellt',
  },
  {
    dayNumber: 3,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 3: Körper-Wertschätzung & konkrete Fürsorge',
    subtitle: 'Der Körper als Fundament, nicht als Werkzeug',
    coreFocus: 'Konkrete physische Fürsorge statt rein sensorischer Übungen.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation',
        'Morgenseiten',
        'Mindestens 20 Minuten bewusste Bewegung an der frischen Luft',
        'Buddy-Kontakt & Abend-Check-in',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltwasser-Praxis intensivieren (z. B. 2 Minuten Kaltbad oder kalte Dusche)',
        'Schlafhygiene: 60 Minuten vor dem Schlafen kein Bildschirm, dunkles kühles Zimmer',
        'Reines Vollwertessen, ausreichend Flüssigkeit (mind. 2,5L Wasser)',
      ],
    },
    compassCompanion: {
      impulse: 'Dein Körper trägt dich durch jeden Sturm. Er ist kein Funktionsobjekt, das nur funktionieren muss, sondern dein ältester Verbündeter.',
      reflectionPrompt: 'Welche ganz konkrete physische Fürsorge braucht mein Körper heute wirklich (z. B. warmes nährendes Essen, ausgiebiges Dehnen, 30 Min früher schlafen, sanftes Spazieren)?',
      microAction: 'Schenke deinem Körper heute eine ungeteilte Handlung der Zuwendung – kein Pflichtprogramm, sondern echte Wohltat.',
    },
    communityTopic: 'Körper-Impuls im Skool-Klassenzimmer: Physische Präsenz und Erdung.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Praxis-Video folgt im Classroom',
  },
  {
    dayNumber: 4,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 4: Verlangen, Widerstand & Körperwahrnehmung',
    subtitle: 'Körperscan als Hauptpraxis',
    coreFocus: 'Verlangen und Fluchtimpulse als Signale des Nervensystems verstehen.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation (Schwerpunkt: geführter Körperscan)',
        'Morgenseiten: Beobachtung von Verlangen und Widerständen',
        'Abend-Check-in & Buddy-Meldung',
        'Abstinenz halten – Fluchtimpulse somatisch beobachten statt auszuagieren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Verstärkte Achtsamkeitspausen: Bei jedem Widerstand 3 Atemzüge im Körper verweilen',
        'Bildschirmruhe & klare Ernährung weiterführen',
      ],
    },
    compassCompanion: {
      impulse: 'Verlangen ist kein Feind, sondern ein Ruf nach Beruhigung. Widerstand zeigt dir genau, wo das Wachstum beginnt.',
      reflectionPrompt: 'Wo im Körper spüre ich den Impuls wegzulaufen oder mich abzulenken? Kann ich 3 Minuten lang damit atmen, ohne zu handeln?',
      microAction: 'Mache heute einen 5-minütigen Körperscan von den Fußsohlen bis zum Scheitel.',
    },
    communityTopic: 'Live-Q&A / Körper-Check im Zoom/Skool-Raum: Mit Widerständen sein.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Geführter Audio-Körperscan folgt in Kürze',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 5: Vorbereitung Schattenarbeit & Projektionen',
    subtitle: 'Vorbereitung auf den geschützten Kreis',
    coreFocus: 'Reflexion im Vorfeld der geführten Sitzung – kein Solo-Zwang, kein Offenbarungsdruck.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Kontemplation',
        'Morgenseiten: Notizen zur Vorbereitung auf den geführten Brotherhood-Call',
        'Abendlicher Check-in & Austausch mit dem Buddy',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Vertiefte schriftliche Auseinandersetzung mit Projektionen im Notizbuch',
      ],
      note: 'Schattenarbeit findet im moderierten, geschützten Gruppen-Call statt. Mache kein unbegleitetes Trauma-Inventar auf eigene Faust.',
    },
    compassCompanion: {
      impulse: 'Was uns an anderen am stärksten triggert, trägt oft einen verdrängten Teil von uns selbst in sich.',
      reflectionPrompt: 'Welche Verhaltensweise bei anderen Menschen bringt mich sofort in Aufruhr? Was davon kenne oder fürchte ich in mir?',
      microAction: 'Notiere dir privat eine Projektion, ohne dich dafür zu schämen. Dieser Zettel gehört nur dir.',
      safeAlternative: 'Sichere Alternative: Falls du an der Live-Sitzung nicht teilnehmen kannst oder dich emotional überfordert fühlst: Mache stattdessen einen ruhigen Spaziergang in der Natur und reflektiere über deine persönlichen gesunden Grenzen. Niemand wird zu Offenbarungen gezwungen.',
    },
    communityTopic: 'Geführter Brotherhood Live-Call (Geschützter Raum ohne Aufzeichnung privater Bekenntnisse).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Zoom-Link im Skool-Kalender (geschützter Live-Call)',
  },
  {
    dayNumber: 6,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 6: Innere Führung — Die 4 Archetypen',
    subtitle: 'Symbolische Perspektiven: König, Krieger, Magier & Liebhaber',
    coreFocus: 'Innere Führung und Tatkraft als symbolische Landkarte – keine Persönlichkeitsdiagnose, keine zusätzlichen Pflichtaufgaben.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation / stilles Sitzen',
        'Morgenseiten',
        'Tägliche Basisstandards beibehalten (keine zusätzlichen Pflichtaufgaben)',
        'Abend-Check-in & kurze Nachricht an den Buddy',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Ernährung & Reizreduktion weiterführen',
      ],
      note: 'Die vier Archetypen dienen als symbolische Orientierung, nicht als psychologische Diagnose oder Leistungsprüfung.',
    },
    compassCompanion: {
      impulse: 'Die Archetypen sind Kräfte der inneren Führung: Der König stiftet Ordnung und Weitsicht. Der Krieger setzt Grenzen und handelt. Der Magier durchschaut Zusammenhänge. Der Liebhaber verbindet und spürt das Leben.',
      reflectionPrompt: 'Wo in meinem Leben braucht es heute die ruhende Würde des Königs, die klare Grenze des Kriegers, die Einsicht des Magiers oder die Verbundenheit des Liebhabers?',
      microAction: 'Wähle für den heutigen Tag eine einzige Qualität (König, Krieger, Magier oder Liebhaber) als bewusstes Leitmotiv für eine konkrete Situation.',
    },
    communityTopic: 'Classroom / Forum: Welche archetypische Perspektive schenkt dir heute die meiste Klarheit?',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Theoriemodul wird im Kursbereich bereitgestellt',
  },
  {
    dayNumber: 7,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 7: Die Architektur des Selbst',
    subtitle: 'Körper, Emotion, Gedanke & wahrnehmende Aufmerksamkeit',
    coreFocus: 'Die vier Ebenen des Erlebens als Reflexionskarte – keine zusätzliche Pflichtübung, sondern Brücke zu Tag 8.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille',
        'Morgenseiten',
        'Abendlicher Check-in & Buddy-Meldung',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Reizreduktion & klare Ernährung weiterführen',
      ],
      note: 'Auch heute gelten deine Basisstandards ohne Zusatzdruck. Nutze die vier Ebenen als Landkarte des Innehaltens.',
    },
    compassCompanion: {
      impulse: 'Du bist nicht deine flüchtigen Gedanken, nicht deine momentanen Emotionen und nicht deine Körpersensationen. Du bist das bewusste Gewahrsein, das all dies wahrnehmen kann.',
      reflectionPrompt: 'Nimm dir zwei Minuten: Was spürt der Körper? Welches Gefühl ist da? Welcher Gedanke zieht vorbei? Und wer ist der ruhige Beobachter dahinter?',
      microAction: 'Halte heute dreimal für 60 Sekunden inne und nimm die vier Schichten (Körper, Emotion, Gedanke, Beobachter) einfach nur wahr.',
    },
    communityTopic: 'Classroom-Austausch: Der Raum des Beobachters – Vorbereitung auf Tag 8 (Endlichkeit & Neuausrichtung).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Audio-Impuls zur Architektur des Selbst folgt im Classroom',
  },
  {
    dayNumber: 8,
    stage: 'direction',
    stageTitle: 'Phase 3: Richtung & Integration (Tag 8–10)',
    title: 'Tag 8: Sterblichkeit, Neuausrichtung & lebendiger Atem',
    subtitle: 'Vergänglichkeit & Atem der Erneuerung',
    coreFocus: 'Ausrichtung auf das Wesentliche durch die Endlichkeit des Lebens.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation',
        'Morgenseiten: Schreiben über Endlichkeit und Prioritäten',
        'Atemübung (Vital Breathing nur wenn gesundheitlich passend)',
        'Buddy-Gespräch & Abend-Check-in',
        'Abstinenz halten',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Intensive Atem-Sitzung oder bewusstes Fastenfenster',
      ],
      note: 'Wichtiger Sicherheitshinweis: Vital Breathing ist eine Selbsterfahrungspraxis, keine medizinische Maßnahme.',
    },
    compassCompanion: {
      impulse: 'Deine Lebenszeit ist endlich. Was heute wichtig erscheint, verblasst im Angesicht der Endlichkeit. Was bleibt übrig?',
      reflectionPrompt: 'Wenn ich noch genau ein Jahr zu leben hätte: Was würde ich ab heute keinen einzigen Tag mehr tun? Womit würde ich sofort beginnen?',
      microAction: 'Atme 5 Minuten tief und ruhig in deinen Brust- und Bauchraum. Fühle das Wunder des lebendigen Atems.',
      safeAlternative: 'Sanfte sichere Alternative: Bei Schwindel, Unwohlsein, Schwangerschaft oder Herz-Kreislauf-Themen Vital Breathing sofort beenden. Nutze stattdessen die sanfte 4-4 Kastenatmung (4 Sek. ein, 4 Sek. halten, 4 Sek. aus, 4 Sek. halten) oder liege entspannt mit einer Hand auf dem Herz.',
    },
    communityTopic: 'Live-Atemarbeit / Video-Anleitung im Skool-Klassenzimmer.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Atem-Audiotrack wird im Skool-Classroom bereitgestellt',
  },
  {
    dayNumber: 9,
    stage: 'direction',
    stageTitle: 'Phase 3: Richtung & Integration (Tag 8–10)',
    title: 'Tag 9: Selbsterinnerung & Der 30-Tage-Schritt',
    subtitle: 'Brücke in den Alltag schlagen',
    coreFocus: 'Der EINE konkrete nächste Schritt für die nächsten 30 Tage – kein unrealistischer Überlastungsplan.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Meditation',
        'Morgenseiten: Definition des 30-Tage-Schritts',
        'Buddy-Austausch: Den 30-Tage-Anker gegenseitig spiegeln',
        'Abend-Check-in',
        'Abstinenz bis zum feierlichen Abschluss wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Planung der Routinen nach dem Reset (klare Ernährung und Reizreduktion im Alltag)',
      ],
    },
    compassCompanion: {
      impulse: 'Ein Reset ist wertlos, wenn er am Tag 11 verpufft. Wahre Meisterschaft liegt darin, einen einzigen Anker unerschütterlich im Alltag zu halten.',
      reflectionPrompt: 'Welche EINZIGE Gewohnheit aus diesen 10 Tagen nehme ich als unverhandelbaren Anker in meine nächsten 30 Tage mit?',
      microAction: 'Formuliere deinen 30-Tage-Schritt in einem klaren Satz und trage ihn in deinen Kompass ein.',
    },
    communityTopic: 'Ankündigung der morgigen Abschluss-Zeremonie & Vorbereitung.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Integrations-Leitfaden PDF folgt im Kursbereich',
  },
  {
    dayNumber: 10,
    stage: 'direction',
    stageTitle: 'Phase 3: Richtung & Integration (Tag 8–10)',
    title: 'Tag 10: Abschluss, Privater Brief & Bruderschaft',
    subtitle: 'Feierlicher Kreis & Selbstverpflichtung an dich selbst',
    coreFocus: 'Privater Brief an das zukünftige Ich – Schutz der Intimsphäre im Kreis.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Dankbarkeit',
        'Schreibe den privaten Brief an dich selbst (versiegeln oder wegschließen)',
        'Teilnahme am feierlichen Abschlusskreis (Live-Call)',
        'Abschluss-Gespräch & ehrliches Feedback mit dem Buddy',
        'Bewusstes und feierliches Beenden der 10-Tage-Abstinenz',
      ],
      level2: [
        'Feierliches Kaltbad oder Sprung ins kalte Wasser als Übergangsritual',
        'Bewusstes Fastenbrechen mit vollwertigen Lebensmitteln',
      ],
      note: 'Dein Brief an dich selbst wird in der App nicht gespeichert. Im Kreis teilst du nur einen einzigen freiwilligen Satz.',
    },
    compassCompanion: {
      impulse: 'Du hast 10 Tage durchgehalten, hingeschaut und Raum für Klarheit geschaffen. Ehre diesen Weg.',
      reflectionPrompt: 'Was habe ich in diesen 10 Tagen über meine wahre Kraft gelernt? Wer bin ich, wenn ich mir selbst treu bleibe?',
      microAction: 'Schreibe deinen Brief privat zu Ende. Wähle anschließend einen prägnanten Leitsatz (dein Snippet), den du mit den Brüdern teilen möchtest.',
    },
    communityTopic: 'Live Abschluss-Zeremonie im Zoom/Skool-Raum: Gemeinsamer Abschlusskreis.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Live-Call Link im Skool-Kalender',
    isPrivateLetterDay: true,
  },
];

export function getResetCurriculum(lang: Language = 'de'): ResetDayCurriculum[] {
  if (lang === 'de') {
    return RESET_CURRICULUM_DE;
  }
  return RESET_CURRICULUM_EN;
}

export const RESET_CURRICULUM: ResetDayCurriculum[] = RESET_CURRICULUM_DE;
