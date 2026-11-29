import { RootedState, SkillNode, Language } from '../types';

/**
 * Errechnet dynamisch alle Skill-Tree-Knoten basierend auf dem echten Fortschritt des Nutzers
 */
export const calculateSkillTree = (state: RootedState): SkillNode[] => {
  const { identity, habits, commitments, checkIns, reviews, activeDays, customSkills = [] } = state;

  const totalActiveDays = activeDays?.length || 1;
  const totalHabitCompletions = habits.reduce((acc, h) => acc + (h.completedDates?.length || 0), 0);
  const totalReviews = Object.keys(reviews || {}).length;
  const totalCheckIns = Object.keys(checkIns || {}).length;

  // Commitment Logs zählen
  const bookCommitment = commitments.find((c) => c.category === 'book' || c.id === 'c-book');
  const bookLogs = bookCommitment ? Object.keys(bookCommitment.logs || {}).length : 0;

  const brotherhoodCommitment = commitments.find((c) => c.category === 'men' || c.id === 'c-men');
  const brotherhoodLogs = brotherhoodCommitment ? Object.keys(brotherhoodCommitment.logs || {}).length : 0;

  const youtubeCommitment = commitments.find((c) => c.category === 'youtube' || c.id === 'c-youtube');
  const youtubeLogs = youtubeCommitment ? Object.keys(youtubeCommitment.logs || {}).length : 0;

  const selfcareCommitment = commitments.find((c) => c.category === 'selfcare' || c.id === 'c-selfcare');
  const selfcareLogs = selfcareCommitment ? Object.keys(selfcareCommitment.logs || {}).length : 0;

  // Helper für Level und Progress (Stufen 1-5)
  const calcLevelAndProgress = (points: number, pointsPerLevel = 3): { level: number; progress: number } => {
    const rawLevel = Math.floor(points / pointsPerLevel) + 1;
    const level = Math.min(5, Math.max(1, rawLevel));
    const remainder = points % pointsPerLevel;
    const progress = level >= 5 ? 100 : Math.round((remainder / pointsPerLevel) * 100);
    return { level, progress };
  };

  // Wurzel 1: Werte-Klarheit
  const valuesCount = identity.values?.length || 0;
  const valStats = calcLevelAndProgress(valuesCount * 2, 4);

  // Wurzel 2: Innere Ausrichtung & Glaubenssätze
  const beliefPoints = (identity.empoweringBeliefs ? 3 : 0) + (identity.targetIdentity ? 2 : 0);
  const beliefStats = calcLevelAndProgress(beliefPoints, 3);

  // Wurzel 3: Schamfreie Rückkehr
  const returnStats = calcLevelAndProgress(totalActiveDays, 4);

  // Stamm 1: Morgen-Klarheit
  const morningHabitsCount = habits.filter((h) => h.category === 'grounding' || h.routineType === 'personal').length;
  const morningStats = calcLevelAndProgress(totalCheckIns * 2 + morningHabitsCount, 4);

  // Stamm 2: Beständigkeit im Alltag
  const habitStats = calcLevelAndProgress(totalHabitCompletions, 6);

  // Stamm 3: Abend-Frieden & Loslassen
  const eveningStats = calcLevelAndProgress(totalReviews * 3, 5);

  // Krone 1: Buch & Philosophie
  const bookStats = calcLevelAndProgress(bookLogs * 2 + 1, 4);

  // Krone 2: Rooted Brotherhood
  const brotherStats = calcLevelAndProgress(brotherhoodLogs * 2 + 1, 4);

  // Krone 3: Authentische Stimme & YouTube
  const youtubeStats = calcLevelAndProgress(youtubeLogs * 2 + 1, 4);

  // Krone 0 (Universal Reset): Fokus & Grenzen
  const focusCount = Object.values(checkIns || {}).filter((c) => c.keyStep).length;
  const focusStats = calcLevelAndProgress(focusCount * 2 + 1, 4);

  // Krone 4: Echte Selbstfürsorge
  const selfcareStats = calcLevelAndProgress(selfcareLogs * 2 + 1, 4);

  const defaultSkills: SkillNode[] = [
    // --- WURZELN (Roots: Wer bin ich? & Innere Haltung) ---
    {
      id: 'skill-values',
      zone: 'roots',
      title: 'Klarheit der Werte',
      category: 'Identität & Wahrheit',
      description: 'Die tiefen moralischen und spirituellen Wurzeln, die dir Halt im Lebenssturm geben.',
      level: valStats.level,
      progress: valStats.progress,
      unlocked: true,
      iconName: 'Shield',
      reflectionPrompt: 'Verkörpere ich heute meine Kernwerte in meinen kleinsten Entscheidungen?',
      linkedPillar: 'identity',
      scope: 'reset',
    },
    {
      id: 'skill-grounding',
      zone: 'roots',
      title: 'Innere Verwurzelung',
      category: 'Präsenz & Standfestigkeit',
      description: 'Die Fähigkeit, vom Getriebensein in die bewusste Ruhe und Körperpräsenz zurückzufinden.',
      level: beliefStats.level,
      progress: beliefStats.progress,
      unlocked: true,
      iconName: 'Sprout',
      reflectionPrompt: 'Bin ich der Fels oder lasse ich mich von den Meinungen und Sorgen treiben?',
      linkedPillar: 'identity',
      scope: 'reset',
    },
    {
      id: 'skill-return',
      zone: 'roots',
      title: 'Schamfreie Rückkehr',
      category: 'Radikale Akzeptanz',
      description: 'Wieder aufstehen ohne Schuldgefühle. Wahre Meisterschaft liegt nicht im Nie-Fallen, sondern im Wiederkehren.',
      level: returnStats.level,
      progress: returnStats.progress,
      unlocked: true,
      iconName: 'Compass',
      reflectionPrompt: 'Gestern verpasst? Heute ruhig, aufrecht und mit frischem Geist neu beginnen.',
      linkedPillar: 'identity',
      scope: 'reset',
    },

    // --- STAMM (Trunk: Was tue ich täglich? Rhythmus & Disziplin) ---
    {
      id: 'skill-morning',
      zone: 'trunk',
      title: 'Morgen-Klarheit',
      category: 'Erdung vor Lärm',
      description: 'In den Tag starten, bevor die digitale Außenwelt an die Tür klopft.',
      level: morningStats.level,
      progress: morningStats.progress,
      unlocked: true,
      iconName: 'Sun',
      reflectionPrompt: 'Habe ich heute bewusst geatmet, bevor ich den ersten Bildschirm berührt habe?',
      linkedPillar: 'habits',
      scope: 'reset',
    },
    {
      id: 'skill-consistency',
      zone: 'trunk',
      title: 'Beständiger Rhythmus',
      category: 'Gewohnheitskraft',
      description: 'Kleine, scheinbar unbedeutende Handlungen, die sich über Wochen zu tiefer Kraft potenzieren.',
      level: habitStats.level,
      progress: habitStats.progress,
      unlocked: true,
      iconName: 'Repeat',
      reflectionPrompt: 'Habe ich heute meinen Mini-Schritt getan, auch wenn die Motivation schwach war?',
      linkedPillar: 'habits',
      scope: 'reset',
    },
    {
      id: 'skill-evening',
      zone: 'trunk',
      title: 'Abend-Frieden',
      category: 'Abschluss & Dankbarkeit',
      description: 'Den Tag mit Würde und Selbstmitgefühl abschließen. Frieden schließen mit dem, was war.',
      level: eveningStats.level,
      progress: eveningStats.progress,
      unlocked: true,
      iconName: 'Moon',
      reflectionPrompt: 'Was darf morgen leichter sein? Was habe ich heute gut gemeistert?',
      linkedPillar: 'habits',
      scope: 'reset',
    },

    // --- KRONE (Crown: Wohin wirke ich? Schöpferkraft & Hingabe) ---
    {
      id: 'skill-focus-action',
      zone: 'crown',
      title: 'Fokus & Grenzen',
      category: 'Handlungsklarheit',
      description: 'Konkrete Prioritäten setzen und liebevoll Nein sagen zu dem, was Energie raubt.',
      level: focusStats.level,
      progress: focusStats.progress,
      unlocked: true,
      iconName: 'Compass',
      reflectionPrompt: 'Habe ich heute meinen wichtigsten Kernschritt getan und meine Grenzen gewahrt?',
      linkedPillar: 'identity',
      scope: 'reset',
    },
    {
      id: 'skill-book',
      zone: 'crown',
      title: 'Buch & Botschaft',
      category: 'Geist & Philosophie',
      description: 'Deine Erkenntnisse formulieren und der Welt als geordnetes Buch schenken.',
      level: bookStats.level,
      progress: bookStats.progress,
      unlocked: true,
      iconName: 'BookOpen',
      reflectionPrompt: 'Welche ehrliche Botschaft möchte heute durch mich Gestalt annehmen?',
      linkedPillar: 'book',
      scope: 'expansion',
    },
    {
      id: 'skill-brotherhood',
      zone: 'crown',
      title: 'Rooted Brotherhood',
      category: 'Gemeinschaft & Dienst',
      description: 'Männer begleiten, ehrliche Kreise halten und Brüderlichkeit ohne Vergleich leben.',
      level: brotherStats.level,
      progress: brotherStats.progress,
      unlocked: true,
      iconName: 'HeartHandshake',
      reflectionPrompt: 'Mit welchem Mann kann ich heute ein wahrhaftiges Wort austauschen?',
      linkedPillar: 'brotherhood',
      scope: 'expansion',
    },
    {
      id: 'skill-youtube',
      zone: 'crown',
      title: 'Authentische Stimme & Ausdruck',
      category: 'Ausdruck & Mut',
      description: 'Wahrhaftig deine Gedanken, Erkenntnisse oder Inhalte teilen – ohne Perfektionismus, im Dienst an anderen.',
      level: youtubeStats.level,
      progress: youtubeStats.progress,
      unlocked: true,
      iconName: 'Compass',
      reflectionPrompt: 'Habe ich heute den Mut, mich unvollkommen, aber echt mitzuteilen?',
      linkedPillar: 'youtube',
      scope: 'expansion',
    },
    {
      id: 'skill-selfcare',
      zone: 'crown',
      title: 'Radikale Selbstfürsorge',
      category: 'Körper & Ruhe',
      description: 'Zeit für dich selbst als eigenständiger Wert – kein Bonus, den du dir erst erarbeiten musst.',
      level: selfcareStats.level,
      progress: selfcareStats.progress,
      unlocked: true,
      iconName: 'Heart',
      reflectionPrompt: 'Habe ich mir heute einen Raum geschenkt, in dem ich einfach nur sein darf?',
      linkedPillar: 'selfcare',
      scope: 'expansion',
    },
  ];

  // Benutzerdefinierte Skills mergen
  const merged = [...defaultSkills];
  for (const custom of customSkills) {
    const existingIdx = merged.findIndex((s) => s.id === custom.id);
    const customWithScope: SkillNode = {
      ...custom,
      scope: custom.scope || 'personal',
    };
    if (existingIdx >= 0) {
      merged[existingIdx] = customWithScope;
    } else {
      merged.push(customWithScope);
    }
  }

  return merged;
};

export const getSkillLevelLabel = (level: number, language: Language = 'de'): string => {
  const isEn = language === 'en';
  const isLv = language === 'lv';

  switch (level) {
    case 1:
      return isEn ? 'Seedling' : isLv ? 'Asns' : 'Keimling';
    case 2:
      return isEn ? 'Sprouting' : isLv ? 'Augošs' : 'Erwachend';
    case 3:
      return isEn ? 'Grounded' : isLv ? 'Iesakņojies' : 'Verwurzelt';
    case 4:
      return isEn ? 'Resilient' : isLv ? 'Stabils' : 'Sturmfest';
    case 5:
      return isEn ? 'Mastery' : isLv ? 'Meistars' : 'Meisterschaft';
    default:
      return isEn ? 'Growing' : isLv ? 'Aug' : 'Wachsend';
  }
};
