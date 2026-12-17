import type { Lake } from './lake';

export const guidedDays = 14;

type Language = 'de' | 'en';
type Scene = [title: string, prompt: string, options: [string, string, string], answers: [string, string, string]];

const german: Record<number, Scene> = {
  0: ['Der Spiegel', 'Was brauchst du gerade?', ['Ruhe', 'Nähe', 'Bewegung'], [
    'Dann darf es für heute still bleiben. Lass das Handy noch einen Augenblick liegen.',
    'Wem würdest du jetzt gern gegenübersitzen? Vielleicht schickst du diesem Menschen ein kurzes „Ich denk an dich“.',
    'Dann steh kurz auf. Spür beim ersten Schritt, wie sich dein Gewicht verlagert.']],
  1: ['An der Schwelle', 'Was hast du beim Innehalten bemerkt?', ['Ich war angespannt.', 'Es wurde ruhiger.', 'Eigentlich nichts.'], [
    'Du hast die Spannung bemerkt. Darf sie einen Moment da sein, ohne dass du etwas an ihr ändern musst?',
    'Wo genau wurde es ruhiger? Dort kannst du beim nächsten Mal wieder hinhören.',
    'Danke für die ehrliche Antwort. Vielleicht spürst du beim nächsten Mal einfach die Türklinke in deiner Hand.']],
  4: ['Das leise Ufer', 'Was hast du zuerst gehört?', ['Die Welt draußen', 'Meinen Atem', 'Meine Gedanken'], [
    'Welches Geräusch war am weitesten weg? Lass es noch einmal zu dir kommen.',
    'Dein Atem war schon da, bevor du zugehört hast. Begleite ihn noch einen Moment.',
    'Manchmal ist der eigene Kopf am lautesten. Wie klingt der Raum zwischen zwei Gedanken?']],
  5: ['Die Spur im Wasser', 'Was würdest du dir heute sagen?', ['Ich verstehe dich.', 'Da hat sich etwas verändert.', 'Ich weiß es noch nicht.'], [
    'Sag dir diesen Satz noch einmal so, wie du ihn einem guten Freund sagen würdest.',
    'Woran hast du es zuerst gemerkt? Wenn du magst, halte genau diesen Unterschied im Spiegel fest.',
    'Dann lassen wir die Frage offen. Auch morgen ist noch Platz für eine Antwort.']],
  7: ['Die Sekunde davor', 'Ich bin der Magier. Was kam bei der Bitte um Hilfe zuerst?', ['Ein schnelles Ja', 'Ein Ziehen im Bauch', 'Ein Blick in den Kalender'], [
    'Vielleicht war es ein ehrliches Ja. Lass beim nächsten Mal einen Atemzug Platz, um das herauszufinden.',
    'Dein Körper war schneller als die Worte. Was wollte er dir sagen?',
    'Für die Zeit hast du nachgesehen. Wie sieht es mit deiner Kraft aus?']],
  8: ['Der erste Gedanke', 'Erinnere dich an den ersten Schluck heute Morgen. Welcher Gedanke war schon da?', ['Was ich schaffen muss', 'Was gestern war', 'Was ich gerade brauche'], [
    'Deine Aufgaben waren schon wach. Was würde sich ändern, wenn du vor der ersten Aufgabe kurz nach dir schaust?',
    'Etwas von gestern ist mit aufgewacht. Welches Wort dafür möchtest du im Spiegel festhalten?',
    'Du hast dein Bedürfnis gehört. Was wäre heute die kleinste Antwort darauf?']],
  9: ['Der Griff', 'Wann greifst du zum Handy? Vermute es morgens. Schau abends zurück. Was kam unmittelbar davor?', ['Warten', 'Eine schwierige Aufgabe', 'Eine Nachricht'], [
    'Lass das Handy beim nächsten Warten einen Atemzug länger liegen. Dann entscheide neu.',
    'Was wäre der kleinste Anfang für diese Aufgabe? Probiere ihn aus, bevor du das Handy entsperrst.',
    'Der Ton verlangt eine Reaktion. Wann möchtest du wirklich antworten?']],
  10: ['Die innere Stimme', 'Erinnere dich an ein kleines Missgeschick. Welcher Satz kam dir zuerst?', ['Typisch ich.', 'Ich muss das sofort lösen.', 'Das kann passieren.'], [
    'Ein Fehler ist ein Ereignis. Wie würdest du ihn beschreiben, ohne ein Urteil über dich daraus zu machen?',
    'Was wäre ein hilfreicher nächster Schritt, wenn du dir eine Minute Zeit lässt?',
    'Behalte diesen Ton. Wie würde er klingen, wenn dir etwas wirklich wichtig ist?']],
  11: ['Die alte Regel', 'Welchen Satz kennst du von früher? Achte darauf, wann er heute auftaucht.', ['Erst die Arbeit.', 'Enttäusch niemanden.', 'Mach es allein.'], [
    'Wann hilft dir dieser Satz? Und wann verschiebt er die Pause, die du längst brauchst?',
    'Wessen Enttäuschung versuchst du gerade zu vermeiden? Zähl dich selbst mit.',
    'Vielleicht hat dir das einmal Mut gemacht. Wen könntest du heute um eine kleine Hilfe bitten?']],
  12: ['Eine Antwort mit Luft', 'Jemand fragt, ob du einspringen kannst. Welchen Satz willst du heute ausprobieren?', ['Ich schaue nach.', 'Ich kann eine Stunde.', 'Heute geht es nicht.'], [
    'Sag gleich dazu, wann du dich meldest. Dann hast du Zeit und dein Gegenüber weiß Bescheid.',
    'Dein Angebot hat eine klare Grenze. Wie fühlt es sich an, sie laut auszusprechen?',
    'Lass den Satz einen Moment stehen. Was passiert, wenn du keine Erklärung hinterherschickst?']],
  13: ['Ein freier Platz', 'Heute darf etwas liegen bleiben. Was nimmst du aus diesen Tagen mit?', ['Einen Atemzug Zeit', 'Einen freundlicheren Ton', 'Eine klare Grenze'], [
    'Bevor du das nächste Mal antwortest, spür deine Füße wie damals an der Tür.',
    'Wenn du dich morgen verurteilst, sprich einen Satz lang wie mit einem Freund.',
    'Erinnere dich beim nächsten Ja daran, wie viel du wirklich anbieten kannst.']],
};

const english: Record<number, Scene> = {
  0: ['The mirror', 'What do you need right now?', ['Rest', 'Connection', 'Movement'], [
    'Let today end quietly. Leave your phone where it is for a little while.',
    'Who would you like to sit across from? Maybe send them a simple “Thinking of you.”',
    'Stand up for a moment. Feel your weight shift as you take the first step.']],
  1: ['At the threshold', 'What did you notice as you paused?', ['I felt tense.', 'Things got quieter.', 'Nothing, really.'], [
    'You noticed the tension. Can you let it be there for a moment without trying to change it?',
    'Where exactly did it get quieter? Listen there again next time.',
    'Thank you for being honest. Next time, just feel the door handle in your hand.']],
  4: ['The quiet shore', 'What did you hear first?', ['The world outside', 'My breath', 'My thoughts'], [
    'Which sound was furthest away? Let it reach you again.',
    'Your breath was there before you listened. Stay with it a moment longer.',
    'Sometimes our thoughts are the loudest sound. What does the room sound like between two thoughts?']],
  5: ['Ripples', 'What would you say to yourself today?', ['I understand.', 'Something has changed.', 'I don’t know yet.'], [
    'Say it again the way you would to a good friend.',
    'What did you notice first? You could capture that difference in the mirror.',
    'Let’s leave the question open. There’s room for an answer tomorrow.']],
  7: ['The moment before', 'I’m the Magician. When your friend asked for help, what came first?', ['A quick yes', 'A knot in my stomach', 'A look at my calendar'], [
    'Maybe it was a genuine yes. Next time, give yourself a breath to find out.',
    'Your body was quicker than words. What was it trying to tell you?',
    'You checked your time. How about your energy?']],
  8: ['The first thought', 'Remember your first sip this morning. What thought was already there?', ['What I have to do', 'What happened yesterday', 'What I need right now'], [
    'Your tasks were already awake. What might change if you checked in with yourself before the first task?',
    'Something from yesterday woke up with you. What word for it would you like to keep in the mirror?',
    'You heard your need. What is the smallest way you could meet it today?']],
  9: ['The reach', 'When will you reach for your phone? Guess in the morning. Look back tonight. What came just before it?', ['Waiting', 'A hard task', 'A message'], [
    'Next time you wait, leave your phone alone for one more breath. Then choose.',
    'What is the smallest way to begin that task? Try it before you unlock your phone.',
    'The sound asks for a reaction. When do you actually want to reply?']],
  10: ['The inner voice', 'Think of a small mistake. What did you say to yourself first?', ['Typical me.', 'I have to fix it now.', 'It happens.'], [
    'A mistake is an event. How would you describe it without judging yourself?',
    'What would help if you gave yourself a minute first?',
    'Keep that tone. How would it sound when something really matters to you?']],
  11: ['The old rule', 'Which familiar line did you grow up with? Notice when it shows up today.', ['Work comes first.', 'Don’t let anyone down.', 'Do it alone.'], [
    'When does that help? When does it postpone a break you already need?',
    'Whose disappointment are you trying to avoid? Count yourself in too.',
    'Maybe that once gave you courage. Who could you ask for a little help today?']],
  12: ['Room to answer', 'Someone asks you to cover for them. Which reply will you try today?', ['Let me check.', 'I can give you an hour.', 'I can’t today.'], [
    'Tell them when you’ll get back to them. You get time and they know what to expect.',
    'Your offer has a clear boundary. How does it feel to say it aloud?',
    'Let that sentence stand. What happens when you leave out the explanation?']],
  13: ['An open space', 'Something can wait today. What will you take with you?', ['A breath of time', 'A kinder voice', 'A clear boundary'], [
    'Before you answer next time, feel your feet like you did at the door.',
    'When you judge yourself tomorrow, speak like a friend for one sentence.',
    'Before your next yes, remember how much you really have to give.']],
};

export function dialogue(lang: Language, lake: Lake, day: number) {
  const scenes = lang === 'de' ? german : english;
  const scene = scenes[day];
  const choice = lake.answers?.[day];
  const echo = (index: number) => {
    const n = lake.answers?.[index];
    return n === undefined ? undefined : scenes[index]?.[2][n];
  };
  const last = ({9:8, 12:11, 13:12} as Record<number, number>)[day];
  return { scene, reply: choice === undefined ? undefined : scene?.[3][choice],
    memory: last === undefined ? undefined : echo(last),
    pattern: [9, 11, 12].filter(i => i <= day && echo(i)).map(i => ({ day: i, text: echo(i) })) };
}

export const guideWords = {
  de: {
    memory: 'Du hast gewählt', remember: 'Am See hast du auf die Bitte deines Freundes geantwortet',
    intro: 'Ein Freund fragt, ob du morgen beim Umzug helfen kannst.',
    later: 'Für heute reicht es', air: 'Auf der Höhe', leave: 'Bis bald, Magier',
    farewell: 'Ich bleibe hier oben. Morgen fragt dich der König, wofür du deine Zeit einsetzen willst.',
    handoff: 'Morgen geht es mit dem Magier weiter.', tomorrow: 'Der König',
    path: 'Meine Muster', labels: ['Auslöser', 'Alte Regel', 'Neue Antwort'],
    repeat: 'Was davon möchtest du morgen wiederholen?',
    saved: 'Für einen vollen Tag reicht auch', link: 'Das ist dein Zeichen für',

    name: 'Geführte Reise', subtitle: 'Zwei Wochen mit dem Liebenden und dem Magier',
  },
  en: {
    memory: 'You chose', remember: 'By the lake, you answered your friend’s request with',
    intro: 'A friend asks for help moving tomorrow.',
    later: 'That’s enough for today', air: 'On the ridge', leave: 'See you, Magician',
    farewell: 'I’ll stay up here. Tomorrow the King will ask what you want to make time for.',
    handoff: 'The Magician joins you tomorrow.', tomorrow: 'The King',
    path: 'My patterns', labels: ['Trigger', 'Old rule', 'New answer'],
    repeat: 'Which part would you like to repeat tomorrow?',
    saved: 'On a busy day this counts too', link: 'That’s your cue for',

    name: 'Guided journey', subtitle: 'Two weeks with the Lover and the Magician',
  }
};

// A missing response is a valid path, including after a pause or upgrade.
export function followUp(lang: Language, lake: Lake, day: number) {
  const de = lang === 'de';
  const need = lake.answers?.[0];
  const sound = lake.answers?.[4];
  if (day === 1 && need !== undefined) return (de ? [
    'Ich bin der Liebende. Du hast dir Ruhe gewünscht. Vor der nächsten Tür gehört ein Atemzug nur dir. Spür deine Füße.',
    'Ich bin der Liebende. Du hast dir Nähe gewünscht. Bevor du heute jemandem begegnest, spür kurz deine Füße. Wie kommst du an?',
    'Ich bin der Liebende. Spür auf dem Weg zur Tür, wie dein Gewicht von Fuß zu Fuß wandert. Halte an der Schwelle kurz inne.'
  ] : [
    'I’m the Lover. You wanted rest. Before the next door, take one breath for yourself. Feel your feet.',
    'I’m the Lover. You wanted connection. Feel your feet before you meet someone today. How do you arrive?',
    'I’m the Lover. Feel your weight move from foot to foot on the way to the door. Pause at the threshold.'
  ])[need];
  if (day === 5 && sound !== undefined) return (de ? [
    'Zuletzt hast du nach draußen gelauscht. Lies heute deine ersten Worte am See. Was hörst du zwischen den Zeilen?',
    'Nimm dir wie zuletzt einen Atemzug. Was möchtest du dem Menschen sagen, der am ersten Tag hier saß?',
    'Zuletzt waren deine Gedanken laut. Wenn du heute auf deine ersten Worte zurückblickst, wie klingt deine Stimme dabei?'
  ] : [
    'You listened to the world outside. Read your first words by the lake. What do you hear between the lines?',
    'Take a breath like last time. What would you like to tell the person who sat here on day one?',
    'You heard your thoughts first. When you revisit your first words, what tone do you hear?'
  ])[sound];
  if (day === 7 && lake.choice !== undefined) return (de ? [
    'Ich bin der Magier. Du hattest Kraft zum Helfen. Lass uns einen Schritt zurückgehen. Was kam vor deinem Ja?',
    'Ich bin der Magier. Du warst noch unsicher. Wenn wir diesen Moment anhalten, was bemerkst du zuerst?',
    'Ich bin der Magier. Du hast gemerkt, dass du Ruhe brauchst. Was war dein allererster Impuls, als die Bitte kam?'
  ] : [
    'I’m the Magician. You had energy to help. Let’s rewind. What came before your yes?',
    'I’m the Magician. You weren’t sure yet. If we pause that moment, what do you notice first?',
    'I’m the Magician. You noticed you needed rest. What was your very first impulse when your friend asked?'
  ])[lake.choice];
}
