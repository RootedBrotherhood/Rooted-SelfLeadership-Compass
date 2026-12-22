// Excerpts from the seven existing public preview sections, verified against BOOK_CHAPTERS in tests.
// Keep the full text and remote audio out of the initial app bundle.
export const readings = [
  { id: 'prolog', part: 'Prolog', lesson: 0,
    quote: 'Stell dir einen Mann vor, der in einer liebevollen Beziehung zu sich selbst lebt.',
    bridge: 'Vielleicht erkennst du diese Art von Aufmerksamkeit leichter, wenn du zuerst an einen Menschen denkst, der dir nahesteht.' },
  { id: 'teil-1-einleitung', part: 'Teil I · Die verlorene Basis', lesson: 10,
    quote: 'In der Schule lernen wir Mathematik und Grammatik, aber kaum, was wir mit Angst oder Scham anfangen können.',
    bridge: 'Ein Anfang kann so klein sein wie ein einziges Wort für deine Stimmung.' },
  { id: 'kapitel-1', part: 'Kapitel 1 · Die vergessene Beziehung', lesson: 8,
    quote: 'Viele von uns gehen durchs Leben, ohne jemals bewusst in Beziehung zu sich selbst zu treten.',
    bridge: 'Erinnere dich einen Augenblick daran, wie es sich anfühlt, wenn dir jemand wirklich zuhört.' },
  { id: 'kapitel-2', part: 'Kapitel 2 · Warum wir den Kontakt zu uns verlieren', lesson: 1,
    quote: 'Viele wissen dann sehr genau, wie man durchhält – und kaum noch, wie Entspannung sich anfühlt.',
    bridge: 'Vielleicht wäre jetzt ein guter Moment für eine kleine Pause.' },
  { id: 'kapitel-3', part: 'Kapitel 3 · Die innere Architektur des Selbst', lesson: 0,
    quote: 'Wir können sehr viel über uns wissen und trotzdem kaum merken, was gerade in uns vorgeht.',
    bridge: 'Probier einmal aus, was du bemerkst, wenn du die Erklärung für einen Moment weglässt.' },
  { id: 'kapitel-4', part: 'Kapitel 4 · Warum dein Verstand dich schützen will', lesson: 6,
    quote: 'Die Pause war gerade erst da, und schon ist sie wieder beschäftigt.',
    bridge: 'In der nächsten Übung geht es um den Augenblick, bevor du nach etwas greifst.' },
  { id: 'kapitel-5', part: 'Kapitel 5 · Das Nervensystem hinter allem', lesson: 5,
    quote: 'Ein freier Abend und erlebte Erholung sind nicht dasselbe.',
    bridge: 'Ein Gedanke, der dich heute noch beschäftigt, kann der Anfang für deinen Tagesrückblick sein.' },
] as const;

export function bookEntry(loc: Pick<Location,'hash'|'pathname'|'search'> = location) {
  const params = new URLSearchParams(loc.search);
  if (loc.pathname !== '/app' || params.has('code') || params.has('error') ||
      params.get('classic') === '1' || params.get('lang') !== 'de') return null;
  if (loc.hash === '#buch') return 0;
  const index = readings.findIndex(item => loc.hash === '#buch/' + item.id);
  return index < 0 ? null : index;
}
