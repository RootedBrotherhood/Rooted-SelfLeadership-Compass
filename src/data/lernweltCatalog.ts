import {
  ChapterWorld,
  KnowledgeTopic,
  LernweltLesson,
  ResetVideoLesson,
} from '../types/lernwelt';

export const PILOT_MEDITATION_WORLD_ID = 'world-meditation';

/**
 * 10 Reset-priorisierte Lexikon- & Wiki-Themen (Issues #24 & #28)
 * - Answer-first-Struktur: Kurzdefinition zuerst, dann Alltagsbezug, ausführlicher Wiki-Artikel & Sicherheitsgrenzen
 * - Jederzeit frei zugänglich über Vorder- und Hintereingang (Lexikon, Lektionen, Buch & 10-Tage-Reset)
 * - HWG-konform, trauma-sensibel und ohne personenbezogene Daten
 */
export const KNOWLEDGE_TOPICS: KnowledgeTopic[] = [
  {
    id: 'topic-meditation',
    slug: 'meditation-und-stille',
    title: 'Meditation & Stille',
    shortDefinition:
      'Meditation ist kein Leeren des Kopfes und keine Selbstoptimierung, sondern ein freundliches Übungsfeld für Selbstkontakt: wahrnehmen, was im Körper und Geist gerade da ist, ohne sofort reagieren zu müssen.',
    everydayContext:
      'Im Alltag begegnen wir Stille oft erst, wenn wir erschöpft sind. Schon 2–5 Minuten bewusstes Innehalten helfen, den Autopiloten zu unterbrechen – im Sitzen, im Gehen oder mit offenen Augen am Fenster.',
    wikiContentMarkdown: `## Meditation für Einsteiger (ohne Ziel Gedankenleere)

**Kurzantwort:** Bei Meditation geht es nicht darum, nichts mehr zu denken oder besonders entspannt zu wirken. Meditation ist die einfache Praxis, für ein paar Minuten mit dem eigenen Erleben in Kontakt zu bleiben – mit dem Atem, dem Gewicht auf dem Stuhl oder den Geräuschen im Raum.

### Warum „Gedankenleere“ ein Missverständnis ist
Viele Menschen brechen ihre ersten Versuche ab, weil der Kopf nach zehn Sekunden wieder plant, grübelt oder kommentiert. Sie glauben dann: *„Ich kann nicht meditieren.“* Doch das Gehirn tut beim Denken genau das, wofür es gebaut ist.

In *Die vergessene Beziehung* (Kapitel 14) heißt es dazu: Sobald Meditation zum nächsten Leistungsanspruch wird – ruhig sein wollen, nichts denken wollen –, wiederholt sie genau den Druck, von dem wir uns eigentlich erholen wollten. Der eigentliche Trainingsmoment ist **nicht** die Gedankenstille, sondern der freundliche Augenblick, in dem du bemerkst: *„Aha, ich war gerade in Gedanken“* – und ohne Selbstvorwurf zum Körper oder Atem zurückkehrst.

### Drei alltagstaugliche Zugänge
1. **Körpergewicht spüren:** Nimm wahr, wo deine Füße den Boden berühren und wie das Becken auf der Sitzfläche ruht.
2. **Natürlicher Atem:** Beobachte das Ein- und Ausströmen der Luft, ohne den Rhythmus künstlich zu erzwingen.
3. **Offene Wahrnehmung im Raum:** Lass die Augen ruhig offen, ruhe mit dem Blick auf einem Punkt vor dir und nimm Geräusche einfach als Klang wahr.

### Brücke in den 10-Tage-Reset & das Buch
Im 10-Tage-Reset bildet die morgendliche und abendliche Stille einen verlässlichen Rahmen. Dabei gilt immer: Eine sanfte, kurze oder angepasste Form (z. B. 2–5 Minuten mit offenen Augen oder ein ruhiger Gang ohne Smartphone) ist genauso wertvoll wie langes stilles Sitzen.`,
    safetyAndBoundaries:
      'Meditation ist eine Praxis der Selbstwahrnehmung, kein Ersatz für Psychotherapie oder medizinische Behandlung. Du darfst die Augen jederzeit offen lassen, deine Haltung verändern oder die Übung beenden, wenn innere Unruhe oder Enge zu stark werden.',
    sourceChapterId: 'kapitel-14',
    linkedLessonIds: [
      'lesson-meditation-1',
      'lesson-meditation-3',
      'lesson-meditation-4',
      'lesson-reiz-1',
    ],
    isResetPriority: true,
    category: 'meditation',
  },
  {
    id: 'topic-atmung-nervensystem',
    slug: 'atmung-und-nervensystem',
    title: 'Atmung & Nervensystem',
    shortDefinition:
      'Der Atem ist ein direkter Spiegel unseres autonomen Nervensystems und zugleich eine sanfte Brücke zur Selbstregulation: Besonders ein ruhiges, leicht verlängertes Ausatmen signalisiert dem Körper Sicherheit.',
    everydayContext:
      'Am Bildschirm oder unter Termindruck atmen wir oft unbemerkt flach oder halten die Luft an („Bildschirm-Apnoe“). Zwei bis drei ruhige Atemzüge mit langer Ausatmung holen den Körper aus der unbewussten Anspannung zurück.',
    wikiContentMarkdown: `## Atmung und Nervensystem (inkl. Sicherheitsgrenzen)

**Kurzantwort:** Die Atmung läuft von allein ab und lässt sich dennoch bewusst einladen. Während das Einatmen den Kreislauf leicht aktiviert, unterstützt ein ruhiges, unaufgeregtes Ausatmen den beruhigenden Zweig des autonomen Nervensystems (Parasympathikus).

### Das Ausatmen als sanftes Bremspedal
Unter Daueranspannung bereitet sich unser Organismus auf Handlung vor: Der Atem wird flacher und wandert in den oberen Brustkorb. Versuchen wir in solchen Momenten, uns rein gedanklich zu beruhigen (*„Reg dich nicht auf“*), erreicht das den Körper oft kaum.

Über ein langsames, weiches Ausatmen – etwa beim **Physiologischen Seufzer** (zweimal sanft durch die Nase einatmen, lang und entspannt durch den Mund ausatmen) oder einer ausgeglichenen **Box-Atmung** – bekommt der Körper ein physisches Signal: *Gerade ist kein akuter Notfall. Ich darf langsamer werden.*

### Wissenschaftliche Einordnung ohne Heilversprechen
Studien und Übersichtsarbeiten (u. a. Laborde et al. 2022; Balban et al. 2023, siehe Kapitel 14) zeigen ermutigende Hinweise darauf, dass bewusst verlangsamtes Atmen die Herzratenvariabilität unterstützen und das subjektive Stressempfinden im Alltag senken kann. Diese Übungen sind alltagstaugliche Werkzeuge zur Selbstregulation – keine medizinische Therapie und kein Wundermittel.

### Klare Sicherheitsgrenzen bei Atemübungen
- **Kein Pressen oder Erzwingen:** Der Atem wird eingeladen, niemals mit Druck gepresst.
- **Keine Hyperventilation im Alleingang:** Sehr schnelles, intensives Atmen oder extremes Luftanhalten gehören in einen fachkundig begleiteten Rahmen, besonders bei Herz-Kreislauf-Themen, Asthma, Schwangerschaft oder starker innerer Belastung.
- **Sofort-Rückkehr:** Bei Schwindel, Kribbeln oder Unwohlsein kehrst du sofort zu deinem ganz normalen, ungesteuerten Alltagsatem zurück.`,
    safetyAndBoundaries:
      'Atemübungen in dieser App dienen der sanften Alltagsregulation und stellen keine Heilkunde oder Therapie dar. Bei Schwindel, Atemnot, Herzrasen oder Unwohlsein bitte sofort normal weiteratmen, die Augen öffnen und die Übung beenden.',
    sourceChapterId: 'kapitel-14',
    linkedLessonIds: [
      'lesson-meditation-2',
      'lesson-meditation-4',
    ],
    isResetPriority: true,
    category: 'nervous-system',
  },
  {
    id: 'topic-unruhe-anker',
    slug: 'wenn-es-unruhig-wird-aussen-anker',
    title: 'Wenn es unruhig wird (Außen-Anker)',
    shortDefinition:
      'Wenn der Blick nach innen oder auf den Atem Unruhe verstärkt, helfen Außen-Anker: offene Augen, der spürbare Druck der Fußsohlen auf dem Boden oder das Benennen von Dingen im Raum.',
    everydayContext:
      'Nicht an jedem Tag tut geschlossene Stille gut. Nach konfliktreichen Gesprächen oder bei starker Überreizung gibt die Orientierung im sichtbaren Raum oft schneller Halt als das Beobachten des Körperinneren.',
    wikiContentMarkdown: `## Wenn es unruhig wird: Offene Augen & Alternativ-Anker

**Kurzantwort:** Innere Einkehr ist kein Ausdauertest. Wenn das Schließen der Augen oder das Beobachten des Atems Enge, Gedankenrasen oder Unbehagen auslöst, wechselst du bewusst von einem **Innen-Anker** zu einem **Außen-Anker**.

### Warum Stille sich manchmal laut anfühlt
Sobald äußere Ablenkungen wegfallen, wird spürbar, was im Alltag überdeckt war (Kapitel 4 & 14). Für ein stark aktiviertes Nervensystem kann der geschlossene Blick nach innen sich wie Kontrollverlust anfühlen. Systematische Übersichtsarbeiten zeigen, dass ein Teil der Meditierenden zeitweise Unruhe oder Beklemmung erlebt, wenn starr weitergeübt wird. Deshalb gilt bei Rooted: **Selbstkontakt schließt ein, die eigenen Grenzen zu achten.**

### Drei bewährte Außen-Anker für sofortige Orientierung
1. **Augen öffnen & Raum überblicken:** Lass den Blick langsam durch das Zimmer wandern und benenne innerlich drei Gegenstände, die du siehst (z. B. *„Holztisch, Tasse, Fensterrahmen“*).
2. **Fußsohlen & Schwerkraft:** Drücke beide Füße spürbar in den Boden. Nimm die Festigkeit des Untergrunds wahr, der dich trägt.
3. **Klänge im Außen:** Lausche für 30 Sekunden ausschließlich auf Geräusche außerhalb deines Körpers (Vögel vor dem Fenster, fernes Rauschen, das Ticken einer Uhr).

### Haltung ändern ist erlaubt
Du darfst jederzeit vom Sitzen ins Stehen oder in einen ruhigen Gang wechseln. Eine Übung bewusst anzupassen oder frühzeitig zu beenden ist kein Scheitern, sondern gelebte Selbstfürsorge.`,
    safetyAndBoundaries:
      'Wenn Stille- oder Körperübungen wiederholt starke Angst, Panik oder Gefühle von Unwirklichkeit (Dissoziation) auslösen, verzichte auf geschlossene Innenschau und ziehe bei Bedarf therapeutische oder ärztliche Begleitung hinzu.',
    sourceChapterId: 'kapitel-14',
    linkedLessonIds: [
      'lesson-meditation-1',
      'lesson-meditation-2',
      'lesson-meditation-3',
    ],
    isResetPriority: true,
    category: 'nervous-system',
  },
  {
    id: 'topic-dopamin-reset',
    slug: 'reizreduktion-dopamin-reset',
    title: 'Reizreduktion (Dopamin-Reset)',
    shortDefinition:
      '„Dopamin-Reset“ ist eine alltagspraktische Metapher für bewusste Reizreduktion: Wir pausieren schnelle digitale Dauerreize, damit Aufmerksamkeit, Ruhe und natürliche Resonanz wieder spürbar werden.',
    everydayContext:
      'Endloses Scrollen, Kurzvideos und ständiger Tab-Wechsel halten unsere Aufmerksamkeit in einer Dauerschleife. Schon wenige Stunden oder Tage mit weniger künstlichem Input lassen einfache Dinge wieder lebendig wirken.',
    wikiContentMarkdown: `## Reizreduktion im Alltag: Was „Dopamin-Reset“ wirklich meint

**Kurzantwort:** Im biologischen Sinn lässt sich der Botenstoff Dopamin im Gehirn nicht „ausschalten“ oder „resetten“. Wir nutzen den Begriff im 10-Tage-Reset ausdrücklich als **Alltagsmetapher für bewusste Reizreduktion**: weniger hochfrequente Ablenkung, mehr freier Raum für echte Wahrnehmung.

### Warum Dauerberieselung erschöpft
Schnelle digitale Reize – Reels, Shorts, Push-Nachrichten, Serien-Marathons – liefern im Sekundentakt neue Überraschungsmomente. Unser Aufmerksamkeitssystem gewöhnt sich an diese hohe Reizdichte. Die Folge im Alltag: Ein ruhiger Abend, ein Buchkapitel oder ein unverplantes Gespräch wirken plötzlich fad oder lösen sofortige Griff-Impulse zum Smartphone aus.

### Was durch bewusste Reduktion geschieht
Wenn wir diese schnellen Ausweichreize für eine vereinbarte Zeit pausieren (Kapitel 1 & Kapitel 14):
- **Sichtbarwerden der Gewohnheit:** Du merkst, wie oft die Hand automatisch zum Bildschirm greift, sobald ein Moment Langeweile oder Unsicherheit entsteht.
- **Beruhigung der Reizschwelle:** Nach einigen Tagen kehrt die Fähigkeit zurück, bei einer einzelnen Sache zu bleiben, ohne ständig neuen Input zu brauchen.
- **Raum für Selbstkontakt:** Statt innere Spannung sofort wegzuklicken, entsteht eine kurze Pause zwischen Impuls und Handlung.`,
    safetyAndBoundaries:
      'Der Begriff „Dopamin-Reset“ beschreibt eine pädagogische Lebensstil-Übung zur Medien- und Reizachtsamkeit, kein medizinisches oder neurochemisches Heilverfahren.',
    sourceChapterId: 'kapitel-1',
    linkedLessonIds: ['lesson-reiz-1', 'lesson-reiz-2'],
    isResetPriority: true,
    category: 'reset',
  },
  {
    id: 'topic-clean-shield',
    slug: 'clean-shield-klare-grenze',
    title: 'Clean Shield (Klare Grenze)',
    shortDefinition:
      'Der Clean Shield ist die gemeinsame Stimulationsgrenze im 10-Tage-Reset: ein bewusster Verzicht auf Pornografie, privates Social-Media-Scrolling, Kurzvideos, Unterhaltungs-Streaming und Videospiele.',
    everydayContext:
      'Statt hundert Mal am Tag mit der eigenen Willenskraft zu verhandeln („Nur fünf Minuten TikTok“), nimmt dir eine klare, vorab getroffene Vereinbarung für zehn aktive Tage die Entscheidungsmüdigkeit ab.',
    wikiContentMarkdown: `## Clean Shield: Schutzraum statt Selbstbestrafung

**Kurzantwort:** Der *Clean Shield* ist keine moralische Keule, sondern ein klar definierter Schutzraum auf Zeit. Für die 10 aktiven Tage des Resets legst du die häufigsten digitalen Betäubungsmittel bewusst beiseite, um zu erleben, was darunter zum Vorschein kommt.

### Was zum gemeinsamen Rahmen gehört
- **Kein Pornografiekonsum**
- **Kein privates Social-Media-Scrolling & keine Kurzvideos** (Reels, Shorts, TikTok)
- **Kein Unterhaltungs-Streaming & keine Videospiele**
- *Ausgenommen:* Berufliche Notwendigkeiten, das Kurs- und Lernwelt-Material sowie bewusst gehörte Musik.

### Warum eine klare Grenze entlastet
Im Alltag kostet nicht der Verzicht die meiste Kraft, sondern das ständige innere Verhandeln. Eine klare Vereinbarung (*„Heute ist der Bildschirm abends kein Fluchtort“*) schützt deine Aufmerksamkeit. Und falls du doch einmal aus Gewohnheit scrollst? Dann greift das Spiegel-Prinzip: ohne Scham bemerken, das Gerät weglegen und ruhig zum eigenen Kurs zurückkehren.`,
    sourceChapterId: 'kapitel-1',
    linkedLessonIds: ['lesson-reiz-2'],
    isResetPriority: true,
    category: 'reset',
  },
  {
    id: 'topic-morning-pages',
    slug: 'morning-pages-gedanken-klaeren',
    title: 'Morning Pages (Gedanken klären)',
    shortDefinition:
      'Freies, unzensiertes Aufschreiben deiner Gedanken direkt am Morgen – ohne literarischen Anspruch und ohne 3-Seiten-Perfektionismus. Auch eine halbe Seite oder fünf ehrliche Sätze zählen voll.',
    everydayContext:
      'Morgens ist der Kopf oft schon voller ungeordneter To-dos, Sorgen oder Restgedanken. Wenn du sie ungefiltert aufs Papier bringst, müssen sie nicht den ganzen Tag im Hintergrund kreisen.',
    wikiContentMarkdown: `## Morning Pages ohne Perfektionsdruck

**Kurzantwort:** *Morning Pages* (Morgenseiten) bedeuten, morgens mit Stift auf Papier alles aufzuschreiben, was gerade durch den Kopf geht – ungefiltert, privat und ohne es hinterher schön klingen zu lassen.

### Drei Seiten oder sanfte Kurzform?
In der klassischen Form nach Julia Cameron werden drei handgeschriebene Seiten empfohlen. Im Rooted-Kompass und im 10-Tage-Reset gilt jedoch ausdrücklich: **Ehrlichkeit schlägt Umfang.** Wenn drei Seiten heute Druck erzeugen, schreibe eine kurze Seite oder fünf ehrliche Sätze.

### Warum das Aufschreiben entlastet
In Kapitel 13 wird die Forschung zum expressiven Schreiben (Pennebaker) beschrieben: Wenn diffuse innere Spannung Worte bekommt, verliert sie oft einen Teil ihrer Übermacht. Das Blatt Papier nimmt auf, was sonst unbemerkt deine Stimmung steuert. Niemand außer dir liest diese Zeilen.`,
    sourceChapterId: 'kapitel-2',
    linkedLessonIds: ['lesson-kompass-1'],
    isResetPriority: true,
    category: 'habits',
  },
  {
    id: 'topic-zwei-minuten-regel',
    slug: 'kurze-uebung-ganze-handlung',
    title: 'Kurze Übung, ganze Handlung',
    shortDefinition:
      'Eine kurze Übung ist die Handlung selbst. Sie ist keine kleinere Ersatzstufe, die einen Tag als erledigt markiert.',
    everydayContext:
      'Alles-oder-nichts-Denken („Wenn ich keine 20 Minuten habe, lasse ich es ganz“) bricht Routinen ab. Die Übung, die du dir vornimmst, machst du ganz – auch wenn sie nur zwei Minuten dauert.',
    wikiContentMarkdown: `## Die Übung zählt ganz

**Kurzantwort:** Eine kurze Praxis, etwa zwei Minuten atmen oder eine Seite schreiben, ist die ganze Handlung. Es gibt in der App keine zweite, kleinere Form, die denselben Tag als erledigt zählt.

### Warum die kurze Form die Übung ist
Innere Stabilität wächst durch Wiederholung. Wenn die Übung zwei Minuten Fußsohlen spüren ist, dann ist das die Übung. Sie ersetzt nichts und wird nicht als Abkürzung abgehakt.

### Beispiele
- Zwei Minuten den Boden unter den Füßen spüren.
- Eine Seite frei schreiben.
- Vor dem Einschlafen eine Sache benennen, für die du dankbar bist.`,
    sourceChapterId: 'kapitel-4',
    linkedLessonIds: [
      'lesson-meditation-1',
      'lesson-meditation-4',
      'lesson-kompass-2',
    ],
    isResetPriority: true,
    category: 'habits',
  },
  {
    id: 'topic-spiegel-prinzip',
    slug: 'das-spiegel-prinzip',
    title: 'Das Spiegel-Prinzip',
    shortDefinition:
      'Ein Spiegel zeigt nüchtern, was gerade da ist, ohne zu schimpfen oder zu beschönigen. Das Spiegel-Prinzip ersetzt Selbstverurteilung durch klare, freundliche Bestandsaufnahme.',
    everydayContext:
      'Wenn wir merken, dass wir wieder in alte Muster gerutscht sind, reagieren wir oft mit Härte gegen uns selbst. Der Blick in den Spiegel fragt stattdessen ruhig: „Was ist gerade Tatsache – und was ist mein nächster kleiner Schritt?“',
    wikiContentMarkdown: `## Das Spiegel-Prinzip: Sehen, was ist, ohne Selbstanklage

**Kurzantwort:** Ehrlichkeit mit sich selbst scheitert oft daran, dass wir Beobachtung mit Verurteilung verwechseln. Das Spiegel-Prinzip trennt beides: Du siehst genau hin, wo du gerade stehst, und lässt die moralische Abwertung weg.

### Beobachtung statt Urteil
Wenn du im Prolog oder an Tag 1 des Resets Bilanz ziehst, tauchen vielleicht unangenehme Wahrheiten auf: wie oft du dich ablenkst, wo du Ja sagst, obwohl du Nein meinst, oder wie erschöpft du wirklich bist.
- **Die innere Richterin / der innere Richter sagt:** *„Schon wieder hast du es nicht im Griff.“*
- **Der Spiegel zeigt:** *„Ich bin heute müde und habe eine Stunde am Handy verbracht. Jetzt lege ich es weg.“*

Erst wenn wir aufhören, uns für unsere Ausgangslage zu schämen, wird Energie frei, um tatsächlich etwas zu verändern.`,
    sourceChapterId: 'prolog',
    linkedLessonIds: ['lesson-reiz-1', 'lesson-kompass-1'],
    isResetPriority: true,
    category: 'identity',
  },
  {
    id: 'topic-schattenmuster',
    slug: 'schattenmuster-ausweich-autopilot',
    title: 'Schattenmuster (Ausweich-Autopilot)',
    shortDefinition:
      'Schattenmuster sind gelernte Schutz- und Ausweichstrategien (wie Überanpassung, Verkopfen, Rückzug oder Dauerbeschäftigung), die früher sinnvoll waren, uns heute aber oft vom eigenen Erleben trennen.',
    everydayContext:
      'Wenn jemand uns kritisiert oder ein freier Nachmittag leer vor uns liegt, springt oft automatisch ein bekanntes Programm an: noch mehr arbeiten, rechtfertigen oder betäuben. Wer das Muster erkennt, gewinnt Wahlfreiheit zurück.',
    wikiContentMarkdown: `## Schattenmuster & Ausweich-Autopilot verstehen

**Kurzantwort:** Niemand weicht unangenehmen Gefühlen aus Bosheit oder Schwäche aus. Unsere Ausweichmuster – im Buch als Schutzstrategien und Schattenmuster beschrieben (Kapitel 2, 3 & 4) – waren ursprünglich kluge Anpassungen, um Sicherheit oder Zugehörigkeit zu sichern.

### Die neue Frage im Moment des Triggers
Statt dich für ein vorschnelles „Ja“, für plötzlich aufkommenden Ärger oder für den Griff zur Ablenkung zu verurteilen, stellt die Lernwelt eine forschende Frage aus Kapitel 1:
> **„Wovor versucht mich dieses Verhalten gerade zu schützen?“**

Vielleicht schützt das schnelle Ja vor der Angst vor Ablehnung. Vielleicht schützt das endlose Analysieren (der *trübe See* aus Kapitel 4) davor, Traurigkeit oder Ohnmacht im Körper zu spüren. Sobald du den Schutzversuch würdigst, musst du ihm nicht mehr blind folgen.`,
    safetyAndBoundaries:
      'Die Betrachtung von Mustern in der App dient der alltäglichen Selbstreflexion im Hier und Jetzt. Tiefe biografische Traumata gehören in eine qualifizierte therapeutische Begleitung, niemals in erzwungene Solo-Übungen.',
    sourceChapterId: 'kapitel-3',
    linkedLessonIds: ['lesson-kompass-1', 'lesson-kompass-2'],
    isResetPriority: true,
    category: 'identity',
  },
  {
    id: 'topic-rueckkehr-kompetenz',
    slug: 'sanfte-rueckkehr-never-miss-twice',
    title: 'Sanfte Rückkehr (Never Miss Twice)',
    shortDefinition:
      'Nicht die lückenlose Serie (Streak) entscheidet über Entwicklung, sondern wie freundlich und unkompliziert du nach einer Pause oder einem stillen Tag wieder einsteigst.',
    everydayContext:
      'Ein Tag ohne Übung ist menschlich. Erst die Scham darüber macht aus einem ausgelassenen Tag eine aufgegebene Woche. Rückkehr-Kompetenz heißt: heute einfach wieder mit der kleinsten Form beginnen.',
    wikiContentMarkdown: `## Sanfte Rückkehr statt Streak-Perfektionismus

**Kurzantwort:** In vielen Apps wird ein verpasster Tag mit dem Verlust einer Zahlenkette („Streak verloren“) bestraft. Rooted arbeitet bewusst anders: Jeder stille Tag ist eine normale Pause im Rhythmus des Lebens.

### Warum die Rückkehr der eigentliche Muskel ist
Ob in der Meditation (wenn die Gedanken abschweifen) oder im Alltag (wenn ein stressiger Dienstag alle Vorhaben umwirft): Die entscheidende Fähigkeit ist immer dieselbe – **ohne Drama zurückzukehren**.

### Drei Schritte für den Wiedereinstieg nach einer Pause
1. **Kein Nachholen:** Versuche niemals, verpasste Einheiten doppelt nachzuarbeiten.
2. **Scham weglassen:** Ein ausgelassener Tag sagt nichts über deinen Wert oder deine Verlässlichkeit aus.
3. **Wieder einsteigen:** Starte heute mit der Übung selbst. Damit bist du wieder mitten im Prozess.`,
    sourceChapterId: 'kapitel-5',
    linkedLessonIds: ['lesson-meditation-3', 'lesson-kompass-2'],
    isResetPriority: true,
    category: 'habits',
  },
  {
    id: 'topic-self-leadership',
    slug: 'self-leadership-drei-ebenen',
    title: 'Self-Leadership',
    shortDefinition:
      'Self-Leadership heißt, den nächsten Schritt aus der eigenen Klarheit zu wählen: Physiologie als Zustand, Psychologie als Muster, Philosophie als Richtung.',
    everydayContext:
      'Im Kompass sind das die Wurzeln, der Stamm und die Krone. Der 10-Tage-Reset legt dafür eine Basis, danach bleibt die Übung im Alltag.',
    wikiContentMarkdown: `## Self-Leadership und die drei Ebenen

**Kurzantwort:** Self-Leadership heißt hier, aus dem eigenen Inneren zu handeln und bei dem zu bleiben, was dir entspricht.

### Die drei Ebenen
1. **Physiologie** ist der Zustand: Körper, Schlaf, Atem, die Wurzeln.
2. **Psychologie** sind die Muster: Gewohnheiten und Reaktionen, der Stamm.
3. **Philosophie** ist die Richtung: Werte und Wirken, die Krone.

Der Reset übt diese drei Ebenen zehn Tage lang. Danach bleibt dieselbe Übung im Alltag, in deinem Tempo. Ein stiller Tag ist eine Pause.`,
    safetyAndBoundaries:
      'Diese Einordnung ist eine Alltagsorientierung, keine Diagnose und kein Heilversprechen.',
    sourceChapterId: 'kapitel-23',
    linkedLessonIds: [
      'lesson-self-leadership-1',
      'lesson-self-leadership-2',
      'lesson-self-leadership-3',
      'lesson-self-leadership-4',
    ],
    isResetPriority: false,
    category: 'identity',
  },
];

/**
 * Kapitel-Welten (`CHAPTER_WORLDS` — Issues #23, #25, #29)
 * 1. Pilot-Kapitel-Welt: "Meditation & Atmung" (`world-meditation` -> `kapitel-14`, 4 Lektionen + 7-Tage-Experiment)
 * 2. Kapitel-Welt 1: "Das Rauschen & die Stille" (`world-reiz-stille` -> `kapitel-1`, mit Hörbuch-Audio-Impuls)
 * 3. Kapitel-Welt 2: "Der innere Kompass" (`world-werte-kompass` -> `kapitel-2`, mit Hörbuch-Audio-Impuls)
 * 4. Self-Leadership und die drei Ebenen (`world-self-leadership` -> `kapitel-23`)
 */
export const CHAPTER_WORLDS: ChapterWorld[] = [
  {
    id: 'world-meditation',
    sourceChapterId: 'kapitel-14',
    chapterNumber: 14,
    title: 'Meditation & Atmung',
    subtitle: 'Vom Leistungsdruck zum ruhigen Selbstkontakt im Körper',
    description:
      'Unser empfohlener Einstieg: In vier kompakten Einheiten (je 4–5 Min.) lernst du Stille und Atem ohne Esoterik und ohne das falsche Ziel „Gedankenleere“ kennen – inklusive sicherer Außen-Anker und 7-Tage-Experiment.',
    isRecommendedEntry: true,
    isPublished: true,
    linkedSkillId: 'skill-breath',
    topicIds: [
      'topic-meditation',
      'topic-atmung-nervensystem',
      'topic-unruhe-anker',
      'topic-zwei-minuten-regel',
      'topic-rueckkehr-kompetenz',
    ],
    lessons: [
      {
        id: 'lesson-meditation-1',
        worldId: 'world-meditation',
        sourceChapterId: 'kapitel-14',
        order: 1,
        title: '1. Ankommen statt Leere',
        subtitle: 'Warum du deine Gedanken nicht ausschalten musst, um bei dir zu landen.',
        durationMinutes: 4,
        everydayEntry:
          'Du klappst den Laptop zu oder legst das Handy weg – doch während dein Körper schon auf dem Stuhl sitzt, arbeitet dein Kopf noch im nächsten Gespräch weiter.',
        coreTeaching: `Viele Menschen glauben, Meditation funktioniere erst dann, wenn im Kopf absolute Stille herrscht. Kaum setzen sie sich hin und bemerken drei Gedanken über den Einkauf oder das letzte Meeting, fällen sie das Urteil: „Ich bin zu unruhig dafür.“

In Kapitel 14 betrachten wir Meditation aus einer anderen Perspektive: Sie ist keine Technik zur Selbstoptimierung und kein Wettbewerb im Nicht-Denken. Sobald Ruhe zum nächsten Pflichtprogramm wird, wiederholen wir im Sitzen genau den Leistungsdruck, der uns im Alltag erschöpft.

Meditation beginnt viel bodenständiger – als einfacher Selbstkontakt. Dein Körper ist die ganze Zeit hier im Raum; nur deine Aufmerksamkeit war noch unterwegs. Ankommen heißt nicht, dass Gedanken verschwinden müssen. Es heißt, dass du neben den Gedanken wieder spürst, wie schwer dein Körper auf der Sitzfläche ruht, wie deine Fußsohlen den Boden berühren und welche Geräusche im Raum gerade da sind. Du musst dafür nicht einmal die Augen schließen: Ein ruhiger Blick und das Spüren der Schwerkraft reichen völlig aus, um dir selbst wieder zu begegnen.`,
        pullQuote:
          'Meditation ist für mich der Raum, in dem du dir selbst begegnest, ohne etwas aus dir machen zu müssen.',
        resonanceQuestion:
          'Wo im Körper merkst du in diesem Moment am deutlichsten, dass du gerade getragen wirst (z. B. Fußsohlen, Sitzfläche oder Rückenlehne)?',
        practice: {
          id: 'practice-meditation-1',
          title: '2 Minuten Schwerkraft & Raumkontakt',
          durationMinutes: 2,
          instructions:
            'Setze oder stelle dich bequem hin. Lass die Augen gerne offen mit weichem Blick oder schließe sie, wenn es sich sicher anfühlt. Spüre für eine Minute nur das Gewicht deiner Füße auf dem Boden und deines Körpers auf der Unterlage. Lausche in der zweiten Minute auf die Geräusche im Raum, ohne sie zu bewerten.',
          safetyNotice:
            'Du darfst die Augen jederzeit offen lassen und deine Haltung verändern. Wenn der Blick nach innen unruhig macht, bleibe mit der Aufmerksamkeit bei deinen Fußsohlen und drei sichtbaren Dingen im Raum.',
          whenThenPrompt:
            'Nach dem [Anker] nehme ich mir 2 Minuten für Schwerkraft & Raumkontakt.',
          defaultAnchorMoment: 'Hinsetzen an meinen Arbeitsplatz',
          defaultActionText:
            '2 Minuten Fußsohlen auf dem Boden spüren und im Raum ankommen',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-breath',
        },
        linkedTopicIds: [
          'topic-meditation',
          'topic-unruhe-anker',
          'topic-zwei-minuten-regel',
        ],
        safetyChecklist: [
          'Augen dürfen offen oder geschlossen sein',
          'Außen-Anker (Fußsohlen & Raumgeräusche) gleichwertig zum Atem',
          'Kein Anspruch auf Gedankenleere',
        ],
      },
      {
        id: 'lesson-meditation-2',
        worldId: 'world-meditation',
        sourceChapterId: 'kapitel-14',
        order: 2,
        title: '2. Das Ausatmen als Bremspedal',
        subtitle: 'Wie ein ruhiges, verlängertes Ausatmen deinem Nervensystem Sicherheit signalisiert.',
        durationMinutes: 5,
        everydayEntry:
          'Während du konzentriert Nachrichten liest oder unter Zeitdruck stehst, wird dein Atem fast unmerklich flach – manchmal hältst du vor dem Bildschirm sogar sekundenlang die Luft an.',
        coreTeaching: `Noch bevor wir über eine stressige Situation nachdenken, hat unser Atem bereits geantwortet: Er wird schneller, flacher oder stockt im oberen Brustkorb. Gleichzeitig ist die Atmung eine der wenigen Funktionen unseres Körpers, die sowohl völlig automatisch ablaufen als auch bewusst eingeladen werden können.

Genau darin liegt ihre praktische Kraft für den Alltag. Während das Einatmen unsere Herzfrequenz leicht anhebt, wirkt ein ruhiges, sanft verlängertes Ausatmen wie ein natürliches Bremspedal für den aktivierten Organismus. Über den Vagusnerv erhält der Körper ein schlichtes physisches Signal: „Gerade droht keine unmittelbare Gefahr. Ich darf Tempo herausnehmen.“

Studien – etwa aus Stanford zum sogenannten *Physiologischen Seufzer* (zweimal kurz durch die Nase einatmen, lang und weich durch den Mund ausatmen) sowie Metaanalysen zur verlangsamten Atmung – zeigen ermutigende Hinweise darauf, dass schon wenige Minuten pro Tag das Stressempfinden im Alltag entlasten können. Das ist kein medizinisches Heilversprechen und kein Wundermittel, sondern biologische Alltagshygiene: Statt den Kopf zum Ruhigsein zu zwingen, gibst du dem Körper über das Ausatmen einen erlebbaren Grund zur Ruhe.`,
        pullQuote:
          'Atmung und Stille sind die unmittelbarsten Schalthebel unseres autonomen Nervensystems. Eine ruhige Ausatmung signalisiert dem Gehirn: „Die Gefahr ist vorbei.“',
        resonanceQuestion:
          'Wie verändert sich das Gefühl in deinen Schultern und im Kiefer, wenn du das Ausatmen ein klein wenig länger und weicher werden lässt als das Einatmen?',
        practice: {
          id: 'practice-meditation-2',
          title: '3 Minuten sanftes Ausatmen & Physiologischer Seufzer',
          durationMinutes: 3,
          instructions:
            'Beginne mit zwei ruhigen Physiologischen Seufzern: Atme entspannt durch die Nase ein, setze am Ende noch einen kleinen zweiten Schnupper-Atemzug obenauf und lass die Luft dann lang, weich und hörbar durch den Mund ausströmen. Atme danach in deinem eigenen Tempo weiter – etwa 3–4 Sekunden sanft ein und 5–6 Sekunden ohne Pressen aus.',
          safetyNotice:
            'Erzwinge niemals das Luftanhalten oder extremes Tiefatmen. Falls dir leicht schwindlig wird oder Enge entsteht, kehre sofort zu deinem ganz normalen Alltagsatem zurück und orientiere dich mit offenen Augen im Raum.',
          whenThenPrompt:
            'Nach dem [Anker] mache ich 2 ruhige Seufzer-Atemzüge mit langem Ausatmen.',
          defaultAnchorMoment: 'Zuklappen des Laptops oder Beenden eines Calls',
          defaultActionText:
            '3 Minuten sanft verlängertes Ausatmen zur Entlastung des Nervensystems',
          routineCategory: 'body',
          linkedSkillId: 'skill-breath',
        },
        linkedTopicIds: ['topic-atmung-nervensystem', 'topic-unruhe-anker'],
        safetyChecklist: [
          'Kein Pressen, kein erzwungenes Luftanhalten, keine Hyperventilation',
          'Wissenschaftliche Befunde als ermutigende Hinweise eingeordnet (kein Heilversprechen)',
          'Sofortige Rückkehr zum natürlichen Atem bei Schwindel oder Unwohlsein',
        ],
      },
      {
        id: 'lesson-meditation-3',
        worldId: 'world-meditation',
        sourceChapterId: 'kapitel-14',
        order: 3,
        title: '3. Abschweifen ist kein Fehler',
        subtitle: 'Warum der Moment des Bemerkens die eigentliche Übung für deinen Alltag ist.',
        durationMinutes: 5,
        everydayEntry:
          'Du nimmst dir drei Minuten Ruhe vor, doch nach zwanzig Sekunden planst du schon das Abendessen – und sofort meldet sich die innere Stimme: „Schon wieder nicht geschafft.“',
        coreTeaching: `Stell dir vor, du möchtest im Fitnessstudio einen Muskel trainieren, ärgerst dich aber jedes Mal, wenn sich die Hantel schwer anfühlt. Genau das tun viele von uns in der Stille: Wir halten das Abschweifen der Gedanken für eine Störung der Übung – dabei ist das Bemerken des Abschweifens die Wiederholung, die uns stärkt.

Jedes Mal, wenn du erkennst: „Ich bin gerade in einer Geschichte über morgen gelandet“, bist du in diesem Augenblick bereits wieder präsent. In Kapitel 3 und 14 nennen wir diesen Wechsel den Übergang von der Identifikation in die Wahrnehmung: Du bist nicht mehr mitten im Gedankenstrom gefangen, sondern bemerkst ihn.

Entscheidend ist der Tonfall, mit dem du zurückkehrst. Wenn du dich innerlich maßregelst, trainierst du Härte. Wenn du das Abschweifen nüchtern und freundlich registrierst und deine Aufmerksamkeit wieder zum Atem oder zu deinen Fußsohlen einlädst, trainierst du genau die Rückkehr-Kompetenz, die dir später auch in schwierigen Gesprächen oder nach stressigen Tagen im Alltag hilft.`,
        pullQuote:
          'Hier können wir lernen, dass Wahrnehmen möglich ist, ohne zu reagieren, und dass Gedanken kommen und gehen dürfen, ohne dass wir ihnen folgen müssen.',
        resonanceQuestion:
          'Mit welchem inneren Tonfall begegnest du dir normalerweise, wenn du merkst, dass du abgeschweift bist oder dir etwas vorgenommen hattest?',
        practice: {
          id: 'practice-meditation-3',
          title: '3 Minuten Anker wählen & freundlich zurückkehren',
          durationMinutes: 3,
          instructions:
            'Wähle für die nächsten 3 Minuten bewusst deinen heutigen Anker: entweder das Ein- und Ausströmen des Atems an der Nase ODER den spürbaren Kontakt deiner Fußsohlen auf dem Boden (Außen-Anker). Sobald du merkst, dass du in Gedanken bist, label es innerlich mit einem einzigen freundlichen Wort („Denken“ oder „Planen“) und kehre ohne Ärger zu deinem Anker zurück.',
          safetyNotice:
            'Wenn heute viel innere Unruhe da ist, wähle bewusst die Fußsohlen oder deine Hände auf den Oberschenkeln als Anker und lass die Augen einen Spalt offen.',
          whenThenPrompt:
            'Nach dem [Anker] übe ich für 3 Minuten das freundliche Zurückkehren zu meinem Anker.',
          defaultAnchorMoment: 'Aufstehen am Morgen oder ersten Glas Wasser',
          defaultActionText:
            '3 Minuten Anker-Praxis (Atem oder Fußsohlen) ohne Selbstkritik beim Abschweifen',
          routineCategory: 'mind',
          linkedSkillId: 'skill-breath',
        },
        linkedTopicIds: [
          'topic-meditation',
          'topic-unruhe-anker',
          'topic-rueckkehr-kompetenz',
        ],
        safetyChecklist: [
          'Freie Wahl zwischen Innen-Anker (Atem) und Außen-Anker (Fußsohlen)',
          'Entschämung des Abschweifens als Kerndidaktik',
          'Haltung und Augenstellung jederzeit anpassbar',
        ],
      },
      {
        id: 'lesson-meditation-4',
        worldId: 'world-meditation',
        sourceChapterId: 'kapitel-14',
        order: 4,
        title: '4. Der 60-Sekunden-Reset im Alltag',
        subtitle: 'Wie du Ruhe vom Sitzkissen in echte Übergangsmomente und dein 7-Tage-Experiment trägst.',
        durationMinutes: 5,
        everydayEntry:
          'Zwischen zwei Terminen, im Auto vor der Haustür oder kurz vor einem wichtigen Gespräch bleibt oft nur eine einzige Minute – genau dort entscheidet sich, ob du im Autopiloten weiterläufst.',
        coreTeaching: `Fünfzehn Minuten Stille am Morgen sind wertvoll, doch das eigentliche Leben findet dazwischen statt: im vollen Postfach, an der Supermarktkasse oder am Küchentisch, wenn ein Gespräch plötzlich eng wird. Wenn Selbstkontakt nur auf dem Meditationskissen funktioniert, bleibt er vom Alltag getrennt.

Darum schlagen wir in dieser vierten Lektion die Brücke zur informellen Praxis und zur sanften **Box-Atmung** aus Kapitel 14. Du brauchst keine besondere Kulisse, um dein Nervensystem kurz zu erden. Eine einzige bewusste Minute an einer Türschwelle oder vor dem Start einer neuen Aufgabe verändert den inneren Ort, von dem aus du handelst.

Damit daraus kein neuer Perfektionszwang entsteht, testen wir diese Brücke als **7-Tage-Atmungs-Experiment**: Nimm dir nicht vor, ab sofort jeden Tag perfekt zu sein. Wähle stattdessen **3 frei wählbare Tage in den nächsten 7 Tagen**, an denen du an einem festen Alltags-Übergang für 60 bis 120 Sekunden innehältst. Kontinuität wächst durch machbare Erfahrungen, nicht durch starre Strenge.`,
        pullQuote:
          'Regulation ist für mich keine einmalige Entscheidung, sondern eine Beziehung, die gepflegt werden will. Jeden Tag ein wenig, nicht perfekt, aber ehrlich.',
        resonanceQuestion:
          'Welcher konkrete Übergangsmoment in deinem Alltag (z. B. nach dem ersten Kaffee, vor dem ersten Meeting oder beim Heimkommen) eignet sich diese Woche am besten für 60 Sekunden Innehalten?',
        practice: {
          id: 'practice-meditation-4',
          title: '2 Minuten sanfte Box-Atmung & 7-Tage-Experiment',
          durationMinutes: 2,
          instructions:
            'Erprobe die sanfte Box-Atmung (oder wähle das ruhige Ausatmen ohne Haltephasen, falls dir das angenehmer ist): Atme 4 Sekunden ruhig durch die Nase ein, lasse den Atem 4 Sekunden sanft ruhen (ohne die Kehle zuzudrücken), atme 4 Sekunden weich aus und ruhe erneut 4 Sekunden. Wähle danach unten deinen Wenn-Dann-Anker für dein 7-Tage-Experiment (Ziel: an 3 frei wählbaren Tagen dieser Woche anwenden).',
          safetyNotice:
            'Wenn sich die 4-Sekunden-Ruhephasen eng oder ungewohnt anfühlen, lasse die Haltephasen einfach weg und atme stattdessen fließend 4 Sekunden ein und 4–6 Sekunden aus.',
          whenThenPrompt:
            'Nach dem [Anker] nehme ich mir 60–120 Sekunden für meinen Atem-Reset.',
          defaultAnchorMoment: 'ersten Kaffee am Morgen (vor dem Öffnen der Nachrichten)',
          defaultActionText:
            '60 Sekunden sanfte Box-Atmung oder 3 ruhige Atemzüge mit Fußkontakt',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-breath',
          experimentDaysTarget: 3,
        },
        linkedTopicIds: [
          'topic-atmung-nervensystem',
          'topic-zwei-minuten-regel',
          'topic-meditation',
        ],
        safetyChecklist: [
          'Haltephasen der Box-Atmung explizit optional und ohne Pressdruck',
          '7-Tage-Experiment mit 3 frei wählbaren Tagen statt 100-%-Streak-Zwang',
          'Direkte Brücke zu Kapitel 14 und dem persönlichen Kompass',
        ],
      },
    ],
  },
  {
    id: 'world-reiz-stille',
    sourceChapterId: 'kapitel-1',
    chapterNumber: 1,
    title: 'Das Rauschen & die Stille',
    subtitle: 'Warum wir uns ständig ablenken – und wie echter Selbstkontakt im Alltag beginnt.',
    description:
      'Begleitwelt zu Kapitel 1 (inkl. Hörbuch-Anbindung): Erkenne, wann Beschäftigung, Smartphone und Leistungsdruck als Schutzschild dienen, und schaffe erste Inseln von unverstellter Präsenz.',
    isRecommendedEntry: false,
    isPublished: true,
    linkedSkillId: 'skill-grounding',
    topicIds: [
      'topic-dopamin-reset',
      'topic-clean-shield',
      'topic-spiegel-prinzip',
      'topic-meditation',
    ],
    lessons: [
      {
        id: 'lesson-reiz-1',
        worldId: 'world-reiz-stille',
        sourceChapterId: 'kapitel-1',
        order: 1,
        title: '1. Der Körper ist da – wo bist du?',
        subtitle: 'Wie wir den Unterschied zwischen Dauerbeschäftigung und echter Anwesenheit bemerken.',
        durationMinutes: 5,
        everydayEntry:
          'Du liegst abends auf dem Sofa oder isst zu Mittag, während du aufs Smartphone schaust – und merkst erst am leeren Teller, dass du kaum etwas geschmeckt hast.',
        coreTeaching: `Viele von uns gehen durch den Tag, ohne sich selbst wirklich zu begegnen. Wir planen, bewerten, erledigen und optimieren – doch während unser Körper längst auf dem Stuhl oder im Wohnzimmer sitzt, ist unser Kopf noch im letzten Gespräch oder schon in den Aufgaben von morgen.

In Kapitel 1 wird diese Kluft sichtbar: Wenn uns jemand fragt „Wie geht es dir?“, antworten wir fast automatisch mit dem, was wir tun („Gut, viel los“), statt mit dem, was wir spüren. Solange äußere Reize ununterbrochen weiterlaufen, fällt kaum auf, wie wenig innerer Raum übrig bleibt.

Selbstbeziehung beginnt nicht mit einem großen Lebensumbau, sondern mit dem ehrlichen Spiegel-Blick im Alltag: für einen Moment stehen zu bleiben, den Bildschirm dunkel zu lassen und wahrzunehmen, wie es sich gerade anfühlt, im eigenen Körper zu sein. Nichts daran muss sofort repariert werden. Schon das Bemerken „Ich war gerade ganz woanders – jetzt bin ich wieder hier“ stellt den Kontakt wieder her.`,
        pullQuote:
          'Sich selbst zu halten bedeutet nicht Kontrolle, sondern innere Präsenz: mit dem eigenen Erleben in Kontakt zu bleiben, statt es wegzudrücken oder im Außen abzusichern.',
        audioUrl:
          'https://axkpfryqauxuxxtdzrxa.supabase.co/storage/v1/object/public/Audiobook/kapitel-1.mp3',
        resonanceQuestion:
          'In welcher Alltagssituation merkst du am häufigsten, dass dein Körper zwar anwesend ist, deine Aufmerksamkeit aber durch Bildschirm oder Grübeln ganz woanders steckt?',
        practice: {
          id: 'practice-reiz-1',
          title: '2 Minuten Ein-Ding-ohne-Bildschirm',
          durationMinutes: 2,
          instructions:
            'Lege das Smartphone außer Sichtweite. Trinke ein Glas Wasser, schaue aus dem Fenster oder sitze für 2 Minuten ruhig da, ohne nebenbei etwas zu lesen oder zu hören. Nimm wahr, was im Körper spürbar wird, wenn der Zusatzreiz wegfällt.',
          safetyNotice:
            'Lass die Augen gerne offen und schaue dich ruhig im Raum um. Es geht um wache Anwesenheit im Hier und Jetzt, nicht um starres Stillhalten.',
          whenThenPrompt:
            'Nach dem [Anker] lasse ich das Handy für 2 Minuten weg und tue nur eine Sache gleichzeitig.',
          defaultAnchorMoment: 'Hinsetzen zum Essen oder Kaffee',
          defaultActionText:
            '2 Minuten ohne Bildschirm essen, trinken oder aus dem Fenster schauen',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: [
          'topic-dopamin-reset',
          'topic-spiegel-prinzip',
          'topic-meditation',
        ],
        safetyChecklist: [
          'Einladende Beobachtung nach dem Spiegel-Prinzip ohne Selbstabwertung',
          'Augen offen und natürliche Umgebung als Anker',
        ],
      },
      {
        id: 'lesson-reiz-2',
        worldId: 'world-reiz-stille',
        sourceChapterId: 'kapitel-1',
        order: 2,
        title: '2. Die Pause zwischen Reiz und Griff',
        subtitle: 'Wie du Kompensations-Impulse erkennst und dir mit klaren Grenzen Raum schaffst.',
        durationMinutes: 5,
        everydayEntry:
          'Kaum wird eine Aufgabe zäh oder ein Abend still, wandert die Hand wie von selbst zum Browser-Tab, zum Kühlschrank oder zum nächsten kurzen Video.',
        coreTeaching: `Arbeit, Sport, Serien oder Social Media sind an sich nichts Schlechtes. Entscheidend ist, welche unsichtbare Aufgabe sie in einem bestimmten Moment für uns übernehmen. In Kapitel 1 sehen wir: Wenn innerer Halt fehlt oder unangenehme Spannung auftaucht, greifen wir fast automatisch nach dem schnellsten äußeren Regulator.

Das Problem ist nicht, dass wir uns manchmal entlasten wollen. Das Problem ist, dass dieser Griff meist so schnell und unbewusst geschieht, dass wir gar nicht mehr erfahren, welches Gefühl oder Bedürfnis eigentlich darunter lag – vielleicht einfach Müdigkeit, vielleicht der Wunsch nach echter Ruhe oder eine Grenze, die wir tagsüber übergangen haben.

Hier helfen zwei Dinge zusammen: eine klare äußere Vereinbarung (wie der *Clean Shield* im 10-Tage-Reset), die dir das ständige innere Verhandeln abnimmt, und eine kleine Pause von drei Atemzügen zwischen dem Impuls und der Handlung. In dieser kurzen Lücke entsteht Wahlfreiheit.`,
        pullQuote:
          'Beziehung beginnt dort, wo nichts repariert werden muss. Wo wahrgenommen wird, was ist, ohne es sofort verändern zu wollen.',
        resonanceQuestion:
          'Welcher schnelle Reiz ist im Alltag dein häufigster Fluchtort, wenn du eigentlich müde, überfordert oder innerlich unruhig bist?',
        practice: {
          id: 'practice-reiz-2',
          title: '90 Sekunden Impuls-Pause (3 Atemzüge vor dem Griff)',
          durationMinutes: 2,
          instructions:
            'Spüre für 2 Minuten nach, wo in deinem Körper Ungeduld oder der Drang nach Ablenkung sitzt (oft in den Händen, im Brustraum oder als Unruhe in den Augen). Lege beide Hände ruhig auf die Oberschenkel, atme dreimal langsam aus und benenne still, was du gerade wirklich brauchst (z. B. „Pause“, „Wasser“, „Feierabend“).',
          safetyNotice:
            'Beobachte den Impuls mit Neugier statt Strenge. Du darfst jederzeit aufstehen, dich strecken oder ein Glas Wasser trinken.',
          whenThenPrompt:
            'Nach dem [Anker] lege ich das Handy in ein anderes Zimmer oder auf Flugmodus.',
          defaultAnchorMoment: 'Beginn der letzten Stunde vor dem Schlafen',
          defaultActionText:
            'Smartphone außer Reichweite legen und 3 ruhige Atemzüge nehmen',
          routineCategory: 'focus',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: ['topic-clean-shield', 'topic-dopamin-reset'],
        safetyChecklist: [
          'Keine Beschämung bei Kompensationsmustern',
          'Nicht-medizinische Rahmung von Reizreduktion',
        ],
      },
    ],
  },
  {
    id: 'world-werte-kompass',
    sourceChapterId: 'kapitel-2',
    chapterNumber: 2,
    title: 'Der innere Kompass',
    subtitle: 'Warum wir uns oft übergehen – und wie ehrliche Grenzen und kleine Schritte zurückführen.',
    description:
      'Begleitwelt zu Kapitel 2 (inkl. Hörbuch-Anbindung): Verstehe das schnelle „Ja“ aus Anpassung, kläre deine Gedanken auf Papier und halte deine Selbstverpflichtung ohne Perfektionismus.',
    isRecommendedEntry: false,
    isPublished: true,
    linkedSkillId: 'skill-integrity',
    topicIds: [
      'topic-morning-pages',
      'topic-schattenmuster',
      'topic-zwei-minuten-regel',
      'topic-rueckkehr-kompetenz',
    ],
    lessons: [
      {
        id: 'lesson-kompass-1',
        worldId: 'world-werte-kompass',
        sourceChapterId: 'kapitel-2',
        order: 1,
        title: '1. Das vorschnelle Ja verstehen',
        subtitle: 'Wie körperliche Signale dir zeigen, wann du dich selbst übergehst.',
        durationMinutes: 5,
        everydayEntry:
          'Jemand bittet dich um einen Gefallen – und noch bevor du spürst, ob du überhaupt Kraft dafür hast, hörst du dich schon freundlich „Klar, mach ich!“ sagen.',
        coreTeaching: `Der Verlust des Selbstkontakts geschieht selten durch ein einziges dramatisches Ereignis. Meist passiert er schleichend in Dutzenden kleinen Alltagsmomenten: Wir lächeln, obwohl uns etwas trifft; wir übernehmen noch eine Aufgabe, obwohl der Akku leer ist; wir sagen Ja, um niemanden zu enttäuschen.

Wie in Kapitel 1 und 2 beschrieben, hat dein Körper den Widerspruch oft schon im selben Augenblick bemerkt: als kurzes Zusammenziehen im Bauch, als flacher Atem oder als leises Zögern in der Stimme. Doch wer früh gelernt hat, dass Harmonie oder Leistung wichtiger sind als die eigene Wahrnehmung, überhört dieses Signal und spürt erst am Abend den Ärger oder die Erschöpfung.

Anstatt dich für dieses Muster zu verurteilen, hilft eine wohlwollende Frage: „Wovor wollte mich dieses schnelle Ja schützen?“ Und um die eigene Stimme wieder deutlicher zu hören, helfen am Morgen ein paar unzensierte Zeilen auf Papier (*Morning Pages*) – ein Ort, an dem du niemandem gefallen musst.`,
        pullQuote:
          'Der Kontakt zu uns bricht nicht plötzlich ab, sondern schleichend: durch frühe Anpassung, Scham und das unbewusste Dogma, dass Liebe nur durch Leistung verdient werden kann.',
        audioUrl:
          'https://axkpfryqauxuxxtdzrxa.supabase.co/storage/v1/object/public/Audiobook/kapitel-2.mp3',
        resonanceQuestion:
          'An welcher Stelle in den letzten Tagen hast du Ja gesagt oder geschwiegen, obwohl dein Körper eigentlich ein leises Nein signalisiert hat?',
        practice: {
          id: 'practice-kompass-1',
          title: '3 Minuten Klartext-Notiz & Verzögerungssatz',
          durationMinutes: 3,
          instructions:
            'Nimm dir 3 Minuten mit Zettel und Stift (oder in Gedanken). Schreibe ungefiltert 3–5 ehrliche Sätze auf: „Was kostet mich gerade am meisten Kraft? Und wo darf ich diese Woche eine Grenze setzen?“ Lege dir dazu einen einfachen Verzögerungssatz für nächste Anfragen zurecht: „Danke für die Frage – ich schaue in Ruhe in meinen Kalender und gebe dir später Bescheid.“',
          safetyNotice:
            'Deine Notizen gehören nur dir. Du musst kein Gespräch sofort führen, für das du dich heute noch nicht bereit fühlst.',
          whenThenPrompt:
            'Nach dem [Anker] schreibe ich 5 ehrliche Zeilen für mich auf Papier.',
          defaultAnchorMoment: 'Aufwachen am Morgen (vor dem Blick ins Postfach)',
          defaultActionText:
            '3 Minuten freie Gedanken-Notiz (Morning Pages Kurzform) ohne Schönheitsdruck',
          routineCategory: 'mind',
          linkedSkillId: 'skill-integrity',
        },
        linkedTopicIds: [
          'topic-morning-pages',
          'topic-schattenmuster',
          'topic-spiegel-prinzip',
        ],
        safetyChecklist: [
          'Keine Pflicht zur Konfrontation im Außen',
          'Freies Schreiben ohne 3-Seiten-Zwang',
        ],
      },
      {
        id: 'lesson-kompass-2',
        worldId: 'world-werte-kompass',
        sourceChapterId: 'kapitel-2',
        order: 2,
        title: '2. Verlässlichkeit im Kleinen',
        subtitle: 'Wie du Vertrauen in dich selbst über eine gehaltene Selbstverpflichtung und sanfte Rückkehr aufbaust.',
        durationMinutes: 4,
        everydayEntry:
          'Du nimmst dir am Sonntagabend fünf neue Routinen vor – doch als der Mittwoch stressig wird und eine Sache ausfällt, wirfst du enttäuscht den ganzen Plan über Bord.',
        coreTeaching: `Selbstvertrauen entsteht im Wortwitz ganz wörtlich: indem wir erfahren, dass wir unserem eigenen Wort vertrauen können. Wenn wir uns jedoch aus dem inneren Leistungsmodus heraus riesige Pläne auferlegen, programmieren wir den nächsten Abbruch gleich mit.

Echte Verlässlichkeit gegenüber dir selbst ruht auf zwei Säulen: Erstens auf der **Selbstverpflichtung**. Du hältst die Übung, die du dir gegeben hast – eine kurze Pause am Fenster, ein tiefer Atemzug, drei ehrliche Zeilen – und sie zählt als ganze Handlung.

Zweitens ruht sie auf **Rückkehr-Kompetenz**. Selbst wenn ein Tag komplett still bleibt, ist nichts kaputtgegangen. Du musst am nächsten Tag nichts doppelt nachholen und keine Buße tun. Du kehrst einfach ruhig zum nächsten kleinen Schritt zurück. Genau so verwandelt sich Selbstoptimierung in eine tragfähige Beziehung zu dir selbst.`,
        pullQuote:
          'Beziehung zu sich selbst ist kein Gefühl, das man einmal hat, sondern die konkrete Fähigkeit, im Alltag immer wieder zu sich zurückzukehren.',
        resonanceQuestion:
          'Welche Selbstverpflichtung hält auch an deinem vollsten Arbeitstag, weil sie klar und ganz ist?',
        practice: {
          id: 'practice-kompass-2',
          title: 'Zwei Minuten innehalten',
          durationMinutes: 2,
          instructions:
            'Lege eine Hand ruhig auf den Brustkorb oder Bauch und lasse eine Aufgabe, die heute noch nicht fertig ist, innerlich für 2 Minuten ruhen. Die zwei Minuten sind die ganze Übung.',
          safetyNotice:
            'Wenn die Berührung auf dem Brustkorb ungewohnt ist, lasse die Hände einfach locker auf den Oberschenkeln ruhen.',
          whenThenPrompt:
            'Nach dem [Anker] halte ich zwei Minuten inne, ohne Alles-oder-nichts-Druck.',
          defaultAnchorMoment: 'Zähneputzen am Morgen oder Abend',
          defaultActionText:
            '30 Sekunden ruhiges Ausatmen und kurzer ehrlicher Check-in mit mir selbst',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-integrity',
        },
        linkedTopicIds: [
          'topic-zwei-minuten-regel',
          'topic-rueckkehr-kompetenz',
        ],
        safetyChecklist: [
          'Explizite Entlastung von Streak-Zwang und Nachhol-Druck',
        ],
      },
    ],
  },
  {
    id: 'world-self-leadership',
    sourceChapterId: 'kapitel-23',
    chapterNumber: 23,
    title: 'Was ist Self-Leadership?',
    subtitle: 'Drei Ebenen: Physiologie, Psychologie, Philosophie',
    description:
      'Eine kurze Orientierung, jederzeit offen, auch ohne Reset: Zustand, Muster und Richtung.',
    isPublished: true,
    topicIds: ['topic-self-leadership'],
    lessons: [
      {
        id: 'lesson-self-leadership-1',
        worldId: 'world-self-leadership',
        sourceChapterId: 'kapitel-23',
        order: 1,
        title: 'Was Self-Leadership heißt',
        subtitle: 'Aus dem eigenen Inneren handeln.',
        durationMinutes: 2,
        everydayEntry:
          'Du handelst aus deinem eigenen Inneren und bleibst bei dem, was dir entspricht.',
        coreTeaching:
          'Self-Leadership heißt hier, den nächsten Schritt aus deiner eigenen Klarheit zu wählen. Der Kompass erinnert dich daran. Er bewertet dich nicht.',
        resonanceQuestion: 'Welcher Schritt heute kommt aus dir?',
        practice: {
          id: 'practice-self-leadership-1',
          title: 'Ein Atemzug',
          durationMinutes: 1,
          instructions: 'Ein ruhiger Atemzug. Dann ein Satz: Wofür stehe ich heute?',
          safetyNotice: 'Augen dürfen offen bleiben.',
          whenThenPrompt: 'Nach dem Aufwachen ein Atemzug und die Frage, wofür ich heute stehe.',
          defaultAnchorMoment: 'Aufwachen',
          defaultActionText: 'Ein Atemzug und die Frage, wofür ich heute stehe',
          miniVersion: 'Ein Atemzug.',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: ['topic-self-leadership'],
        safetyChecklist: ['Augen dürfen offen bleiben.', 'Bei Unruhe zum Raum zurückkehren.'],
      },
      {
        id: 'lesson-self-leadership-2',
        worldId: 'world-self-leadership',
        sourceChapterId: 'kapitel-23',
        order: 2,
        title: 'Die drei Ebenen',
        subtitle: 'Physiologie, Psychologie, Philosophie.',
        durationMinutes: 2,
        everydayEntry:
          'Physiologie ist der Zustand, die Wurzeln. Psychologie sind die Muster, der Stamm. Philosophie ist die Richtung, die Krone.',
        coreTeaching:
          'Die drei Ebenen tragen einander. Zuerst der Körper und der Zustand, dann die Muster, dann die Richtung. Im Kompass sind das Wurzeln, Stamm und Krone.',
        resonanceQuestion: 'Welche Ebene bittet dich heute um Aufmerksamkeit?',
        practice: {
          id: 'practice-self-leadership-2',
          title: 'Drei Ebenen benennen',
          durationMinutes: 1,
          instructions: 'Benenne in einem Satz deinen Zustand, ein Muster und deine Richtung für heute.',
          safetyNotice: 'Eine Einordnung, keine Diagnose.',
          whenThenPrompt: 'Nach dem ersten Kaffee benenne ich Zustand, Muster und Richtung in einem Satz.',
          defaultAnchorMoment: 'Erster Kaffee',
          defaultActionText: 'Zustand, Muster und Richtung in einem Satz',
          miniVersion: 'Ein Wort für den Zustand.',
          routineCategory: 'mind',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: ['topic-self-leadership'],
        safetyChecklist: ['Keine Diagnose.', 'Augen dürfen offen bleiben.'],
      },
      {
        id: 'lesson-self-leadership-3',
        worldId: 'world-self-leadership',
        sourceChapterId: 'kapitel-23',
        order: 3,
        title: 'Reset und danach',
        subtitle: 'Zehn Tage Basis, dann der Alltag.',
        durationMinutes: 2,
        everydayEntry:
          'Zehn Tage Reset legen die Basis. Danach übst du im Alltag, in deinem Tempo.',
        coreTeaching:
          'Der Reset ist ein Anfang, kein Abschluss des Weges. Danach bleibt dieselbe Übung: Zustand, Muster, Richtung. Ein stiller Tag ist eine Pause.',
        resonanceQuestion: 'Was darf nach den zehn Tagen in deinem Alltag bleiben?',
        practice: {
          id: 'practice-self-leadership-3',
          title: 'Ein Satz für danach',
          durationMinutes: 1,
          instructions: 'Schreibe einen Satz, der nach den zehn Tagen noch tragen darf.',
          safetyNotice: 'Ein Satz reicht. Nichts muss vollständig sein.',
          whenThenPrompt: 'Am Abend schreibe ich einen Satz, der bleiben darf.',
          defaultAnchorMoment: 'Abend',
          defaultActionText: 'Einen Satz schreiben, der bleiben darf',
          miniVersion: 'Ein Wort, das bleiben darf.',
          routineCategory: 'mind',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: ['topic-self-leadership'],
        safetyChecklist: ['Ein stiller Tag ist eine Pause.'],
      },
      {
        id: 'lesson-self-leadership-4',
        worldId: 'world-self-leadership',
        sourceChapterId: 'kapitel-23',
        order: 4,
        title: 'Eine Übung',
        subtitle: 'Ein Atemzug und eine Frage.',
        durationMinutes: 2,
        everydayEntry: 'Ein Atemzug. Eine Hand auf der Brust. Wofür stehe ich heute?',
        coreTeaching:
          'Lege eine Hand auf die Brust oder lass sie auf dem Oberschenkel. Ein Atemzug. Dann die Frage: Wofür stehe ich heute? Die Übung darf eine Routine werden, nur wenn du sie behalten willst.',
        resonanceQuestion: 'Wofür stehst du heute, in einem Satz?',
        practice: {
          id: 'practice-self-leadership-4',
          title: 'Hand und Atemzug',
          durationMinutes: 1,
          instructions:
            'Lege eine Hand auf die Brust. Ein Atemzug. Frage leise: Wofür stehe ich heute?',
          safetyNotice:
            'Wenn die Hand auf der Brust ungewohnt ist, lass die Hände auf den Oberschenkeln ruhen.',
          whenThenPrompt: 'Nach dem Aufwachen ein Atemzug und die Frage, wofür ich heute stehe.',
          defaultAnchorMoment: 'Aufwachen',
          defaultActionText: 'Ein Atemzug und die Frage, wofür ich heute stehe',
          miniVersion: 'Ein Atemzug.',
          routineCategory: 'grounding',
          linkedSkillId: 'skill-grounding',
        },
        linkedTopicIds: ['topic-self-leadership'],
        safetyChecklist: ['Augen dürfen offen bleiben.', 'Bei Unruhe zum Raum zurückkehren.'],
      },
    ],
  },
];

/**
 * 10 Reset Video-Lektionen (Issue #32)
 * - Abgestimmt auf die 10 aktiven Tage des 10-Tage-Resets (`src/data/resetCurriculum.ts`)
 * - Titel und Verknüpfungen. Die Adresse kommt zur Laufzeit aus reset_videos.
 * - Wiedergabe über YouTube, sobald ein Link hinterlegt ist.
 */
export const RESET_VIDEO_LESSONS: ResetVideoLesson[] = [
  {
    id: 'reset-video-day-1',
    resetDay: 1,
    title: 'Tag 1: Ausgangslage & ehrliche Bestandsaufnahme',
    subtitle: 'Das Spiegel-Prinzip: Sehen, wo du stehst, ohne dich zu verurteilen.',
    durationMinutes: 6,
    summary:
      'Einführung in den ersten aktiven Reset-Tag: Wie du deine drei Ebenen (Wurzeln, Stamm, Krone) nüchtern betrachtest, warum radikale Ehrlichkeit nichts mit Selbstanklage zu tun hat und wie dich die gemeinsame Basis durch die ersten Tage trägt.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-reiz-stille',
    linkedTopicIds: ['topic-spiegel-prinzip', 'topic-clean-shield'],
  },
  {
    id: 'reset-video-day-2',
    resetDay: 2,
    title: 'Tag 2: Reizreduktion & Stille aushalten',
    subtitle: 'Was passiert, wenn schnelle Ablenkungen wegfallen und das Nervensystem spricht.',
    durationMinutes: 7,
    summary:
      'Warum Stille sich am zweiten Tag oft erst einmal laut oder unruhig anfühlt, was hinter der Metapher „Dopamin-Reset“ steckt und wie du Griff-Impulse zum Smartphone mit ruhiger Präsenz und Außen-Ankern beantwortest.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-meditation',
    linkedTopicIds: [
      'topic-dopamin-reset',
      'topic-meditation',
      'topic-unruhe-anker',
    ],
  },
  {
    id: 'reset-video-day-3',
    resetDay: 3,
    title: 'Tag 3: Der Körper als Fundament statt Werkzeug',
    subtitle: 'Konkrete physische Fürsorge und Verkörperung im Alltag.',
    durationMinutes: 6,
    summary:
      'Wie wir aufhören, den eigenen Körper nur als Leistungsträger zu behandeln: praktische Impulse zu Schwerkraft, Schlaf, nährendem Essen und dem Unterschied zwischen Disziplin-Härte und echter körperlicher Zuwendung.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-meditation',
    linkedTopicIds: ['topic-atmung-nervensystem', 'topic-zwei-minuten-regel'],
  },
  {
    id: 'reset-video-day-4',
    resetDay: 4,
    title: 'Tag 4: Verlangen, Widerstand & Körperscan',
    subtitle: 'Fluchtimpulse als Signale des Nervensystems verstehen und halten.',
    durationMinutes: 7,
    summary:
      'An Tag 4 melden sich oft Ungeduld oder Widerstand gegen den Clean Shield. Dieses Video zeigt, wie du Verlangen im Körper verortest, mit der 90-Sekunden-Welle und dem Ausatmen bleibst und wann ein Außen-Anker sinnvoll ist.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-meditation',
    linkedTopicIds: [
      'topic-atmung-nervensystem',
      'topic-unruhe-anker',
      'topic-clean-shield',
    ],
  },
  {
    id: 'reset-video-day-5',
    resetDay: 5,
    title: 'Tag 5: Halbzeit-Spiegel & Schattenmuster erkennen',
    subtitle: 'Vorbereitung auf den geschützten Kreis und den Wochenend-Rhythmus.',
    durationMinutes: 8,
    summary:
      'Einordnung zur Halbzeit: Wie Projektionen und Trigger als Wegweiser dienen („Wovor schützt mich mein Muster?“), wie der geschützte Männerkreis ohne Offenbarungszwang funktioniert und wie du das Wochenende bewusst gestaltest.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-werte-kompass',
    linkedTopicIds: ['topic-schattenmuster', 'topic-spiegel-prinzip'],
  },
  {
    id: 'reset-video-day-6',
    resetDay: 6,
    title: 'Tag 6: Innere Führung & die vier Archetypen',
    subtitle: 'König, Krieger, Magier und Liebhaber als symbolische Landkarte.',
    durationMinutes: 7,
    summary:
      'Wie du die vier archetypischen Qualitäten (Ordnung & Würde, klare Grenze, waches Durchschauen, lebendige Verbundenheit) als alltagspraktische Orientierung nutzt – ohne Schubladendenken und ohne psychologische Diagnose.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-werte-kompass',
    linkedTopicIds: ['topic-schattenmuster', 'topic-morning-pages'],
  },
  {
    id: 'reset-video-day-7',
    resetDay: 7,
    title: 'Tag 7: Die Architektur des Selbst',
    subtitle: 'Körper, Gefühl, Gedanke und das wahrnehmende Bewusstsein.',
    durationMinutes: 6,
    summary:
      'Vertiefung zu Kapitel 3: Wie du mitten im Alltag zwischen einer Körperempfindung, einem Gefühl und der Geschichte im Kopf unterscheidest – und warum der ruhige Beobachter in dir mehr Raum schafft.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-meditation',
    linkedTopicIds: ['topic-meditation', 'topic-unruhe-anker'],
  },
  {
    id: 'reset-video-day-8',
    resetDay: 8,
    title: 'Tag 8: Endlichkeit, Neuausrichtung & lebendiger Atem',
    subtitle: 'Was angesichts begrenzter Lebenszeit wirklich wesentlich bleibt.',
    durationMinutes: 8,
    summary:
      'Der Blick vom Ende her klärt Prioritäten sofort. Dazu: eine trauma-sensible Einführung in die Atempraxis (inkl. sanfter 4-4-Box-Atmung als jederzeit sichere Alternative und klarer Abgrenzung intensiver Breathwork-Formen).',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-meditation',
    linkedTopicIds: ['topic-atmung-nervensystem', 'topic-unruhe-anker'],
  },
  {
    id: 'reset-video-day-9',
    resetDay: 9,
    title: 'Tag 9: Der EINE 30-Tage-Schritt in den Alltag',
    subtitle: 'Warum eine gehaltene Selbstverpflichtung jeden Überlastungsplan schlägt.',
    durationMinutes: 6,
    summary:
      'Damit der Reset am Tag 11 nicht verpufft, wählst du heute genau eine Selbstverpflichtung für deine nächsten 30 Tage – mit einer Wenn-Dann-Formel und der Erlaubnis zur sanften Rückkehr.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil.',
    linkedWorldId: 'world-werte-kompass',
    linkedTopicIds: [
      'topic-zwei-minuten-regel',
      'topic-rueckkehr-kompetenz',
    ],
  },
  {
    id: 'reset-video-day-10',
    resetDay: 10,
    title: 'Tag 10: Abschluss, Privater Brief & Bruderschaft',
    subtitle: 'Würdigung deines Weges und Schutz deiner Intimsphäre.',
    durationMinutes: 6,
    summary:
      'Begleitimpuls zum zehnten Tag: Wie du deinen privaten Brief an dein zukünftiges Ich verfasst (auf Papier, außerhalb der App), was du aus den 10 Tagen mitnimmst und wie du den Übergang in deinen Alltag bewusst gestaltest.',
    hostingProviderLabel: 'YouTube',
    privacyNote:
      'Datenschutz-Hinweis: Die Wiedergabe läuft über YouTube. Dein Fortschritt in der App bleibt in deinem Profil. Dein privater Brief an dich selbst bleibt auf Papier bei dir und wird niemals in der App abgelegt.',
    linkedWorldId: 'world-werte-kompass',
    linkedTopicIds: [
      'topic-rueckkehr-kompetenz',
      'topic-spiegel-prinzip',
    ],
  },
];

export const ALL_LERNWELT_LESSONS: LernweltLesson[] = CHAPTER_WORLDS.flatMap(
  (world) => world.lessons
);

export function getChapterWorldById(
  worldId: string
): ChapterWorld | undefined {
  return CHAPTER_WORLDS.find((world) => world.id === worldId);
}

export function getChapterWorldBySourceChapterId(
  chapterId: string
): ChapterWorld | undefined {
  return CHAPTER_WORLDS.find((world) => world.sourceChapterId === chapterId);
}

export function getLessonById(lessonId: string): LernweltLesson | undefined {
  return ALL_LERNWELT_LESSONS.find((lesson) => lesson.id === lessonId);
}

export function getKnowledgeTopicById(
  topicId: string
): KnowledgeTopic | undefined {
  return KNOWLEDGE_TOPICS.find((topic) => topic.id === topicId);
}

export function getKnowledgeTopicBySlug(
  slug: string
): KnowledgeTopic | undefined {
  return KNOWLEDGE_TOPICS.find((topic) => topic.slug === slug);
}

export function getResetVideoByDay(
  dayNumber: number
): ResetVideoLesson | undefined {
  return RESET_VIDEO_LESSONS.find((video) => video.resetDay === dayNumber);
}
