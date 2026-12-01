import { BookChapter } from '../types/book';

export const BOOK_CHAPTERS: BookChapter[] = [
  {
    id: 'kapitel-1-die-wurzeln',
    number: 1,
    title: 'Die Wurzeln – Von der Betäubung zur Bodenhaftung',
    subtitle: 'Warum Zerstreuung uns die Kraft raubt und wie wir den Boden unter den Füßen wiederfinden.',
    readingTimeMinutes: 7,
    audioDurationSeconds: 432,
    audioUrl: '', // Ready for ElevenLabs voice generation
    pdfUrl: '/downloads/rooted-kapitel-1.pdf',
    linkedSkillId: 'skill-grounding',
    linkedValueId: 'Präsenz & Bodenhaftung',
    quotes: [
      {
        text: 'Ein Baum ohne tiefe Wurzeln wird vom ersten leisen Herbstwind entwurzelt. Erst die Verankerung im Unsichtbaren gibt die Kraft, in der sichtbaren Welt aufrecht zu stehen.',
        author: 'Rooted Philosophie',
      },
      {
        text: 'Die moderne Welt verlangt keine Tapferkeit im Kampf, sondern Wachheit gegen das schleichende Einschlafen der Seele.',
      },
    ],
    audioSections: [
      {
        id: 'sec-1-1',
        title: 'I. Das Rauschen der ständigen Betäubung',
        startTime: 0,
        endTime: 125,
        paragraphIndex: 1,
      },
      {
        id: 'sec-1-2',
        title: 'II. Der Preis der Flucht: Entfremdung vom eigenen Kern',
        startTime: 125,
        endTime: 260,
        paragraphIndex: 5,
      },
      {
        id: 'sec-1-3',
        title: 'III. Bodenhaftung: Die Rückkehr in den Körper und den Moment',
        startTime: 260,
        endTime: 432,
        paragraphIndex: 9,
      },
    ],
    questAction: {
      id: 'quest-1-grounding',
      title: 'Quest: 15 Minuten analoge Stille',
      description: 'Lege dein Telefon in einen anderen Raum. Setze dich 15 Minuten lang ohne Ablenkung, Musik oder Beschäftigung hin. Spüre den Boden unter deinen Füßen und deinen Atem.',
      type: 'habit',
      reflectionPrompt: 'Was stieg in dir auf, als die äußeren Reize verstummten? Welche Unruhe oder Sehnsucht wurde in der Stille spürbar?',
      actionLabel: 'Als tägliche Routine verankern',
      habitDraft: {
        title: '15 Min. Stille & Atem vor dem Bildschirm',
        category: 'grounding',
        routineType: 'personal',
        smallVersion: '3 Minuten bewusstes Atmen am offenen Fenster',
        returnPlan: 'Morgen früh einfach für 3 Minuten hinsetzen, ohne Vorwurf.',
        frequency: 'daily',
      },
    },
    essence: {
      coreInsight:
        'Wer dauerhaft betäubt ist, verliert das Gespür für den eigenen inneren Kompass. Echte Bodenhaftung entsteht nicht durch noch mehr Druck oder ständige Leistungsoptimierung, sondern durch das bewusste Aushalten der Stille und die Rückkehr in den eigenen Körper.',
      reflectionPrompt:
        'Wo betäube ich mich im Alltag am häufigsten – mit Bildschirmen, ständiger Erreichbarkeit oder Hektik? Was fürchte ich zu hören, wenn es ganz still wird?',
      actionableStep:
        'Schenke dir heute 15 Minuten analoge Stille ohne Telefon und Musik. Setze dich ans offene Fenster, spüre das Gewicht deiner Füße auf dem Boden und atme tief in den Bauch.',
      takeaways: [
        'Zerstreuung raubt die Kraft zur Initiierung; wir reagieren nur noch, statt unser Leben von innen nach außen zu führen.',
        'Je höher die Krone wachsen soll, desto tiefer müssen die Wurzeln ins dunkle Erdreich reichen.',
        'Die erste Stunde des Tages gehört deiner inneren Ausrichtung, nicht den Meinungen und Reizen fremder Menschen.',
      ],
    },
    contentMarkdown: `## I. Das Rauschen der ständigen Betäubung

Wir leben in einer Zeit des ununterbrochenen Rauschens. Schon im ersten Augenblick des Erwachens greift die Hand wie fremdgesteuert nach dem leuchtenden Rechteck auf dem Nachttisch. Noch bevor der Atem den Körper ganz ausgefüllt hat, strömen die Nachrichten, Alarme, Meinungen und Reize von Millionen Fremden in unser Bewusstsein.

> "Ein Baum ohne tiefe Wurzeln wird vom ersten leisen Herbstwind entwurzelt. Erst die Verankerung im Unsichtbaren gibt die Kraft, in der sichtbaren Welt aufrecht zu stehen."

Es ist keine Bosheit oder Schwäche, die uns dorthin treibt – es ist das uralte menschliche Bedürfnis nach Sicherheit und Zugehörigkeit, gekapert von einer Industrie, die von unserer ständigen Nervosität profitiert. Wir betäuben uns nicht nur mit Substanzen, sondern mit Information, mit ständiger Erreichbarkeit, mit dem süßen Gift des nächsten Klicks.

Das Fatale daran: **Wer dauerhaft betäubt ist, spürt keinen Schmerz mehr – aber er verliert auch das Gespür für den eigenen Kompass.**

---

## II. Der Preis der Flucht: Entfremdung vom eigenen Kern

Wenn wir den Kontakt zu unserem inneren Boden verlieren, geschieht etwas Subtiles: Wir beginnen, unser Leben von außen nach innen zu leben. Wir reagieren nur noch, statt zu initiieren. Wir fragen uns morgens nicht mehr: *„Was ist heute mein wahrer Dienst, was entspricht meiner Identität?“*, sondern: *„Was will die Welt heute von mir? Wen muss ich zufriedenstellen?“*

Die Folgen zeigen sich schleichend:
- **Flache Atmung und dauerhafte Anspannung** im Nacken und Kiefer.
- **Ein diffuses Gefühl von Leere**, selbst wenn der Kalender bis oben hin vollgepackt ist.
- **Entscheidungsmüdigkeit**, weil jedes kleine Urteil Energie kostet, wenn kein festes Wertegerüst darunter liegt.

Wir glauben oft, wir bräuchten mehr Disziplin, eine neue App oder ein härteres Trainingsregime. Doch das Gegenteil ist wahr: Wir brauchen nicht mehr Druck. Wir brauchen **Bodenhaftung**.

---

## III. Bodenhaftung: Die Rückkehr in den Körper und den Moment

Bodenhaftung – das Rooted-Prinzip – bedeutet nicht, der Welt zu entfliehen oder auf einer einsamen Bergspitze zu meditieren. Es bedeutet, mitten im Lebenssturm einen unerschütterlichen Ruhepol in sich selbst zu etablieren.

Ein Baum stemmt sich nicht hysterisch gegen den Sturm. Er überlebt, weil sein Wurzelsystem tief in das dunkle, kühle Erdreich greift. Je höher die Krone wachsen soll, desto tiefer müssen die Wurzeln reichen.

### Drei Schritte zur täglichen Verwurzelung:

1. **Die erste Stunde gehört dir:** Kein Bildschirm, keine E-Mails, kein digitaler Lärm in den ersten 60 Minuten nach dem Erwachen. Gib deinem Geist die Würde, sich selbst zu ordnen.
2. **Körperliche Erdung spüren:** Stell dich barfuß auf den Boden. Atme tief in den unteren Bauch. Spüre das Gewicht deines Körpers, getragen von der Erde.
3. **Die Frage nach dem Wesentlichen:** Frage dich vor jedem Aufbruch: *„Wenn ich heute nur eine einzige Sache mit voller Präsenz tun könnte – welche wäre es?“*

Die Betäubung endet in dem Moment, in dem du bereit bist, die Stille auszuhalten. Denn erst in der Stille hörst du die Stimme, auf die es wirklich ankommt: deine eigene.`,
  },
  {
    id: 'kapitel-2-das-innere-gesetz',
    number: 2,
    title: 'Das innere Gesetz – Standards vs. fremde Erwartungen',
    subtitle: 'Wahre Souveränität entsteht, wenn deine inneren Maßstäbe lauter sind als der Lärm der Welt.',
    readingTimeMinutes: 8,
    audioDurationSeconds: 485,
    audioUrl: '', // Ready for ElevenLabs voice generation
    pdfUrl: '/downloads/rooted-kapitel-2.pdf',
    linkedSkillId: 'skill-values',
    linkedValueId: 'Integrität & Eigenverantwortung',
    quotes: [
      {
        text: 'Niemand kann dich erniedrigen oder verbiegen, solange du dein eigenes inneres Gesetz nicht verrätst.',
        author: 'Marcus Aurelius (paraphrasiert)',
      },
      {
        text: 'Ein Standard ist kein Wunschzettel. Ein Standard ist der Boden, unter den du dich weigerst zu sinken.',
      },
    ],
    audioSections: [
      {
        id: 'sec-2-1',
        title: 'I. Das Chamäleon-Dilemma: Gefallen wollen um jeden Preis',
        startTime: 0,
        endTime: 140,
        paragraphIndex: 1,
      },
      {
        id: 'sec-2-2',
        title: 'II. Der Unterschied zwischen Zielen und Standards',
        startTime: 140,
        endTime: 290,
        paragraphIndex: 5,
      },
      {
        id: 'sec-2-3',
        title: 'III. Das persönliche Ehrenwort und unantastbare Grenzen',
        startTime: 290,
        endTime: 485,
        paragraphIndex: 9,
      },
    ],
    questAction: {
      id: 'quest-2-standards',
      title: 'Quest: Das persönliche Ehrenwort formulieren',
      description: 'Schreibe deinen unantastbaren Standard auf: Eine Sache, die du ab heute nicht mehr mit dir machen lässt – weder von anderen noch von deiner eigenen Bequemlichkeit.',
      type: 'reflection',
      reflectionPrompt: 'An welcher Stelle in deinem Leben hast du bisher fremde Erwartungen über deine eigene Würde und deine Standards gestellt? Welches Versprechen gibst du dir heute?',
      actionLabel: 'Erkenntnis im Kompass festhalten',
    },
    essence: {
      coreInsight:
        'Ein Standard ist kein Wunschzettel und kein fernes Ziel. Ein Standard ist der unantastbare Boden, unter den du dich weigerst zu sinken. Wahre Souveränität entsteht, wenn deine inneren Maßstäbe lauter sind als der Lärm fremder Erwartungen.',
      reflectionPrompt:
        'An welcher Stelle lebe ich wie ein Chamäleon und sage Ja, obwohl mein Inneres Nein schreit? Welchem Menschen oder welcher Bequemlichkeit versuche ich es recht zu machen?',
      actionableStep:
        'Formuliere heute ein einziges persönliches Ehrenwort – einen unantastbaren Standard (Non-Negotiable) für deinen Tag, den du bedingungslos einhältst.',
      takeaways: [
        'Ziele ziehen in die ungewisse Zukunft; Standards verankern deine Würde und Zuverlässigkeit im Hier und Jetzt.',
        'Ein freundliches, aber klares Nein zu anderen ist das stärkste Ja zu deinen eigenen Wurzeln.',
        'Selbstachtung ist kein diffuses Gefühl, sondern das wachsende Vertrauen in das eigene gehaltene Wort.',
      ],
    },
    contentMarkdown: `## I. Das Chamäleon-Dilemma: Gefallen wollen um jeden Preis

Der gefährlichste Verrat ist nicht der, den andere an uns verüben. Es ist der leise, alltägliche Selbstverrat: Ja zu sagen, wenn jede Faser unseres Wesens Nein schreit. Ein Lächeln aufzusetzen, um Konflikten auszuweichen. Die eigene Meinung herunterzuschlucken, damit der Raum harmonisch bleibt.

Wir wurden trainiert, gute Jungen, verlässliche Funktionsträger und anpassungsfähige Zahnräder zu sein. Schule, gesellschaftliche Konventionen und soziale Medien belohnen Anpassung und bestrafen Kante. Doch wer wie ein Chamäleon ständig die Farbe wechselt, um in jeden Hintergrund zu passen, schaut eines Tages in den Spiegel und sieht niemanden mehr.

> "Ein Standard ist kein Wunschzettel. Ein Standard ist der Boden, unter den du dich weigerst zu sinken."

---

## II. Der Unterschied zwischen Zielen und Standards

In der modernen Produktivitätskultur dreht sich alles um Ziele: *„Ich will dieses Jahr 100.000 Euro verdienen. Ich will 10 Kilo abnehmen. Ich will 10.000 Follower aufbauen.“*

Ziele sind Projektionen in die Zukunft. Sie hängen von Variablen ab, die du nicht vollständig kontrollierst – Marktlaunen, Algorithmen, Zufälle. Wenn du deinen Wert an Ziele bindest, lebst du in permanenter Angst vor dem Scheitern.

**Standards hingegen definieren deine Gegenwart:**
- Ein Ziel ist: *„Ich will durchtrainiert sein.“*
- Ein Standard ist: *„Ich bewege meinen Körper jeden Tag, egal wie das Wetter ist, weil mein Körper mein Tempel ist.“*
- Ein Ziel ist: *„Ich will ein erfolgreicher Unternehmer sein.“*
- Ein Standard ist: *„Ich lüge niemals im Geschäft und liefere immer exzellente Arbeit ab.“*

Ziele ziehen dich nach vorn. Standards tragen dich, wenn alles andere wegbricht. Ein Mann ohne Standards ist käuflich – wenn nicht mit Geld, dann mit Beifall, Bequemlichkeit oder der Angst vor Ablehnung.

---

## III. Das persönliche Ehrenwort und unantastbare Grenzen

Freiheit bedeutet nicht, tun zu können, was man will. Wahre Freiheit bedeutet, **nicht tun zu müssen, was man zutiefst verachtet**.

Wann hast du dir das letzte Mal ein Versprechen gegeben und es gehalten – ganz ohne Zeugen, ohne Instagram-Post, ohne Applaus? Das ist die Geburtsstunde echter Selbstachtung. Selbstachtung ist das Vertrauen in die eigene Zuverlässigkeit.

### So etablierst du dein inneres Gesetz:

1. **Definiere deine "Non-Negotiables" (Unverhandelbaren):** Welche 2-3 Verhaltensweisen sind für dich absolut indiskutabel? Z.B.: *„Ich spreche nicht schlecht hinter dem Rücken anderer.“* Oder: *„Ich breche mein Morgenritual nicht für das Smartphone.“*
2. **Freundlich, aber unerbittlich Grenzen setzen:** Ein klares Nein zu anderen ist das stärkste Ja zu deinen Wurzeln. Du musst dich für deine Grenzen weder rechtfertigen noch entschuldigen. Ein ruhiges *„Nein, das entspricht nicht meinen Prioritäten“* genügt.
3. **Das persönliche Ehrenwort:** Behandle dein Wort an dich selbst mit derselben Heiligkeit wie einen Vertrag mit dem Menschen, den du am meisten respektierst.`,
  },
  {
    id: 'kapitel-3-die-schamfreie-rueckkehr',
    number: 3,
    title: 'Die schamfreie Rückkehr – Wie man nach dem Fall wieder aufsteht',
    subtitle: 'Wahre Meisterschaft liegt nicht im Nie-Fallen, sondern in der Kunst der unaufgeregten Wiederkehr.',
    readingTimeMinutes: 8,
    audioDurationSeconds: 512,
    audioUrl: '', // Ready for ElevenLabs voice generation
    pdfUrl: '/downloads/rooted-kapitel-3.pdf',
    linkedSkillId: 'skill-return',
    linkedValueId: 'Radikale Akzeptanz & Rückkehr',
    quotes: [
      {
        text: 'Der Gerechte fällt siebenmal und steht wieder auf. Der Schwache fällt einmal und verbringt den Rest seines Lebens damit, dem Boden die Schuld zu geben.',
        author: 'Sprichwörter / Weisheitsliteratur',
      },
      {
        text: 'Scham ist die giftigste Emotion auf dem Weg des Wachstums. Sie flüstert dir ein, du wärst kaputt, während du in Wahrheit nur ein Mensch beim Lernen bist.',
      },
    ],
    audioSections: [
      {
        id: 'sec-3-1',
        title: 'I. Die Schamfalle: Warum wir nach dem Stolpern ganz aufgeben',
        startTime: 0,
        endTime: 155,
        paragraphIndex: 1,
      },
      {
        id: 'sec-3-2',
        title: 'II. Der Unterschied zwischen Reue und zerstörerischer Scham',
        startTime: 155,
        endTime: 310,
        paragraphIndex: 5,
      },
      {
        id: 'sec-3-3',
        title: 'III. Das Protokoll der schamfreien Rückkehr',
        startTime: 310,
        endTime: 512,
        paragraphIndex: 9,
      },
    ],
    questAction: {
      id: 'quest-3-return',
      title: 'Quest: Die schamfreie Wiederkehr im Circle',
      description: 'Erkenne den letzten Moment an, in dem du deine eigenen Pläne oder Vorsätze gebrochen hast. Sprich den Satz aus: "Ich bin gefallen. Und ich stehe jetzt wieder auf." Teile diese Erkenntnis im Brotherhood Circle.',
      type: 'skool',
      skoolUrl: 'https://www.skool.com/rooted',
      reflectionPrompt: 'Wie fühlt es sich an, den inneren Richter zum Schweigen zu bringen und einfach ohne Drama den nächsten richtigen Schritt zu tun?',
      actionLabel: 'Im Brotherhood Circle teilen',
    },
    essence: {
      coreInsight:
        'Nicht das Stolpern wirft uns aus der Bahn, sondern die Schamfalle und der innere Richter danach. Meisterschaft misst sich nicht an makellosen Serien, sondern an der Kunst, die Spanne zwischen dem Hinfallen und dem unaufgeregten Wiederaufstehen von Monaten auf Minuten zu verkürzen.',
      reflectionPrompt:
        'Welches Scheitern oder welchen Ausrutscher werfe ich mir heimlich immer noch vor? Was würde geschehen, wenn ich mir selbst mit derselben Güte begegne, die ich einem besten Freund schenken würde?',
      actionableStep:
        'Wende beim nächsten Stolpern sofort die 2-Minuten-Mini-Version an (z.B. 3 bewusste Atemzüge oder 1 Liegestütz). Zeige deinem Nervensystem: Die Kette ist nicht gerissen. Ich bin noch im Spiel.',
      takeaways: [
        'Reue führt zu heilsamer Einsicht („Ich habe gestern einen Fehler gemacht“); Scham vergiftet das Selbst („Ich bin fehlerhaft“).',
        'Nach dem Fall sofort zur Mini-Version zurückkehren, um Überforderung und die Scham-Spirale zu stoppen.',
        'Schamfreies Wiedererscheinen: Verstecke dich nicht im Dunkeln, sondern kehre ohne Drama und ohne Rechtfertigung zurück.',
      ],
    },
    contentMarkdown: `## I. Die Schamfalle: Warum wir nach dem Stolpern ganz aufgeben

Jeder kennt diesen Moment: Du hattest dir vorgenommen, keinen Zucker mehr zu essen, jeden Tag zu meditieren, früh aufzustehen oder an deinem Buch zu schreiben. Zwei Wochen lang läuft alles nach Plan. Du fühlst dich unbesiegbar.

Und dann kommt dieser eine Tag: Du bist übermüdet, gestresst, ein Konflikt bricht aus. Du greifst zur alten Gewohnheit. Du verpasst das Training. Du scrollst drei Stunden lang betäubt durch Instagram.

Und in genau diesem Moment entscheidet sich alles. Nicht das Stolpern wirft dich aus der Bahn – **sondern deine Reaktion auf das Stolpern**.

> "Der Gerechte fällt siebenmal und steht wieder auf. Der Schwache fällt einmal und verbringt den Rest seines Lebens damit, dem Boden die Schuld zu geben."

Hier schlägt die **Schamfalle** zu: Anstatt einfach am nächsten Morgen wieder die Schuhe zu binden, meldet sich die innere Richterstimme: *„Siehst du? Du schaffst es sowieso nie. Du hast keine Disziplin. Du bist ein Heuchler.“* Und weil dieses Schuldgefühl so unerträglich brennt, greifen wir erneut zur Betäubung. Aus einem verpassten Tag werden zwei Wochen. Aus zwei Wochen wird ein verlorenes Jahr.

---

## II. Der Unterschied zwischen Reue und zerstörerischer Scham

Um die Kunst der Rückkehr zu meistern, müssen wir zwei Gefühle trennen, die oft verwechselt werden:

| Reue (gesunder Kompass) | Scham (zerstörerisches Gift) |
| :--- | :--- |
| Bezieht sich auf die **Handlung**: *„Ich habe gestern einen Fehler gemacht.“* | Bezieht sich auf das **Wesen**: *„Ich bin fehlerhaft und wertlos.“* |
| Führt zu **Klarheit und Wiedergutmachung**: *„Was lerne ich daraus?“* | Führt zu **Rückzug und weiterer Betäubung**: *„Es hat eh keinen Sinn.“* |
| Öffnet das Herz für Demut und Weiterentwicklung. | Versteinert das Herz in Bitterkeit oder Zynismus. |

Wachstum im Rooted-System bedeutet nicht, eine makellose Serie hinzulegen. Es bedeutet, die **Spannweite zwischen dem Hinfallen und dem Wiederaufstehen** von Monaten auf Minuten zu verkürzen.

---

## III. Das Protokoll der schamfreien Rückkehr

Wenn du stolperst – und du wirst stolpern, solange du lebst – wende dieses dreistufige Protokoll an:

### 1. Radikale Bestandsaufnahme ohne Drama
Keine Selbstgeißelung, keine Ausreden, keine Tragödie. Betrachte die Situation wie ein Wissenschaftler, der ein Experiment beobachtet: *„Aha. Gestern um 22 Uhr war ich erschöpft und habe den Vorsatz gebrochen. Interessant. Welche Reize haben dazu geführt?“*

### 2. Das 2-Minuten-Reset (Die Mini-Version)
Verlange nicht von dir, am nächsten Tag sofort ein 2-Stunden-Workout hinzulegen, um die „Schuld“ abzuarbeiten. Das erzeugt nur neuen Druck. Gehe sofort zur **Mini-Version** deines Commitments zurück:
- 5 tiefe Atemzüge statt 30 Minuten Meditation.
- 1 Liegestütz statt 1 Stunde Krafttraining.
- Ein einzelner geschriebener Satz statt eines Kapitels.

Du beweist damit deinem Nervensystem: **Die Kette ist nicht gerissen. Ich bin noch immer im Spiel.**

### 3. Schamfreies Wiedererscheinen
Komm zurück in den Kreis. Sprich mit deinen Brüdern, öffne deine Notizen. Verstecke dich nicht im Dunkeln. Ein Krieger, der Schrammen an den Knien hat, wird nicht verspottet – er wird respektiert, weil er weitergeht.

Die größte Kraft eines Baumes zeigt sich nicht an wolkenlosen Sommertagen. Sie zeigt sich daran, wie er nach dem eisigsten Winter im Frühling ruhig und selbstverständlich wieder neue Knospen treibt.`,
  },
];

export const getChapterById = (id: string): BookChapter | undefined => {
  return BOOK_CHAPTERS.find((ch) => ch.id === id);
};

export const getNextChapter = (currentId: string): BookChapter | undefined => {
  const currentIndex = BOOK_CHAPTERS.findIndex((ch) => ch.id === currentId);
  if (currentIndex >= 0 && currentIndex < BOOK_CHAPTERS.length - 1) {
    return BOOK_CHAPTERS[currentIndex + 1];
  }
  return undefined;
};

export const getPrevChapter = (currentId: string): BookChapter | undefined => {
  const currentIndex = BOOK_CHAPTERS.findIndex((ch) => ch.id === currentId);
  if (currentIndex > 0) {
    return BOOK_CHAPTERS[currentIndex - 1];
  }
  return undefined;
};
