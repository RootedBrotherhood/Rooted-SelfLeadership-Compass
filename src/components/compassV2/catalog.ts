// German content for the 30-day journey and four perspectives. Skill IDs match calculateSkillTree.
export const pages = [
  "Spiegel",
  "Heute",
  "Kompass",
  "Deine Reise",
  "Charakter",
  "Brotherhood"
];

export const chapters = [
  "Liebender · Wasser",
  "Magier · Luft",
  "König · Erde",
  "Krieger · Feuer",
  "Präsenz · Alle vier Kräfte",
];

export const zones = [
  "Wurzeln",
  "Stamm",
  "Krone"
];

// Preserve the original wording of existing journal entries and practice logs.
export const firstJourney = [
  {question: "Wie geht es dir gerade wirklich?", action: "Nach dem ersten Schluck am Morgen ein ehrliches Wort finden.", mini: "Ein ehrliches Wort finden", skill: 0},
  {question: "Woran merkst du, dass du es eilig hast?", action: "Vor dem Öffnen einer Tür kurz den eigenen Atem bemerken.", mini: "Vor der nächsten Tür einmal innehalten", skill: 0},
  {question: "Was würde deinem Körper heute guttun?", action: "Einer kleinen Bitte des Körpers nachkommen, etwa kurz aufstehen oder etwas trinken.", mini: "Einen Schluck Wasser trinken", skill: 1},
  {question: "Was greifst du morgens ganz automatisch?", action: "Für eine Woche einen vertrauten Moment wählen, etwa das Frühstück ohne Nachrichten.", mini: "Das Handy für einen Moment weglegen", skill: 6},
  {question: "Was fällt dir auf, wenn es kurz still bleibt?", action: "Bei diesem einen Moment bleiben. Ein Geräusch in der Umgebung wahrnehmen.", mini: "Ein Geräusch wahrnehmen", skill: 0},
  {question: "Wann warst du heute gerne in deinem Körper?", action: "Einen angenehmen Teil des Tages ein kleines Stück verlängern.", mini: "Einen angenehmen Moment bemerken", skill: 1},
  {question: "Welche Pause hat dir wirklich etwas gegeben?", action: "Entscheiden, was du morgen gern wiederholen möchtest.", mini: "Eine schöne Pause erinnern", skill: 9},
  {question: "Was macht deine Hand, wenn du warten musst?", action: "Eine kurze Wartezeit ohne zusätzlichen Inhalt verstreichen lassen.", mini: "Den ersten Impuls bemerken", skill: 6},
  {question: "Wann hast du gerade gemerkt, dass du abgeschweift bist?", action: "Die Aufmerksamkeit einmal zu dem zurückbringen, was du eben getan hast.", mini: "Einmal zum Atem zurückkehren", skill: 3},
  {question: "Was hast du in dieser Woche an dir bemerkt?", action: "Das kleine Experiment beenden, verändern oder freiwillig beibehalten. Auch „kein Unterschied“ ist eine Antwort.", mini: "Eine Veränderung benennen", skill: 5},
  {question: "Bei welchem kleinen Fehler warst du besonders streng mit dir?", action: "Dir denselben Satz sagen, den du einem guten Freund sagen würdest.", mini: "Dir einen freundlichen Satz sagen", skill: 1},
  {question: "Welche Regel von früher befolgst du heute noch?", action: "Einen vertrauten Satz wie „Erst die Arbeit“ aufschreiben und prüfen, wann er hilfreich ist.", mini: "Einen alten Satz bemerken", skill: 2},
  {question: "Was geschah in der Sekunde vor deinem letzten vorschnellen Ja?", action: "Beim nächsten Mal kurz „Ich schau nach und melde mich“ ausprobieren.", mini: "Vor einer Antwort kurz warten", skill: 6},
  {question: "Was darf heute einfach liegen bleiben?", action: "Ruhetag. Die Frage darf unbeantwortet bleiben.", mini: "Eine Pause erlauben", skill: 1},
  {question: "Wann hast du zuletzt „Schon gut“ gesagt und etwas anderes gemeint?", action: "Den Wunsch dahinter für dich in einem Satz aussprechen.", mini: "Deinen Wunsch leise aussprechen", skill: 9},
  {question: "Woran erkennst du, dass du eine Gesprächspause brauchst?", action: "Wenn es passt, eine Pause ankündigen und eine Zeit für die Rückkehr vereinbaren.", mini: "Um eine kurze Pause bitten", skill: 6},
  {question: "Was wiederholt sich zwischen euch?", action: "Einen eigenen Anteil benennen und fragen, wie der andere den Moment erlebt hat.", mini: "Deinen Anteil benennen", skill: 5},
  {question: "Was möchtest du von gestern noch in Ordnung bringen?", action: "Eine konkrete Handlung ansprechen, ohne eine bestimmte Reaktion zu erwarten.", mini: "Einen Satz zur Klärung überlegen", skill: 2},
  {question: "Welche Kraft würde dir heute helfen?", action: "Wähle zwischen Spüren, Erkennen, Entscheiden und Handeln. Nutze eine der Fragen aus Kapitel 02.", mini: "Eine Kraft wählen", skill: 7},
  {question: "Wessen Stimme würdest du gern wieder hören?", action: "Einen Freund um einen Spaziergang oder ein kurzes Telefonat bitten.", mini: "Den Namen eines Freundes aufschreiben", skill: 8},
  {question: "Bei wem kannst du auch schweigen?", action: "Ruhetag. Allein sein oder freiwillig stille Gesellschaft suchen.", mini: "Stille zulassen", skill: 1},
  {question: "Welche Verabredung mit dir verschiebst du immer wieder?", action: "Einen kleinen Termin nur für dich finden.", mini: "Eine Minute für dich reservieren", skill: 4},
  {question: "Wann hast du zuletzt etwas ohne Zweck gemacht?", action: "Ein paar Minuten draußen verbringen, ohne etwas festzuhalten.", mini: "Aus dem Fenster schauen", skill: 0},
  {question: "Was bleibt von dir, wenn heute niemand etwas von dir braucht?", action: "Die Frage beim Gehen mitnehmen. Wer möchte, liest die Übung aus Kapitel 21.", mini: "Die Frage mitnehmen", skill: 2},
  {question: "Welche Eigenschaft beneidest du an jemandem?", action: "Ihr heute in kleinem Maß Raum geben, etwa selbst um das Wort bitten.", mini: "Eine Stärke eines anderen bemerken", skill: 9},
  {question: "Wofür hättest du auch ohne Anerkennung Lust, Zeit zu finden?", action: "Etwas anfangen, das dir selbst Freude macht.", mini: "An eine kleine Freude denken", skill: 7},
  {question: "Wo brauchst du heute Hilfe im Baum?", action: "Einen Moment über Zustand, Muster oder Richtung ansehen. Eine Perspektive genügt.", mini: "Einen Knoten bewusst auswählen", skill: 0},
  {question: "An welcher Entscheidung könnte man deinen Wert erkennen?", action: "Eine konkrete Zusage geben, ändern oder bewusst ablehnen.", mini: "Einen Wert benennen", skill: 2},
  {question: "Was ist dir diesmal ein wenig früher aufgefallen?", action: "Einen Moment mit einer ähnlichen Situation vom Anfang vergleichen.", mini: "Eine Veränderung würdigen", skill: 3},
  {question: "Was möchtest du in einer gewöhnlichen Woche behalten?", action: "Bis zu zwei Übungen auswählen und eine leichte Variante für volle Tage festlegen.", mini: "Eine Übung auswählen", skill: 4}
];

export const days = [
  // Wasser · Spüren
  ...firstJourney.slice(0, 3),
  {question: "Was fühlst du, wenn du dir Zeit lässt?", action: "Leg beim Frühstück das Handy weg. Spür die Wärme der Tasse in deinen Händen.", mini: "Die Tasse mit beiden Händen halten", skill: 0},
  {...firstJourney[4], action: "Schließ kurz die Augen. Welches Geräusch ist dir am nächsten?"},
  firstJourney[5],
  {question: "Bei wem kannst du sagen, wie es dir wirklich geht?", action: "Teile einen ehrlichen Satz mit einem Menschen, dem du vertraust.", mini: "Dir selbst diesen Satz sagen", skill: 8},

  // Luft · Erkennen
  {...firstJourney[7], action: "Lass eine kurze Wartezeit frei. Was willst du als Erstes tun?", skill: 10},
  {question: "Mit welchem Gedanken wachst du auf?", action: "Schreib beim ersten Schluck am Morgen den Satz auf, der schon da war.", mini: "Ein Wort festhalten", skill: 10},
  {question: "Wann wirst du heute zum Handy greifen?", action: "Vermute einen Moment. Erinnere dich heute Abend daran, wie es wirklich war.", mini: "Einen Auslöser bemerken", skill: 5},
  {...firstJourney[10], action: "Hör auf den Ton, in dem du mit dir sprichst. Wie klänge der Satz unter Freunden?", mini: "Deinen inneren Ton bemerken", skill: 5},
  {...firstJourney[11], skill: 10},
  {...firstJourney[12], action: "Geh die Szene noch einmal durch. Was hast du befürchtet, wenn du Nein sagst?", mini: "Den Gedanken vor deinem Ja finden", skill: 5},
  {...firstJourney[9], action: "Erinnere dich an zwei ähnliche Momente. Gib dem Muster einen Namen."},

  // Erde · Entscheiden
  firstJourney[14],
  firstJourney[15],
  {question: "Was verdient heute deine ungeteilte Aufmerksamkeit?", action: "Schalte für eine Sache, die dir wichtig ist, zehn Minuten die Mitteilungen aus.", mini: "Eine Mitteilung stummschalten", skill: 6},
  {question: "Welcher Wert steckt hinter deinem Ärger?", action: "Erinnere dich an einen kleinen Streit. Vervollständige den Satz „Mir ist wichtig, dass …“.", mini: "Einen Wert benennen", skill: 2},
  {question: "Wozu sagst du Ja, wenn du eine Bitte ablehnst?", action: "Halte dir einen Moment frei. Entscheide, wem oder was du ihn schenken willst.", mini: "Eine Grenze für heute wählen", skill: 6},
  {question: "Welche Bitte hast du bisher nur angedeutet?", action: "Formuliere deinen Wunsch so, dass dein Gegenüber frei antworten kann.", mini: "Den Wunsch leise aussprechen", skill: 9},
  firstJourney[27],

  // Feuer · Handeln
  {...firstJourney[21], action: "Nimm dir jetzt zwei Minuten für den Anfang. Dann entscheide, ob du weitermachst."},
  {question: "Womit möchtest du nach einer Pause wieder anfangen?", action: "Öffne das Buch, zieh die Schuhe an oder leg den Stift bereit.", mini: "Den ersten Handgriff machen", skill: 3},
  {question: "Welche Idee kommt immer wieder?", action: "Bring die Idee auf ein Blatt Papier. Eine Skizze reicht.", mini: "Eine Zeile schreiben", skill: 7},
  {question: "Was möchtest du im Alltag leichter machen?", action: "Verbinde einen kleinen Schritt mit etwas Vertrautem. Atme etwa beim Wasserkochen einmal bewusst aus.", mini: "Einen Auslöser wählen", skill: 4},
  {...firstJourney[25], skill: 7},
  {question: "Was hilft dir an einem vollen Tag?", action: "Probiere die kleinste Version deiner Übung aus. Wie fühlt sich das an?", mini: "Eine Bewegung wiederholen", skill: 3},
  {question: "Wozu möchtest du morgen wiederkommen?", action: "Lege heute Abend etwas bereit, das dich morgen an deine Verabredung erinnert.", mini: "Eine Erinnerung sichtbar machen", skill: 4},

  // Der fünfte Platz · Präsenz
  {question: "Was geschieht in dir, bevor du antwortest?", action: "Erinnere dich in der Stille an eine Bitte. Spür deine Reaktion. Erkenne dein Muster. Wähle deine Antwort und sprich sie leise aus.", mini: "Vor dem Antworten einen Atemzug warten", skill: 0},
  {...firstJourney[29], action: "Werde still. Spür, was dir guttut. Erkenne, wann es dir fehlt. Wähle eine kleine Übung und mach sie jetzt.", mini: "Einen bewussten Atemzug mit in den Alltag nehmen", skill: 0},
];

// Stable question references for saved notes and bookmarks from before the four weeks.
export const questions = [...days, ...firstJourney].map(day => day.question);

export const skills = [
  {title: "Innere Verwurzelung", id: "skill-grounding", icon: "lotus", value: "Präsenz", zone: 0, guide: 0, mini: "Die Füße auf dem Boden spüren", action: "Eine Minute still sitzen und die Umgebung wahrnehmen.", question: "Was spürst du, während du hier bist?", x: 30, y: 80},
  {title: "Selbstfürsorge", id: "skill-selfcare", icon: "heart", value: "Fürsorge", zone: 0, guide: 0, mini: "Das Fenster öffnen", action: "Ohne Kopfhörer eine Runde gehen.", question: "Was würdest du einem guten Freund gerade gönnen?", x: 68, y: 80},
  {title: "Klarheit der Werte", id: "skill-values", icon: "gem", value: "Klarheit", zone: 2, guide: 2, mini: "Einen Wert benennen", action: "Eine anstehende Entscheidung an einem Wert prüfen.", question: "Welchen Wert möchtest du heute leben?", x: 50, y: 12},
  {title: "Wiederkommen", id: "skill-return", icon: "return", value: "Geduld", zone: 1, guide: 3, mini: "Einen Anfang wagen", action: "Nach einer Pause den ersten Schritt einer alten Routine machen.", question: "Wie würdest du heute wieder anfangen?", x: 48, y: 63},
  {title: "Beständiger Rhythmus", id: "skill-consistency", icon: "pulse", value: "Verlässlichkeit", zone: 1, guide: 3, mini: "Den Anfang vorbereiten", action: "Eine kleine Praxis mit dem ersten Kaffee verbinden.", question: "Welche Verabredung passt zu deiner Woche?", x: 30, y: 53},
  {title: "Abendfrieden", id: "skill-evening", icon: "moon", value: "Ruhe", zone: 1, guide: 1, mini: "Einen Moment erinnern", action: "Am Abend drei Sätze über den Tag schreiben.", question: "Was kannst du für heute ruhen lassen?", x: 69, y: 54},
  {title: "Fokus & Grenzen", id: "skill-focus-action", icon: "target", value: "Freiheit", zone: 2, guide: 2, mini: "Eine Mitteilung stummschalten", action: "Zehn Minuten für eine einzige Sache freihalten.", question: "Wozu möchtest du heute Nein sagen?", x: 16, y: 31},
  {title: "Ideen verwirklichen", id: "skill-book", icon: "pen", value: "Schöpfung", zone: 2, guide: 3, mini: "Eine Idee skizzieren", action: "An einer Idee arbeiten, die dir Freude macht.", question: "Was möchtest du in die Welt bringen?", x: 31, y: 18},
  {title: "Verbundenheit", id: "skill-brotherhood", icon: "people", value: "Verbundenheit", zone: 2, guide: 0, mini: "Einen Gruß schicken", action: "Einen Freund um ein Gespräch bitten.", question: "Wem möchtest du wieder näher sein?", x: 69, y: 18},
  {title: "Eigene Stimme", id: "skill-youtube", icon: "mic", value: "Mut", zone: 2, guide: 2, mini: "Einen Wunsch formulieren", action: "In einer Begegnung ehrlich sagen, was du brauchst.", question: "Was blieb gestern unausgesprochen?", x: 84, y: 31},
  {title: "Morgenklarheit", id: "skill-morning", icon: "sunrise", value: "Wahrheit", zone: 1, guide: 1, mini: "Ein Wort aufschreiben", action: "Beim ersten Getränk des Tages einen Gedanken notieren.", question: "Was beschäftigt dich heute Morgen?", x: 48, y: 42}
];

export const guides = [
  {
    title: "Liebender", icon: "heart", verb: "Spüren", element: "Wasser",
    scene: "Er reicht dir eine warme Tasse. „Wie geht’s dir?“ Fast sagst du „Gut“. Dann spürst du, wie müde du bist.",
    questions: [
      "Was liegt dir wirklich am Herzen?",
      "Bei wem kannst du ehrlich sagen, wie es dir geht?",
      "Woran merkst du, dass du dich jemandem nah fühlst?",
      "Was möchtest du einem vertrauten Menschen von dir zeigen?",
    ],
    action: "Gehe mit einem Freund spazieren. Zeigt einander etwas, das ihr schön findet.", prompt: "Was hast du erst durch die Augen des anderen gesehen?", skill: 8, gift: "Tasse", meaning: "Um Nähe bitten",
  },
  {
    title: "Magier", icon: "spark", verb: "Erkennen", element: "Luft",
    scene: "Ein Freund braucht morgen Hilfe beim Umzug. Du tippst „Klar“. „Wie oft sagst du so schnell zu?“, fragt der Magier.",
    questions: [
      "Was wiederholt sich in deinem Alltag?",
      "Was passiert kurz bevor du zum Handy greifst?",
      "Welchen Augenblick würdest du gern bewusster erleben?",
      "Welche vertraute Gewohnheit verstehst du heute besser?",
    ],
    action: "Tippe, wann du das nächste Mal zum Handy greifen wirst. Achte auf den tatsächlichen Moment.", prompt: "Wie nah lag deine Vermutung?", skill: 10, gift: "Linse", meaning: "Ein Muster sehen",
  },
  {
    title: "König", icon: "crown", verb: "Entscheiden", element: "Erde",
    scene: "Du spürst den Boden unter deinen Füßen. „Was hattest du dir für morgen versprochen?“ Du erinnerst dich. „Einen freien Vormittag.“",
    questions: [
      "Wofür willst du heute Zeit freihalten?",
      "Welches Versprechen an dich selbst möchtest du heute halten?",
      "Wofür möchtest du dir diese Woche Zeit freihalten?",
      "Welche Entscheidung fühlt sich auch morgen noch richtig an?",
    ],
    action: "Halte Zeit für etwas frei, das dir wichtig ist. Beobachte die nächste konkurrierende Anfrage.", prompt: "Welcher Wert hat dich bei der Entscheidung geleitet?", skill: 6, gift: "Siegel", meaning: "Zeit schützen",
  },
  {
    title: "Krieger", icon: "mountain", verb: "Handeln", element: "Feuer",
    scene: "Er legt Holz nach. „Wie würdest du es deinem Freund sagen?“ Du löschst das „Klar“ und beginnst von vorn.",
    questions: [
      "Was davon liegt heute in deiner Hand?",
      "Was kannst du in den nächsten zwei Minuten anfangen?",
      "Welche kleine Grenze möchtest du heute aussprechen?",
      "Was hilft dir, nach einer Pause wieder anzufangen?",
    ],
    action: "Beginne eine Sache, die du schon lange aufschiebst. Entscheide nach zwei Minuten neu.", prompt: "Was war schwerer, anfangen oder aufhören?", skill: 3, gift: "Mantel", meaning: "Wieder anfangen",
  },
];

export const branches = [
  {title: "Den eigenen Plan prüfen", action: "Schau nach, was du dir für deine freie Zeit vorgenommen hast. Würdest du diesen Termin auch für einen Freund schützen?", prompt: "Du kannst deinen Vormittag behalten. Wie würde sich ein freundliches Nein anhören?", skill: 6, guide: 2},
  {title: "Nach der Bitte fragen", action: "Frag deinen Freund, wobei er genau Hilfe braucht. Hör erst einmal zu.", prompt: "Vielleicht braucht er nur kurz dein Auto. Vielleicht braucht er dich den ganzen Tag. Was weißt du jetzt?", skill: 8, guide: 1},
  {title: "Eine Alternative anbieten", action: "Biete ihm eine Zeit an, die wirklich passt. Lass ihn selbst entscheiden, ob sie ihm hilft.", prompt: "Ihr dürft unterschiedliche Bedürfnisse haben. Was könntest du beim nächsten Mal gleich dazusagen?", skill: 9, guide: 3}
];

export const colors = [
  ["#edb884", "#da905c", "#b36a42", "#8f5036", "#633729"],
  ["#332529", "#633b27", "#b4723f", "#dab178", "#9eaaa5"],
  ["#27695d", "#9d4e34", "#ac813b", "#435d7e", "#814157"],
  ["#e1a34e", "#82b2a1", "#b85138", "#d8cfa7", "#6c7095"]
];

export const colourNames = [
  ["Sand", "Honig", "Bronze", "Kastanie", "Ebenholz"],
  ["Schwarz", "Braun", "Kupfer", "Blond", "Silber"],
  ["Seegrün", "Terrakotta", "Ocker", "Blau", "Beere"],
  ["Gold", "Salbei", "Rost", "Leinen", "Flieder"]
];

export const defaultFigure = {name: "", skin: 1, hair: 1, coat: 0, scarf: 0, style: 0, beard: true, glasses: false, prop: 0};

export const visitors = [
  {name: "Ben", skin: 3, hair: 0, coat: 1, scarf: 1, style: 1, beard: true, glasses: false, prop: 0},
  {name: "Kai", skin: 0, hair: 4, coat: 3, scarf: 0, style: 2, beard: true, glasses: true, prop: 0},
  {name: "Nico", skin: 2, hair: 0, coat: 4, scarf: 0, style: 3, beard: false, glasses: false, prop: 0}
];

export const rooms = [
  {name: "Am Lagerfeuer", question: "Wie bist du heute mit dir umgegangen?", about: "Ein offener Abend. Du darfst einfach zuhören.", visitors: 3},
  {name: "Stille am See", question: "Was nimmst du gerade wahr?", about: "Wir nehmen uns gemeinsam Zeit für Stille.", visitors: 1},
  {name: "Sonntagskreis", question: "Was möchtest du in die nächste Woche mitnehmen?", about: "Ein kurzer Rückblick. Jeder kommt der Reihe nach zu Wort oder passt.", visitors: 2}
];

export type Figure = typeof defaultFigure;
