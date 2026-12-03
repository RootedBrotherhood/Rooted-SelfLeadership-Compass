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
    title: 'Day 0: Arrival, Alignment & Shared Minimum',
    subtitle: 'Preparing for the 10-Day Reset',
    coreFocus: 'Clarify your intention, anchor the shared minimum, and step into the protected space.',
    originalStandards: {
      level1: [
        'Commit to the Shared Minimum for the 10 active Reset days (Mon–Fri across 2 weeks)',
        'Reserve morning & evening stillness slots: 2× 15 min meditation/stillness (form may be gentle)',
        'Prepare for Morning Pages: write freely every morning without needing to make it pretty (3 pages recommended, 1 short page as gentle form)',
        'Prepare for the brief evening review (3 questions: How am I feeling right now? What am I grateful for? What did I learn today?) & daily check-in in the WhatsApp group',
        'Shared Stimulus Boundary (Clean Shield): no pornography, no private social media scrolling/Reels/Shorts/TikTok, no entertainment streaming & no video games (work & course material exempt; music allowed)',
      ],
      level2: [
        'Personal Plan (optional, never mandatory): choose additional abstinence points (e.g. alcohol, sugar/junk food, recreational cannabis, less caffeine/nicotine) only if supportive and safe',
        'Optional modules: cold water, Digital Sunset (screen-free evening), daily reading, movement, or buddy contact',
      ],
      note: 'Shared Minimum applies to all active days. Saturday allows consciously loosening one personal or shared abstinence rule and sharing it in the group; Sunday rules apply again, rituals are voluntary, and the Men’s Circle meets in the evening.',
    },
    compassCompanion: {
      impulse: 'A reset doesn’t start with rushing; it begins with a quiet, decisive commitment.',
      reflectionPrompt: 'What is my deepest intention for these 10 days? Which area of my life calls most urgently for clarity?',
      microAction: 'Write down a single honest sentence as your guiding star for the next 10 days.',
    },
    communityTopic: 'Sunday Kickoff in the Men’s Circle & WhatsApp Group: Share your intention voluntarily (no Skool obligation).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional course material & call recordings available in the archive',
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
        '2× 15 minutes meditation / stillness (15 min morning, 15 min evening; form may be gentle)',
        'Morning Pages: write freely without needing to make it pretty (3 pages recommended, or 1 short page as gentle form)',
        'Brief evening review with the 3 questions: 1. How am I feeling right now? · 2. What am I grateful for? · 3. What did I learn today?',
        'Daily check-in in the WhatsApp group (text, voice, video, or in a live call — depth & video voluntary)',
        'Shared Stimulus Boundary (Clean Shield): no porn, no private social media/Reels/Shorts/TikTok, no entertainment streaming or video games (work/course exempt, music allowed)',
      ],
      level2: [
        'Personal Plan (optional): cold water, movement, daily reading, or buddy contact',
        'Personal Plan (optional): chosen nutrition/substance boundaries (e.g. no alcohol, no refined sugar) & Digital Sunset',
      ],
    },
    compassCompanion: {
      impulse: 'You have nothing to prove or fix today. Simply look at the forest of your life exactly as it is.',
      reflectionPrompt: 'Where do I stand across my three levels — Roots (energy & values), Trunk (rhythm & habits), and Crown (projects & creative output)?',
      microAction: 'Record your honest baseline in today’s check-in without judging yourself.',
    },
    communityTopic: 'Daily check-in in the WhatsApp group (text, voice, video, or call — voluntary depth).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional companion audio available in the course archive',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: 'Phase 1: Roots & State (Days 0–3)',
    title: 'Day 2: Sensory Reduction & Stillness',
    subtitle: 'Dopamine Reset & Calming the Nervous System',
    coreFocus: 'Recognize sensory overload and learn to sit with stillness.',
    originalStandards: {
      level1: [
        '2× 15 minutes meditation / stillness (morning & evening, gentle form welcome)',
        'Morning Pages: free writing in the morning without perfectionism',
        'Brief evening review with the 3 questions (Feeling · Gratitude · Learned)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Shared Stimulus Boundary (Clean Shield): no porn, no private social media/short videos, no entertainment streaming/gaming (music is allowed)',
      ],
      level2: [
        'Personal Plan (optional): walk without podcasts, Digital Sunset before bed, or cold water',
        'Personal Plan (optional): continue your chosen personal abstinence items & optional buddy exchange',
      ],
    },
    compassCompanion: {
      impulse: 'Silence is loud at first. When external distraction drops away, the nervous system speaks.',
      reflectionPrompt: 'How does my body react to the lack of quick dopamine hits and constant stimulation?',
      microAction: 'Treat yourself to 10 minutes of conscious sitting by the window or walking without distractions.',
    },
    communityTopic: 'WhatsApp group check-in: Noticing restlessness or FOMO and meeting it with calm presence.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional meditation track available in the course archive',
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
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: free writing in the morning',
        'Brief evening review with the 3 questions (How am I feeling right now? · What am I grateful for? · What did I learn today?)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary (Clean Shield)',
      ],
      level2: [
        'Personal Plan (optional): conscious movement in fresh air, cold water practice, or nourishing whole foods',
        'Personal Plan (optional): Digital Sunset (60 min screen-free before sleep) or buddy contact',
      ],
    },
    compassCompanion: {
      impulse: 'Your body carries you through every storm. It is not an object that must simply perform, but your oldest and truest ally.',
      reflectionPrompt: 'What tangible physical care does my body genuinely need today (e.g. warm nourishing food, deep stretching, 30 min earlier to sleep, gentle walking)?',
      microAction: 'Offer your body one undivided act of care today — not a duty, but a genuine gift.',
    },
    communityTopic: 'WhatsApp group check-in: Physical presence, grounding, and caring for the body.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional practice impulse available in the course archive',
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
        '2× 15 minutes meditation / stillness (optionally as a gentle Body Scan)',
        'Morning Pages: free writing & observing inner resistance without judgment',
        'Brief evening review with the 3 questions (Feeling · Gratitude · Learned)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary — observe escape impulses somatically rather than acting on them',
      ],
      level2: [
        'Personal Plan (optional): take 3 conscious breaths whenever resistance arises, cold water, or movement',
        'Personal Plan (optional): continue your self-chosen abstinence & buddy contact if desired',
      ],
    },
    compassCompanion: {
      impulse: 'Cravings are not enemies; they are calls for soothing. Resistance shows you precisely where growth begins.',
      reflectionPrompt: 'Where in my body do I feel the impulse to run away or distract myself? Can I breathe with it for 3 minutes without acting?',
      microAction: 'Complete a 5-minute body scan today from the soles of your feet to the crown of your head.',
    },
    communityTopic: 'WhatsApp group check-in & live call: Sitting calmly with inner resistance.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional guided body scan available in the course archive',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: 'Phase 2: Trunk & Patterns (Days 4–7)',
    title: 'Day 5: Shadow Work Preparation & Halfway Mirror',
    subtitle: 'Preparation for the Protected Circle & Weekend Rhythm',
    coreFocus: 'Reflection prior to the guided session — no forced solo trauma work, no pressure to disclose.',
    originalStandards: {
      level1: [
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: free writing without pressure',
        'Brief evening review with the 3 questions (How am I feeling right now? · What am I grateful for? · What did I learn today?)',
        'Daily check-in in the WhatsApp group (or directly in the live call)',
        'Maintain the Shared Stimulus Boundary (Clean Shield)',
      ],
      level2: [
        'Personal Plan (optional): written reflection on projections, cold water, reading, or buddy exchange',
      ],
      note: 'Weekend reminder: On Saturday you may consciously loosen one personal or shared abstinence rule and share it in the group. On Sunday the rules apply again, rituals are voluntary, and we meet in the evening Men’s Circle.',
    },
    compassCompanion: {
      impulse: 'What triggers us most intensely in others often carries a disowned part of ourselves.',
      reflectionPrompt: 'What behavior in others triggers immediate irritation in me? And looking at the first 5 days: what supports me, and what may become simpler?',
      microAction: 'Privately note down one observation without shame. This page belongs solely to you.',
      safeAlternative: 'Safe Alternative: If you cannot attend the live session or feel emotionally overwhelmed: Take a peaceful walk in nature instead and reflect on your healthy boundaries. No one is ever pressured to disclose personal trauma.',
    },
    communityTopic: 'Guided Brotherhood Live Call & WhatsApp check-in (protected space, voluntary sharing).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Call details shared in the group & calendar',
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
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: free writing in the morning',
        'Brief evening review with the 3 questions (Feeling · Gratitude · Learned)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary (Clean Shield)',
      ],
      level2: [
        'Personal Plan (optional): continue your optional routines (e.g. movement, reading, cold water, personal abstinence) if they support you',
      ],
      note: 'The four archetypes serve as symbolic orientation, not psychological diagnosis or performance test.',
    },
    compassCompanion: {
      impulse: 'The archetypes are powers of inner leadership: The King brings order and vision. The Warrior sets boundaries and takes action. The Magician perceives deeper patterns. The Lover connects and feels life.',
      reflectionPrompt: 'Where in my life today do I need the calm dignity of the King, the clear boundary of the Warrior, the insight of the Magician, or the warmth of the Lover?',
      microAction: 'Choose one archetype quality today as a conscious guiding focus for a concrete situation.',
    },
    communityTopic: 'WhatsApp group check-in: Which archetypal perspective brings you clarity today?',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional background impulse available in the course archive',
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
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: write freely without needing to make it pretty',
        'Brief evening review with the 3 questions (How am I feeling right now? · What am I grateful for? · What did I learn today?)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary (Clean Shield)',
      ],
      level2: [
        'Personal Plan (optional): cold water, Digital Sunset, reading, buddy contact, or personal nutrition boundaries',
      ],
      note: 'Your shared minimum continues without added pressure. Use the four layers simply as a map of pausing.',
    },
    compassCompanion: {
      impulse: 'You are not your fleeting thoughts, not your momentary emotions, and not your body sensations. You are the conscious awareness that witnesses them all.',
      reflectionPrompt: 'Take two minutes: What does the body feel? What emotion is present? What thought drifts by? And who is the calm observer behind them?',
      microAction: 'Pause three times today for 60 seconds and simply observe the four layers (body, emotion, thought, observer).',
    },
    communityTopic: 'WhatsApp group check-in: The witness space — preparing for Day 8.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional audio impulse available in the course archive',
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
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: free writing on priorities and what truly matters',
        'Brief evening review with the 3 questions (Feeling · Gratitude · Learned)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary (Clean Shield)',
      ],
      level2: [
        'Personal Plan (optional): breathwork session (Vital Breathing only if medically suitable), cold water, or buddy exchange',
      ],
      note: 'Important safety notice: Vital Breathing is an optional self-exploration practice, not a medical intervention and never mandatory.',
    },
    compassCompanion: {
      impulse: 'Your time is finite. What seems urgent today fades in the face of mortality. What remains?',
      reflectionPrompt: 'If I had exactly one year left to live: What would I stop doing immediately? What would I begin today without delay?',
      microAction: 'Breathe deeply and gently into your chest and belly for 5 minutes. Feel the gift of living breath.',
      safeAlternative: 'Gentle Safe Alternative: In case of dizziness, discomfort, pregnancy, or cardiovascular conditions, skip or stop intensive breathwork immediately. Use gentle 4-4 box breathing instead (inhale 4s, hold 4s, exhale 4s, hold 4s) or rest comfortably with one hand on your heart.',
    },
    communityTopic: 'WhatsApp group check-in & optional breathwork session.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional breathwork audio available in the course archive',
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
        '2× 15 minutes meditation / stillness (morning & evening)',
        'Morning Pages: free writing & clarifying your single 30-day anchor',
        'Brief evening review with the 3 questions (How am I feeling right now? · What am I grateful for? · What did I learn today?)',
        'Daily check-in in the WhatsApp group (text, voice, video, or call)',
        'Maintain the Shared Stimulus Boundary until completion',
      ],
      level2: [
        'Personal Plan (optional): reflect on which optional habits (reading, movement, Digital Sunset, etc.) you wish to keep gently after the Reset',
      ],
    },
    compassCompanion: {
      impulse: 'A reset is useless if it evaporates on Day 11. True mastery lies in anchoring a single habit unshakably into everyday life.',
      reflectionPrompt: 'Which SINGLE practice from these 10 days will I carry forward as a realistic anchor into my next 30 days?',
      microAction: 'Formulate your 30-day step in one clear sentence and enter it into your Compass.',
    },
    communityTopic: 'WhatsApp group check-in: Sharing your single 30-day anchor & preparing for Day 10.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optional integration guide available in the course archive',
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
        '2× 15 minutes meditation / stillness & gratitude',
        'Morning Pages / Private Letter: write your private letter to your future self (kept private with you)',
        'Brief evening review with the 3 questions (How am I feeling right now? · What am I grateful for? · What did I learn today?)',
        'Final check-in in the WhatsApp group or in the closing Men’s Circle call',
        'Consciously complete the 10-day Shared Stimulus Boundary',
      ],
      level2: [
        'Personal Plan (optional): conscious transition ritual (e.g. walk in nature, cold water, or buddy conversation)',
      ],
      note: 'The letter to yourself is not saved in the app. In the circle or WhatsApp group, you share only what feels right for you.',
    },
    compassCompanion: {
      impulse: 'You stayed the course for 10 active days, looked honestly, and created space for clarity. Honor this path.',
      reflectionPrompt: 'What have I learned about my true strength in these 10 days? Who am I when I remain faithful to myself?',
      microAction: 'Finish your private letter. Then choose one resonant sentence (your snippet) if you wish to share it with the group.',
    },
    communityTopic: 'Closing Men’s Circle & WhatsApp group celebration.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Live call details in the group',
    isPrivateLetterDay: true,
  },
];

export const RESET_CURRICULUM_DE: ResetDayCurriculum[] = [
  {
    dayNumber: 0,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 0: Ankommen, Ausrichten & Gemeinsames Minimum',
    subtitle: 'Vorbereitung auf den 10-Tage-Reset',
    coreFocus: 'Absicht klären, gemeinsames Minimum verankern und den geschützten Raum betreten.',
    originalStandards: {
      level1: [
        'Ausrichtung auf das Gemeinsame Minimum für die 10 aktiven Reset-Tage (Mo–Fr über 2 Wochen)',
        'Zeiten für 2× 15 Min Meditation/Stille einplanen (15 Min morgens & 15 Min abends; Form darf sanft sein)',
        'Morning Pages vorbereiten: jeden Morgen frei schreiben, ohne es schön machen zu müssen (3 Seiten als Empfehlung, 1 kurze Seite als sanfte Form)',
        'Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?) & täglicher Check-in in der WhatsApp-Gruppe',
        'Schlanke gemeinsame Stimulationsgrenze (Clean Shield): kein Pornografiekonsum; kein privates Social-Media-Scrolling & keine Kurzvideos (Reels/Shorts/TikTok); kein Unterhaltungs-Streaming & keine Videospiele (Arbeit & Kursmaterial ausgenommen, Musik ist erlaubt)',
      ],
      level2: [
        'Persönlicher Plan (optional anwählbar, keine Pflicht): eigene Verzichtspunkte (z. B. Alkohol, Zucker/Junkfood, Freizeit-Cannabis, weniger Koffein/Nikotin) — nur wenn es trägt und sicher ist',
        'Optionale Bausteine nach Wunsch: tägliches Lesen, Buddy-Kontakt, Bewegung, Kälte oder Digital Sunset',
      ],
      note: 'Wochenend-Regel: Samstag darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und in der Gruppe geteilt werden; Sonntag gelten die Regeln wieder, Rituale sind freiwillig, abends findet der Männerkreis statt.',
    },
    compassCompanion: {
      impulse: 'Ein Reset beginnt nicht mit Hektik, sondern mit einer klaren, ruhigen Entscheidung.',
      reflectionPrompt: 'Was ist meine tiefste Absicht für diese 10 Tage? Welcher Lebensbereich ruft am deutlichsten nach Klarheit?',
      microAction: 'Schreibe einen einzigen ehrlichen Satz als Leitstern für die nächsten 10 Tage auf.',
    },
    communityTopic: 'Gemeinsamer Auftakt im Sonntags-Männerkreis & in der WhatsApp-Gruppe (Tiefe & Video freiwillig, keine Skool-Pflicht).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionale Kursimpulse & Aufzeichnungen stehen im Archiv bereit',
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
        '2× 15 Minuten Meditation / Stille (15 Min morgens & 15 Min abends; Form darf sanft sein)',
        'Morning Pages jeden Morgen: frei schreiben, ohne es schön machen zu müssen (3 Seiten Empfehlung oder 1 kurze Seite als sanfte Form)',
        'Kurzer Abend-Rückblick mit den 3 Fragen: 1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder in einem stattfindenden Call; Tiefe und Video sind freiwillig)',
        'Gemeinsame Stimulationsgrenze (Clean Shield): kein Pornokonsum, kein privates Social-Media-Scrolling/Reels/Shorts/TikTok, kein Unterhaltungs-Streaming & keine Videospiele (Arbeit/Kursmaterial ausgenommen, Musik erlaubt)',
      ],
      level2: [
        'Persönlicher Plan (optional): Kälte, bewusste Bewegung, tägliches Lesen oder Buddy-Kontakt',
        'Persönlicher Plan (optional): eigene Verzichtspunkte (z. B. kein Alkohol, kein Zucker/Junkfood) & Digital Sunset',
      ],
    },
    compassCompanion: {
      impulse: 'Du musst heute nichts beweisen oder reparieren. Sieh den Wald deines Lebens einfach an, wie er ist.',
      reflectionPrompt: 'Wo stehe ich in meinen drei Ebenen – Wurzeln (Energie & Werte), Stamm (Rhythmus) und Krone (Projekte)?',
      microAction: 'Erfasse deine Ausgangslage heute im Check-in, ohne dich dafür zu verurteilen.',
    },
    communityTopic: 'Täglicher Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder Call — Tiefe freiwillig).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionales Begleit-Audio im Kursarchiv verfügbar',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 2: Reizreduktion & Stille',
    subtitle: 'Reiz-Reset & Beruhigung des Nervensystems',
    coreFocus: 'Reizüberflutung erkennen und lernen, Stille freundlich auszuhalten.',
    originalStandards: {
      level1: [
        '2× 15 Minuten Meditation / Stille (morgens & abends; Form darf sanft sein)',
        'Morning Pages am Morgen: frei schreiben ohne Schönheitsdruck',
        'Kurzer Abend-Rückblick mit den 3 Fragen (Wie fühle ich mich gerade? · Wofür bin ich dankbar? · Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder im Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) halten (Musik ist im gemeinsamen Rahmen erlaubt)',
      ],
      level2: [
        'Persönlicher Plan (optional): Spaziergang ohne Podcasts, Digital Sunset vor dem Schlafen oder kaltes Wasser',
        'Persönlicher Plan (optional): eigene gewählte Verzichtspunkte & optionaler Buddy-Austausch',
      ],
    },
    compassCompanion: {
      impulse: 'Stille ist am Anfang ungewohnt. Wenn die gewohnte Ablenkung wegfällt, meldet sich das Nervensystem.',
      reflectionPrompt: 'Wie reagiert mein Körper auf das Wegfallen von schnellen Kurzvideos, Scrolling und Dauerberieselung?',
      microAction: 'Gönne dir heute 10 Minuten bewusstes Sitzen am Fenster oder einen ruhigen Gang an der frischen Luft.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe: Wie wir Unruhe und Gewohnheits-Impulse wahrnehmen.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Meditationstrack im Kursarchiv',
  },
  {
    dayNumber: 3,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & Zustand (Tag 0–3)',
    title: 'Tag 3: Körper-Wertschätzung & konkrete Fürsorge',
    subtitle: 'Der Körper als Fundament, nicht als Werkzeug',
    coreFocus: 'Konkrete physische Fürsorge statt Leistungsdruck.',
    originalStandards: {
      level1: [
        '2× 15 Minuten Meditation / Stille (morgens & abends)',
        'Morning Pages am Morgen: frei von der Leber weg schreiben',
        'Kurzer Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) wahren',
      ],
      level2: [
        'Persönlicher Plan (optional): 20 Minuten Bewegung an der frischen Luft, Kältepraxis oder nährendes Essen',
        'Persönlicher Plan (optional): Digital Sunset (60 Min vor dem Schlaf ohne Bildschirm), Lesen oder Buddy-Kontakt',
      ],
    },
    compassCompanion: {
      impulse: 'Dein Körper trägt dich durch jeden Sturm. Er ist kein Funktionsobjekt, das nur funktionieren muss, sondern dein ältester Verbündeter.',
      reflectionPrompt: 'Welche ganz konkrete physische Fürsorge braucht mein Körper heute wirklich (z. B. warmes nährendes Essen, Dehnen, 30 Min früher schlafen, sanftes Spazieren)?',
      microAction: 'Schenke deinem Körper heute eine ungeteilte Handlung der Zuwendung – kein Pflichtprogramm, sondern echte Wohltat.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe: Körperliche Präsenz, Erdung und echte Selbstfürsorge.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Praxis-Impuls im Kursarchiv',
  },
  {
    dayNumber: 4,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 4: Verlangen, Widerstand & Körperwahrnehmung',
    subtitle: 'Körperscan als sanfte Praxis',
    coreFocus: 'Verlangen und Fluchtimpulse als Signale des Nervensystems verstehen.',
    originalStandards: {
      level1: [
        '2× 15 Minuten Meditation / Stille (heute gerne als sanfter Körperscan)',
        'Morning Pages: frei schreiben & innere Widerstände urteilsfrei beobachten',
        'Kurzer Abend-Rückblick mit den 3 Fragen (Gefühl · Dankbarkeit · Gelerntes)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder im Call)',
        'Gemeinsame Stimulationsgrenze halten – Fluchtimpulse im Körper wahrnehmen statt automatisch zu scrollen',
      ],
      level2: [
        'Persönlicher Plan (optional): bei Widerstand 3 ruhige Atemzüge nehmen, Kälte, Bewegung oder Lesen',
        'Persönlicher Plan (optional): eigene Verzichtspunkte (z. B. Zucker/Alkohol) & Buddy-Kontakt falls gewählt',
      ],
    },
    compassCompanion: {
      impulse: 'Verlangen ist kein Feind, sondern ein Ruf nach Beruhigung. Widerstand zeigt dir genau, wo das Wachstum beginnt.',
      reflectionPrompt: 'Wo im Körper spüre ich den Impuls wegzulaufen oder mich abzulenken? Kann ich 3 Minuten lang damit atmen, ohne zu handeln?',
      microAction: 'Mache heute einen 5-minütigen Körperscan von den Fußsohlen bis zum Scheitel.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe & Live-Call: Mit inneren Widerständen präsent bleiben.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Audio-Körperscan im Kursarchiv',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 5: Vorbereitung Schattenarbeit & Halbzeit-Spiegel',
    subtitle: 'Vorbereitung auf den geschützten Kreis & das Wochenende',
    coreFocus: 'Reflexion im Vorfeld der geführten Sitzung – kein Solo-Zwang, kein Offenbarungsdruck.',
    originalStandards: {
      level1: [
        '2× 15 Minuten Meditation / Stille (morgens & abends; Form darf sanft sein)',
        'Morning Pages: frei schreiben ohne Schönheitsdruck',
        'Kurzer Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (oder direkt im stattfindenden Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) wahren',
      ],
      level2: [
        'Persönlicher Plan (optional): Notizen zu Projektionen, Kälte, Bewegung, Lesen oder Buddy-Austausch',
      ],
      note: 'Wochenend-Ausblick: Am Samstag darf eine persönliche oder gemeinsame Verzichtssache bewusst gelockert und in der Gruppe geteilt werden. Am Sonntag gelten die Regeln wieder, Rituale sind freiwillig, und abends treffen wir uns im Männerkreis.',
    },
    compassCompanion: {
      impulse: 'Was uns an anderen am stärksten triggert, trägt oft einen verdrängten Teil von uns selbst in sich.',
      reflectionPrompt: 'Welche Verhaltensweise bei anderen bringt mich schnell in Aufruhr? Und mit Blick auf die Halbzeit: Was trägt mich, und was darf noch einfacher werden?',
      microAction: 'Notiere dir privat eine Beobachtung ohne Scham. Dieses Blatt gehört nur dir.',
      safeAlternative: 'Sichere Alternative: Falls du an der Live-Sitzung nicht teilnehmen kannst oder dich emotional überfordert fühlst: Mache stattdessen einen ruhigen Spaziergang in der Natur und reflektiere über deine persönlichen gesunden Grenzen. Niemand wird zu Offenbarungen gezwungen.',
    },
    communityTopic: 'Geführter Brotherhood Live-Call & WhatsApp-Check-in (geschützter Raum, Tiefe und Video freiwillig).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Einwahldaten in der Gruppe & im Kalender',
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
        '2× 15 Minuten Meditation / Stille (morgens & abends)',
        'Morning Pages: frei schreiben am Morgen',
        'Kurzer Abend-Rückblick mit den 3 Fragen (Wie fühle ich mich gerade? · Wofür bin ich dankbar? · Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) wahren',
      ],
      level2: [
        'Persönlicher Plan (optional): gewählte Zusatzbausteine (z. B. Bewegung, Lesen, Kälte, eigene Verzichtspunkte) weiterführen, sofern sie dich tragen',
      ],
      note: 'Die vier Archetypen dienen als symbolische Orientierung, nicht als psychologische Diagnose oder Leistungsprüfung.',
    },
    compassCompanion: {
      impulse: 'Die Archetypen sind Kräfte der inneren Führung: Der König stiftet Ordnung und Weitsicht. Der Krieger setzt Grenzen und handelt. Der Magier durchschaut Zusammenhänge. Der Liebhaber verbindet und spürt das Leben.',
      reflectionPrompt: 'Wo in meinem Leben braucht es heute die ruhende Würde des Königs, die klare Grenze des Kriegers, die Einsicht des Magiers oder die Verbundenheit des Liebhabers?',
      microAction: 'Wähle für den heutigen Tag eine einzige Qualität (König, Krieger, Magier oder Liebhaber) als bewusstes Leitmotiv für eine konkrete Situation.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe: Welche archetypische Qualität gibt dir heute Orientierung?',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionales Theoriemodul im Kursarchiv',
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
        '2× 15 Minuten Meditation / Stille (morgens & abends)',
        'Morning Pages: frei schreiben, ohne es schön machen zu müssen',
        'Kurzer Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) wahren',
      ],
      level2: [
        'Persönlicher Plan (optional): Kälte, Digital Sunset, Lesen, Bewegung, Buddy-Kontakt oder eigene Ernährungsgrenzen',
      ],
      note: 'Auch heute gilt entspannt das gemeinsame Minimum ohne Zusatzdruck. Nutze die vier Ebenen als Landkarte des Innehaltens.',
    },
    compassCompanion: {
      impulse: 'Du bist nicht deine flüchtigen Gedanken, nicht deine momentanen Emotionen und nicht deine Körpersensationen. Du bist das bewusste Gewahrsein, das all dies wahrnehmen kann.',
      reflectionPrompt: 'Nimm dir zwei Minuten: Was spürt der Körper? Welches Gefühl ist da? Welcher Gedanke zieht vorbei? Und wer ist der ruhige Beobachter dahinter?',
      microAction: 'Halte heute dreimal für 60 Sekunden inne und nimm die vier Schichten (Körper, Emotion, Gedanke, Beobachter) einfach nur wahr.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe: Der Raum des Beobachters – Vorbereitung auf Tag 8.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Audio-Impuls im Kursarchiv',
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
        '2× 15 Minuten Meditation / Stille (morgens & abends)',
        'Morning Pages: frei schreiben über Prioritäten und das Wesentliche',
        'Kurzer Abend-Rückblick mit den 3 Fragen (Gefühl · Dankbarkeit · Gelerntes)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder im Call)',
        'Gemeinsame Stimulationsgrenze (Clean Shield) halten',
      ],
      level2: [
        'Persönlicher Plan (optional): Atemübung (Vital Breathing nur wenn gesundheitlich passend und sicher), Kälte oder Buddy-Gespräch',
      ],
      note: 'Wichtiger Sicherheitshinweis: Vital Breathing ist eine optionale Selbsterfahrungspraxis, keine Pflicht und keine medizinische Maßnahme.',
    },
    compassCompanion: {
      impulse: 'Deine Lebenszeit ist endlich. Was heute dringend erscheint, verblasst im Angesicht der Endlichkeit. Was bleibt wirklich wichtig?',
      reflectionPrompt: 'Wenn ich noch genau ein Jahr zu leben hätte: Was würde ich ab heute weglassen? Womit würde ich ruhig und entschlossen beginnen?',
      microAction: 'Atme 5 Minuten tief und ruhig in deinen Brust- und Bauchraum. Fühle das Geschenk des lebendigen Atems.',
      safeAlternative: 'Sanfte sichere Alternative: Bei Schwindel, Unwohlsein, Schwangerschaft oder Herz-Kreislauf-Themen kein intensives Vital Breathing durchführen. Nutze stattdessen die sanfte 4-4 Kastenatmung (4 Sek. ein, 4 Sek. halten, 4 Sek. aus, 4 Sek. halten) oder liege entspannt mit einer Hand auf dem Herz.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe & optionale Atem-Session.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Atem-Audiotrack im Kursarchiv',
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
        '2× 15 Minuten Meditation / Stille (morgens & abends)',
        'Morning Pages: frei schreiben & deinen realistischen 30-Tage-Schritt klären',
        'Kurzer Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?)',
        'Täglicher Gruppen-Check-in in der WhatsApp-Gruppe (Text, Sprache, Video oder Call)',
        'Gemeinsame Stimulationsgrenze bis zum Abschluss wahren',
      ],
      level2: [
        'Persönlicher Plan (optional): prüfen, welche freiwilligen Bausteine (z. B. Lesen, Bewegung, Digital Sunset) dich auch im Alltag weiter tragen dürfen',
      ],
    },
    compassCompanion: {
      impulse: 'Ein Reset ist wertlos, wenn er am Tag 11 in Überforderung verpufft. Wahre Meisterschaft liegt darin, einen einzigen Anker verlässlich im Alltag zu halten.',
      reflectionPrompt: 'Welche EINZIGE Gewohnheit aus diesen 10 Tagen nehme ich als machbaren Anker in meine nächsten 30 Tage mit?',
      microAction: 'Formuliere deinen 30-Tage-Schritt in einem klaren Satz und trage ihn in deinen Kompass ein.',
    },
    communityTopic: 'Check-in in der WhatsApp-Gruppe: Deinen 30-Tage-Anker teilen & Vorbereitung auf den Abschluss.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Optionaler Integrations-Leitfaden im Kursarchiv',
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
        '2× 15 Minuten Meditation / Stille & Dankbarkeit (morgens & abends)',
        'Morning Pages / Privater Brief: schreibe deinen Brief an dein zukünftiges Ich (bleibt privat bei dir)',
        'Kurzer Abend-Rückblick mit den 3 Fragen (1. Wie fühle ich mich gerade? · 2. Wofür bin ich dankbar? · 3. Was habe ich heute gelernt?)',
        'Abschluss-Check-in in der WhatsApp-Gruppe oder im gemeinsamen Abschluss-Call / Männerkreis',
        'Bewusstes und würdevolles Abschließen der 10 aktiven Reset-Tage',
      ],
      level2: [
        'Persönlicher Plan (optional): bewusstes Übergangsritual (z. B. Naturspaziergang, Kälte oder freiwilliges Buddy-Gespräch)',
      ],
      note: 'Dein Brief an dich selbst wird in der App nicht gespeichert. In der Gruppe oder im Kreis teilst du nur, was sich für dich stimmig anfühlt.',
    },
    compassCompanion: {
      impulse: 'Du hast 10 aktive Tage durchgehalten, ehrlich hingeschaut und Raum für Klarheit geschaffen. Ehre diesen Weg.',
      reflectionPrompt: 'Was habe ich in diesen 10 Tagen über meine wahre Kraft gelernt? Wer bin ich, wenn ich mir selbst treu bleibe?',
      microAction: 'Schreibe deinen Brief privat zu Ende. Wähle anschließend optional einen Satz (dein Snippet), den du im Kreis teilen möchtest.',
    },
    communityTopic: 'Gemeinsamer Abschlusskreis & Check-in in der WhatsApp-Gruppe.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Live-Call Link in der Gruppe & im Kalender',
    isPrivateLetterDay: true,
  },
];

export const RESET_CURRICULUM_LV: ResetDayCurriculum[] = [
  {
    dayNumber: 0,
    stage: 'roots',
    stageTitle: '1. fāze: Saknes un stāvoklis (0.–3. diena)',
    title: '0. diena: Ierašanās, virziens un kopīgais minimums',
    subtitle: 'Sagatavošanās 10 dienu Resetam',
    coreFocus: 'Noskaidro savu nodomu, noenkuro kopīgo minimumu un ieej aizsargātajā telpā.',
    originalStandards: {
      level1: [
        'Apņemšanās ievērot kopīgo minimumu 10 aktīvajās Reset dienās (Pr–Pk 2 nedēļu laikā)',
        'Ieplānot laiku 2× 15 min meditācijai/klusumam (15 min no rīta un 15 min vakarā; forma drīkst būt saudzīga)',
        'Sagatavoties Morning Pages: katru rītu brīvi rakstīt bez perfekcionisma (3 lappuses kā ieteikums, 1 īsa lappuse kā saudzīga forma)',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?) un ikdienas čekins WhatsApp grupā',
        'Kopīgā stimulu robeža (Clean Shield): bez pornogrāfijas, bez privātas sociālo tīklu ritināšanas un īsvideo (Reels/Shorts/TikTok), bez izklaides straumēšanas un videospēlēm (darbs un kursa materiāli ir izņēmums; mūzika ir atļauta)',
      ],
      level2: [
        'Personīgais plāns (brīvprātīgs, nav obligāts): papildu atturības punkti (piem., alkohols, cukurs/neveselīga pārtika, mazāk kofeīna/nikotīna) — tikai tad, ja tas tevi atbalsta un ir droši',
        'Izvēles elementi: ikdienas lasīšana, Buddy kontakts, kustība, auksts ūdens vai Digital Sunset',
      ],
      note: 'Nedēļas nogales noteikums: Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties grupā; svētdien noteikumi atkal ir spēkā, rituāli ir brīvprātīgi, vakarā notiek vīru aplis.',
    },
    compassCompanion: {
      impulse: 'Resets nesākas ar steigu, bet ar klusu, skaidru lēmumu.',
      reflectionPrompt: 'Kāds ir mans dziļākais nodoms šīm 10 dienām? Kura dzīves joma visvairāk prasa skaidrību?',
      microAction: 'Uzraksti vienu patiesu teikumu kā savu ceļazvaigzni nākamajām 10 dienām.',
    },
    communityTopic: 'Kopīgs starts svētdienas vīru aplī un WhatsApp grupā (dziļums un video brīvprātīgi, bez Skool spiediena).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles materiāli pieejami kursa arhīvā',
  },
  {
    dayNumber: 1,
    stage: 'roots',
    stageTitle: '1. fāze: Saknes un stāvoklis (0.–3. diena)',
    title: '1. diena: Sākumpunkts un godīgs skats',
    subtitle: 'Kur es patiesībā atrodos?',
    coreFocus: 'Vērot bez izskaistināšanas un bez pašnosodījuma.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (15 min no rīta un 15 min vakarā; forma drīkst būt saudzīga)',
        'Morning Pages katru rītu: brīvi rakstīt bez skaistuma spiediena (ieteicamas 3 lappuses vai 1 īsa lappuse saudzīgā formā)',
        'Īss vakara atskats ar 3 jautājumiem: 1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?',
        'Ikdienas grupas čekins WhatsApp grupā (teksts, balss, video vai zvana laikā; dziļums un video brīvprātīgi)',
        'Kopīgā stimulu robeža (Clean Shield): bez pornogrāfijas, bez privātas sociālo tīklu ritināšanas/Reels/Shorts/TikTok, bez izklaides straumēšanas un videospēlēm (darbs un kursa materiāli ir izņēmums, mūzika atļauta)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): auksts ūdens, apzināta kustība, lasīšana vai Buddy kontakts',
        'Personīgais plāns (pēc izvēles): savi atturības punkti (piem., bez alkohola, bez cukura) un Digital Sunset',
      ],
    },
    compassCompanion: {
      impulse: 'Tev šodien nekas nav jāpierāda vai jāsalabo. Vienkārši paskaties uz savas dzīves mežu tādu, kāds tas ir.',
      reflectionPrompt: 'Kur es atrodos savos trīs līmeņos — Saknēs (enerģija un vērtības), Stumbrā (ritms) un Vainagā (projekti)?',
      microAction: 'Reģistrē savu patieso sākumpunktu šodienas pārbaudē bez pašnosodījuma.',
    },
    communityTopic: 'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans — brīvprātīgs dziļums).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles audio pieejams kursa arhīvā',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: '1. fāze: Saknes un stāvoklis (0.–3. diena)',
    title: '2. diena: Stimulu mazināšana un klusums',
    subtitle: 'Nervu sistēmas nomierināšana',
    coreFocus: 'Atpazīt pārmērīgu stimulāciju un iemācīties mierīgi palikt klusumā.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā; saudzīga forma)',
        'Morning Pages no rīta: brīva rakstīšana bez perfekcionisma',
        'Īss vakara atskats ar 3 jautājumiem (Sajūtas · Pateicība · Mācība)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Kopīgā stimulu robeža (Clean Shield) — mūzika ir atļauta',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): pastaiga bez podkāstiem, Digital Sunset pirms miega vai auksts ūdens',
        'Personīgais plāns (pēc izvēles): savi izvēlētie atturības punkti un Buddy saziņa',
      ],
    },
    compassCompanion: {
      impulse: 'Klusums sākumā šķiet skaļš. Kad ārējie traucēkļiatkāpjas, nervu sistēma sāk runāt.',
      reflectionPrompt: 'Kā mans ķermenis reaģē uz ātro dopamīna impulsu un nepārtrauktas ritināšanas trūkumu?',
      microAction: 'Atvēli šodien 10 minūtes mierīgai sēdēšanai pie loga vai pastaigai svaigā gaisā.',
    },
    communityTopic: 'WhatsApp grupas čekins: Kā mēs pamanām nemieru un tiekamies ar to mierā.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles meditācijas ieraksts kursa arhīvā',
  },
  {
    dayNumber: 3,
    stage: 'roots',
    stageTitle: '1. fāze: Saknes un stāvoklis (0.–3. diena)',
    title: '3. diena: Ķermeņa novērtēšana un rūpes',
    subtitle: 'Ķermenis kā pamats, nevis tikai instruments',
    coreFocus: 'Praktiskas un saudzīgas rūpes par ķermeni bez spiediena.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā)',
        'Morning Pages no rīta: brīva rakstīšana',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu (Clean Shield)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): 20 min kustība svaigā gaisā, auksts ūdens vai pilnvērtīgs uzturs',
        'Personīgais plāns (pēc izvēles): Digital Sunset (60 min pirms miega bez ekrāna), lasīšana vai Buddy kontakts',
      ],
    },
    compassCompanion: {
      impulse: 'Tavs ķermenis iznes tevi cauri katrai vētrai. Tas ir tavs vecākais un uzticamākais sabiedrotais.',
      reflectionPrompt: 'Kādas konkrētas fiziskas rūpes manam ķermenim šodien patiešām ir vajadzīgas (silts ēdiens, stiepšanās, agrāks miegs, mierīga pastaiga)?',
      microAction: 'Dāvā savam ķermenim šodien vienu nedalītu rūpju soli — kā dāvanu, nevis pienākumu.',
    },
    communityTopic: 'WhatsApp grupas čekins: Fiziskā klātbūtne, sazemēšanās un rūpes par ķermeni.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles prakses impulss kursa arhīvā',
  },
  {
    dayNumber: 4,
    stage: 'trunk',
    stageTitle: '2. fāze: Stumbrs un modeļi (4.–7. diena)',
    title: '4. diena: Tieksmes, pretestība un ķermeņa apzinātība',
    subtitle: 'Ķermeņa skenēšana kā galvenā prakse',
    coreFocus: 'Izprast tieksmes un bēgšanas impulsus kā nervu sistēmas signālus.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (vēlams kā saudzīga ķermeņa skenēšana)',
        'Morning Pages: brīva rakstīšana un iekšējās pretestības vērošana',
        'Īss vakara atskats ar 3 jautājumiem (Sajūtas · Pateicība · Mācība)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu — novērot impulsus ķermenī, nevis automātiski reaģēt',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): pie pretestības ievilkt 3 dziļas elpas, auksts ūdens, kustība vai lasīšana',
        'Personīgais plāns (pēc izvēles): turpināt savus izvēlētos atturības punktus un Buddy saziņu',
      ],
    },
    compassCompanion: {
      impulse: 'Tieksme nav ienaidnieks, bet gan aicinājums pēc mierinājuma. Pretestība precīzi parāda, kur sākas izaugsme.',
      reflectionPrompt: 'Kur savā ķermenī es jūtu impulsu aizbēgt vai novērst uzmanību? Vai varu ar to paelpot 3 minūtes bez rīcības?',
      microAction: 'Veic šodien 5 minūšu ķermeņa skenēšanu no pēdām līdz galvas virsai.',
    },
    communityTopic: 'WhatsApp grupas čekins un zvans: Palikt klātesošam ar pretestību.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles audio ķermeņa skenēšana kursa arhīvā',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: '2. fāze: Stumbrs un modeļi (4.–7. diena)',
    title: '5. diena: Ēnu darba sagatavošana un pusceļa spogulis',
    subtitle: 'Sagatavošanās aizsargātajam aplim un nedēļas nogalei',
    coreFocus: 'Refleksija pirms vadītās sesijas — bez piespiedu solo traumu darba un bez atklāšanās spiediena.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā; saudzīga forma)',
        'Morning Pages: brīva rakstīšana bez spiediena',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?)',
        'Ikdienas čekins WhatsApp grupā (vai tiešraides zvana laikā)',
        'Saglabāt kopīgo stimulu robežu (Clean Shield)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): piezīmes par projekcijām, auksts ūdens, lasīšana vai Buddy saziņa',
      ],
      note: 'Nedēļas nogales atgādinājums: Sestdien drīkst apzināti atslābināt vienu personīgo vai kopīgo atturības lietu un padalīties grupā. Svētdien noteikumi atkal ir spēkā, rituāli ir brīvprātīgi, un vakarā tiekamies vīru aplī.',
    },
    compassCompanion: {
      impulse: 'Tas, kas mūs visvairāk aizskar citos, bieži nes kādu mūsu pašu неприpieņemtu daļu.',
      reflectionPrompt: 'Kāda citu cilvēku rīcība manī izraisa tūlītēju aizkaitinājumu? Un atskatoties uz pirmajām 5 dienām: kas mani spēcina un kas drīkst kļūt vienkāršāks?',
      microAction: 'Privāti pieraksti vienu novērojumu bez vainas sajūtas. Šī lapa pieder tikai tev.',
      safeAlternative: 'Droša alternatīva: Ja nevari piedalīties tiešraidē vai jūties emocionāli pārslogots: dodies mierīgā pastaigā dabā un padomā par savām veselīgajām robežām. Nevienam nav pienākuma atklāt personīgas traumas.',
    },
    communityTopic: 'Vadīts Brotherhood tiešraides zvans un WhatsApp čekins (aizsargāta telpa, brīvprātīga dalīšanās).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Zvana saite grupā un kalendārā',
  },
  {
    dayNumber: 6,
    stage: 'trunk',
    stageTitle: '2. fāze: Stumbrs un modeļi (4.–7. diena)',
    title: '6. diena: Iekšējā vadība — 4 arhetipi',
    subtitle: 'Simboliskas perspektīvas: Karalis, Karotājs, Burvis un Mīlnieks',
    coreFocus: 'Iekšējā vadība kā simboliska karte — bez psiholoģiskām diagnozēm un bez papildu obligātiem uzdevumiem.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā)',
        'Morning Pages: brīva rakstīšana no rīta',
        'Īss vakara atskats ar 3 jautājumiem (Sajūtas · Pateicība · Mācība)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu (Clean Shield)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): turpināt izvēlētos papildu ieradumus (kustība, lasīšana, auksts ūdens, savi atturības punkti), ja tie tevi atbalsta',
      ],
      note: 'Četri arhetipi kalpo kā simbolisks orientieris, nevis psiholoģiska diagnoze vai eksāmens.',
    },
    compassCompanion: {
      impulse: 'Arhetipi ir iekšējās vadības spēki: Karalis rada kārtību un tālredzību. Karotājs nosaka robežas un rīkojas. Burvis saskata kopsakarības. Mīlnieks savieno un sajūt dzīvi.',
      reflectionPrompt: 'Kur manā dzīvē šodien ir vajadzīga Karaļa mierīgā cieņa, Karotāja skaidrā robeža, Burvja viedums vai Mīlnieka siltums?',
      microAction: 'Izvēlies šodienai vienu arhetipa kvalitāti kā apzinātu fokusu konkrētai situācijai.',
    },
    communityTopic: 'WhatsApp grupas čekins: Kura arhetipa perspektīva tev šodien dod visvairāk skaidrības?',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles teorijas impulss kursa arhīvā',
  },
  {
    dayNumber: 7,
    stage: 'trunk',
    stageTitle: '2. fāze: Stumbrs un modeļi (4.–7. diena)',
    title: '7. diena: Pašības arhitektūra',
    subtitle: 'Ķermenis, emocija, doma un vērojošā apzinātība',
    coreFocus: 'Četri pieredzes slāņi kā refleksijas karte — mierīgs tilts uz 8. dienu.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā)',
        'Morning Pages: brīvi rakstīt bez perfekcionisma',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu (Clean Shield)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): auksts ūdens, Digital Sunset, lasīšana, kustība vai Buddy kontakts',
      ],
      note: 'Arī šodien bez lieka spiediena darbojas kopīgais minimums. Izmanto četrus slāņus kā apstāšanās karti.',
    },
    compassCompanion: {
      impulse: 'Tu neesi savas mainīgās domas, mirkļa emocijas vai ķermeņa sajūtas. Tu esi apzinātā klātbūtne, kas to visu spēj novērot.',
      reflectionPrompt: 'Paņem divas minūtes: Ko jūt ķermenis? Kāda emocija ir klātesoša? Kāda doma aizpeld garām? Un kas ir mierīgais vērotājs aiz tām?',
      microAction: 'Šodien trīs reizes apstājies uz 60 sekundēm un vienkārši novēro četrus slāņus (ķermenis, emocija, doma, vērotājs).',
    },
    communityTopic: 'WhatsApp grupas čekins: Vērotāja telpa — sagatavošanās 8. dienai.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles audio impulss kursa arhīvā',
  },
  {
    dayNumber: 8,
    stage: 'direction',
    stageTitle: '3. fāze: Virziens un integrācija (8.–10. diena)',
    title: '8. diena: Laicīgums, pārorientēšanās un dzīva elpa',
    subtitle: 'Memento Mori un atjaunošanās elpa',
    coreFocus: 'Fokuss uz būtisko caur dzīves galīguma perspektīvu.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā)',
        'Morning Pages: brīva rakstīšana par prioritātēm un būtisko',
        'Īss vakara atskats ar 3 jautājumiem (Sajūtas · Pateicība · Mācība)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu (Clean Shield)',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): elpošanas prakse (Vital Breathing tikai tad, ja tas ir droši veselībai), auksts ūdens vai Buddy saruna',
      ],
      note: 'Svarīga drošības piezīme: Vital Breathing ir brīvprātīga pašizpētes prakse, nevis obligāta prasība vai medicīniska metode.',
    },
    compassCompanion: {
      impulse: 'Tavs laiks ir ierobežots. Tas, kas šodien šķiet steidzams, izbalē mūžības priekšā. Kas paliek patiesi svarīgs?',
      reflectionPrompt: 'Ja man būtu atlicis dzīvot tieši viens gads: Ko es pārtrauktu darīt jau šodien? Ar ko es mierīgi un apņēmīgi sāktu?',
      microAction: 'Elpo 5 minūtes dziļi un mierīgi krūtīs un vēderā. Sajūti dzīvās elpas dāvanu.',
      safeAlternative: 'Saudzīga un droša alternatīva: Reiboņa, diskomforta, grūtniecības vai sirds un asinsvadu problēmu gadījumā neveic intensīvu elpošanu. Tā vietā izmanto mierīgu 4-4 kvadrāta elpošanu (4 sek. ieelpa, 4 sek. pauze, 4 sek. izelpa, 4 sek. pauze) vai atpūties ar roku uz sirds.',
    },
    communityTopic: 'WhatsApp grupas čekins un brīvprātīga elpošanas sesija.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles elpošanas audio kursa arhīvā',
  },
  {
    dayNumber: 9,
    stage: 'direction',
    stageTitle: '3. fāze: Virziens un integrācija (8.–10. diena)',
    title: '9. diena: Pašatcerēšanās un 30 dienu solis',
    subtitle: 'Tilta būvēšana uz ikdienu',
    coreFocus: 'VIENS konkrēts nākamais solis nākamajām 30 dienām — bez nereāla pārslodzes plāna.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma (no rīta un vakarā)',
        'Morning Pages: brīva rakstīšana un sava 30 dienu enkura formulēšana',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?)',
        'Ikdienas čekins WhatsApp grupā (teksts, balss, video vai zvans)',
        'Saglabāt kopīgo stimulu robežu līdz noslēgumam',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): izvērtēt, kurus brīvprātīgos elementus (lasīšanu, kustību, Digital Sunset) vēlies mierīgi saglabāt ikdienā',
      ],
    },
    compassCompanion: {
      impulse: 'Resets zaudē jēgu, ja 11. dienā tas izgaist pārslodzē. Patiesa meistarība ir viena reāla enkura noturēšanā ikdienā.',
      reflectionPrompt: 'Kuru VIENU praksi no šīm 10 dienām es paņemšu līdzi kā stabilu enkuru savās nākamajās 30 dienās?',
      microAction: 'Formulē savu 30 dienu soli vienā skaidrā teikumā un ieraksti to savā Kompasā.',
    },
    communityTopic: 'WhatsApp grupas čekins: Dalīšanās ar 30 dienu enkuru un sagatavošanās 10. dienai.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Izvēles integrācijas ceļvedis kursa arhīvā',
  },
  {
    dayNumber: 10,
    stage: 'direction',
    stageTitle: '3. fāze: Virziens un integrācija (8.–10. diena)',
    title: '10. diena: Noslēgums, privātā vēstule un brālība',
    subtitle: 'Svinīgs aplis un apņemšanās pret sevi',
    coreFocus: 'Privāta vēstule savam nākotnes es — intimitātes aizsardzība aplī.',
    originalStandards: {
      level1: [
        '2× 15 minūtes meditācijas / klusuma un pateicības (no rīta un vakarā)',
        'Morning Pages / Privātā vēstule: uzraksti privātu vēstuli sev (tā paliek tikai pie tevis)',
        'Īss vakara atskats ar 3 jautājumiem (1. Kā es šobrīd jūtos? · 2. Par ko es esmu pateicīgs? · 3. Ko es šodien iemācījos?)',
        'Noslēguma čekins WhatsApp grupā vai kopīgajā noslēguma zvanā / vīru aplī',
        'Apzināts un cieņpilns 10 aktīvo Reset dienu noslēgums',
      ],
      level2: [
        'Personīgais plāns (pēc izvēles): apzināts pārejas rituāls (pastaiga dabā, auksts ūdens vai brīvprātīga saruna ar Buddy)',
      ],
      note: 'Tava vēstule sev lietotnē netiek saglabāta. Grupā vai aplī tu dalies tikai ar to, ko pats brīvprātīgi izvēlies.',
    },
    compassCompanion: {
      impulse: 'Tu esi izturējis 10 aktīvas dienas, godīgi ieskatījies sevī un radījis telpu skaidrībai. Godini šo ceļu.',
      reflectionPrompt: 'Ko es šajās 10 dienās uzzināju par savu patieso spēku? Kas es esmu, kad palieku uzticīgs sev?',
      microAction: 'Pabeidz savu privāto vēstuli. Pēc tam pēc izvēles uzraksti vienu teikumu (snippet), ar kuru vēlies padalīties aplī.',
    },
    communityTopic: 'Kopīgs noslēguma vīru aplis un čekins WhatsApp grupā.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Zvana saite grupā un kalendārā',
    isPrivateLetterDay: true,
  },
];

export function getResetCurriculum(lang: Language = 'de'): ResetDayCurriculum[] {
  if (lang === 'de') {
    return RESET_CURRICULUM_DE;
  }
  if (lang === 'lv') {
    return RESET_CURRICULUM_LV;
  }
  return RESET_CURRICULUM_EN;
}

export const RESET_CURRICULUM: ResetDayCurriculum[] = RESET_CURRICULUM_DE;

