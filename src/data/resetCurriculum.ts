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

export const RESET_CURRICULUM: ResetDayCurriculum[] = [
  {
    dayNumber: 0,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & State (Tag 0–3)',
    title: 'Tag 0: Ankommen, Ausrichten & Commitment',
    subtitle: 'Vorbereitung auf den 10-Tage-Reset',
    coreFocus: 'Absicht klären, Buddy kontaktieren und den geschützten Raum betreten.',
    originalStandards: {
      level1: [
        'Commitment zu 10 Tagen radikaler Ehrlichkeit & Abstinenz festlegen',
        'Feste Zeiten für Morgen- & Abendpraxis reservieren (2x 15 Min Stille/Meditation)',
        'Notizbuch für Morning Pages bereitstellen',
        'Kontakt zum persönlichen Reset-Buddy aufnehmen & Check-in-Zeiten vereinbaren',
      ],
      level2: [
        'Digital Detox vorbereiten: Benachrichtigungen deaktivieren, Social Apps auslagern',
        'Küche klären: Zucker, Alkohol und verarbeitete Nahrungsmittel entfernen',
        'Kaltwasserdusche / Kältepraxis für die kommenden Tage vorbereiten',
      ],
      note: 'Die Original-Standards sind das erprobte Gerüst des 10-Tage-Resets. Wähle bewusst Level 1 oder Level 2.',
    },
    compassCompanion: {
      impulse: 'Ein Reset beginnt nicht mit Hektik, sondern mit einer klaren, lautlosen Entscheidung.',
      reflectionPrompt: 'Was ist meine tiefste Absicht für diese 10 Tage? Welcher Lebensbereich ruft am lautesten nach Klarheit?',
      microAction: 'Schreibe einen einzigen ehrlichen Satz als Leitstern für die nächsten 10 Tage auf.',
    },
    communityTopic: 'Vorstellungsrunde im Skool-Classroom: Dein Warum teilen & Buddy grüßen.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Kick-off Call Aufzeichnung folgt nach Live-Termin',
  },
  {
    dayNumber: 1,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & State (Tag 0–3)',
    title: 'Tag 1: Baseline & Ehrliche Bestandsaufnahme',
    subtitle: 'Wo stehe ich wirklich?',
    coreFocus: 'Wahrnehmen ohne Beschönigung und ohne Verurteilung.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation / stilles Sitzen',
        'Morning Pages (3 handschriftliche Seiten ungefilterte Gedanken)',
        'Abendlicher Check-in mit sich selbst',
        'Kurze Nachricht an den Buddy: „Tag 1 vollendet“',
        'Vollständige Einhaltung der vereinbarten Abstinenz',
      ],
      level2: [
        'Kaltes Wasser am Morgen (mind. 60 Sek. kalt duschen)',
        'Ernährung: Clean Eating, kein raffinierter Zucker',
        'Digital Detox: Kein Social Media, Bildschirme nur für Arbeitsfokus',
      ],
    },
    compassCompanion: {
      impulse: 'Du musst heute nichts beweisen oder reparieren. Sieh den Wald deines Lebens einfach an, wie er ist.',
      reflectionPrompt: 'Wo stehe ich in meinen drei Ebenen – Wurzeln (Energie & Werte), Stamm (Rhythmus) und Krone (Projekte)?',
      microAction: 'Erfasse deine Baseline heute im Check-in, ohne dich dafür zu verurteilen.',
    },
    communityTopic: 'Tagesimpuls im Skool-Klassenzimmer: Radikale Ehrlichkeit mit sich selbst.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Tages-Audio folgt im Kursbereich',
  },
  {
    dayNumber: 2,
    stage: 'roots',
    stageTitle: 'Phase 1: Wurzeln & State (Tag 0–3)',
    title: 'Tag 2: Reizreduktion & Stille',
    subtitle: 'Dopamin-Reset & Reizentzug',
    coreFocus: 'Reizüberflutung erkennen und lernen, Stille auszuhalten.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Meditation',
        'Morning Pages am Morgen',
        'Bewusster Medienverzicht während Mahlzeiten und Übergängen',
        'Buddy-Check-in am Abend',
        'Abstinenz halten',
      ],
      level2: [
        'Strikter Digital Detox: Smartphone nur für elementare Anrufe, Graustufenmodus',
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
    stageTitle: 'Phase 1: Wurzeln & State (Tag 0–3)',
    title: 'Tag 3: Körper-Wertschätzung & konkrete Fürsorge',
    subtitle: 'Der Körper als Fundament, nicht als Werkzeug',
    coreFocus: 'Konkrete physische Fürsorge statt rein sensorischer Übungen.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation',
        'Morning Pages',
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
    title: 'Tag 4: Craving, Widerstand & Somatische Achtsamkeit',
    subtitle: 'Body-Scan als Hauptpraxis',
    coreFocus: 'Verlangen und Fluchtimpulse als Signale des Nervensystems verstehen.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation (Schwerpunkt: Geführter Body-Scan)',
        'Morning Pages: Beobachtung von Cravings und Widerständen',
        'Abend-Check-in & Buddy-Meldung',
        'Abstinenz halten – Fluchtimpulse somatisch beobachten statt auszuagieren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Verstärkte Achtsamkeitspausen: Bei jedem Widerstand 3 Atemzüge im Körper verweilen',
        'Digital Detox & Clean Eating weiterführen',
      ],
    },
    compassCompanion: {
      impulse: 'Cravings sind keine Feinde, sondern Rufe nach Beruhigung. Widerstand zeigt dir genau, wo das Wachstum beginnt.',
      reflectionPrompt: 'Wo im Körper spüre ich den Impuls wegzulaufen oder mich abzulenken? Kann ich 3 Minuten lang damit atmen, ohne zu handeln?',
      microAction: 'Mache heute einen 5-minütigen Body-Scan von den Fußsohlen bis zum Scheitel.',
    },
    communityTopic: 'Live-Q&A / Somatic Check-in im Zoom/Skool-Raum: Mit Widerständen sein.',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Geführter Audio-Body-Scan folgt in Kürze',
  },
  {
    dayNumber: 5,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 5: Vorbereitung Schattenarbeit & Projektionen',
    subtitle: 'Vorbereitung auf den geschützten Kreis',
    coreFocus: 'Reflexion im Vorfeld der geführten Session – kein Solo-Zwang, kein Offenbarungsdruck.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Kontemplation',
        'Morning Pages: Notizen zur Vorbereitung auf den geführten Brotherhood-Call',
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
      safeAlternative: 'Sichere Alternative: Falls du an der Live-Session nicht teilnehmen kannst oder dich emotional überfordert fühlst: Mache stattdessen einen ruhigen Spaziergang in der Natur und reflektiere über deine persönlichen gesunden Grenzen. Niemand wird zu Offenbarungen gezwungen.',
    },
    communityTopic: 'Geführter Brotherhood Live-Call (Geschützter Raum ohne Aufzeichnung privater Bekenntnisse).',
    hasVideoAudioMaterial: false,
    materialStatusText: 'Zoom-Link im Skool-Kalender (geschützter Live-Call)',
  },
  {
    dayNumber: 6,
    stage: 'trunk',
    stageTitle: 'Phase 2: Stamm & Muster (Tag 4–7)',
    title: 'Tag 6: Inner Leadership — Die 4 Archetypen',
    subtitle: 'Symbolische Perspektiven: König, Krieger, Magier & Liebhaber',
    coreFocus: 'Innere Führung und Tatkraft als symbolische Landkarte – keine Persönlichkeitsdiagnose, keine zusätzlichen Pflichtaufgaben.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation / stilles Sitzen',
        'Morning Pages',
        'Tägliche Basisstandards beibehalten (keine zusätzlichen Pflichtaufgaben)',
        'Abend-Check-in & kurze Nachricht an den Buddy',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Ernährung & Detox weiterführen',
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
    title: 'Tag 7: The Architecture of the Self — Die Architektur des Selbst',
    subtitle: 'Körper, Emotion, Gedanke & wahrnehmende Aufmerksamkeit',
    coreFocus: 'Die vier Ebenen des Erlebens als Reflexionskarte – keine zusätzliche Pflichtübung, sondern Brücke zu Tag 8.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille',
        'Morning Pages',
        'Abendlicher Check-in & Buddy-Meldung',
        'Abstinenz wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Detox & Clean Eating weiterführen',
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
    title: 'Tag 8: Sterblichkeit, Neuausrichtung & Vital Breathing',
    subtitle: 'Memento Mori & Atem der Erneuerung',
    coreFocus: 'Ausrichtung auf das Wesentliche durch die Endlichkeit des Lebens.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Meditation',
        'Morning Pages: Schreiben über Endlichkeit und Prioritäten',
        'Atemübung (Vital Breathing nur wenn gesundheitlich passend)',
        'Buddy-Gespräch & Abend-Check-in',
        'Abstinenz halten',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Intensive Atem-Session oder bewusstes Fastenfenster',
      ],
      note: 'Wichtiger Sicherheitshinweis: Vital Breathing ist eine Selbsterfahrungspraxis, keine medizinische Maßnahme.',
    },
    compassCompanion: {
      impulse: 'Deine Lebenszeit ist endlich. Was heute wichtig erscheint, verblasst im Angesicht der Endlichkeit. Was bleibt übrig?',
      reflectionPrompt: 'Wenn ich noch genau ein Jahr zu leben hätte: Was würde ich ab heute keinen einzigen Tag mehr tun? Womit würde ich sofort beginnen?',
      microAction: 'Atme 5 Minuten tief und ruhig in deinen Brust- und Bauchraum. Fühle das Wunder des lebendigen Atems.',
      safeAlternative: 'Sanfte sichere Alternative: Bei Schwindel, Unwohlsein, Schwangerschaft oder Herz-Kreislauf-Themen Vital Breathing sofort beenden. Nutze stattdessen die sanfte 4-4 Kastenatmung (4 Sek. ein, 4 Sek. halten, 4 Sek. aus, 4 Sek. halten) oder liege entspannt mit einer Hand auf dem Herz.',
    },
    communityTopic: 'Live Breathwork Session / Video-Anleitung im Skool-Klassenzimmer.',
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
        'Morning Pages: Definition des 30-Tage-Schritts',
        'Buddy-Austausch: Den 30-Tage-Anker gegenseitig spiegeln',
        'Abend-Check-in',
        'Abstinenz bis zum feierlichen Abschluss wahren',
      ],
      level2: [
        'Kaltes Wasser am Morgen',
        'Planung der Post-Reset-Routinen (Clean Eating & Detox im Alltag)',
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
    subtitle: 'Feierlicher Kreis & Commitment an dich selbst',
    coreFocus: 'Privater Brief an das zukünftige Ich – Schutz der Intimsphäre im Kreis.',
    originalStandards: {
      level1: [
        '2x 15 Minuten Stille / Dankbarkeit',
        'Schreiben des privaten Commitment-Briefs an dich selbst (versiegeln oder wegschließen)',
        'Teilnahme am feierlichen Abschlusskreis (Live-Call)',
        'Abschluss-Gespräch & ehrliches Feedback mit dem Buddy',
        'Bewusstes und feierliches Beenden der 10-Tage-Abstinenz',
      ],
      level2: [
        'Feierliches Kaltbad oder Sprung ins kalte Wasser als Übergangsritual',
        'Bewusstes Fastenbrechen mit vollwertigen Lebensmitteln',
      ],
      note: 'Dein Brief an dich selbst bleibt zu 100% privat. Im Kreis teilst du nur einen einzigen freiwilligen Satz.',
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
