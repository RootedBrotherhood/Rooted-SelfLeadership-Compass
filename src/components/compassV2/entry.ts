// Stable public references. A link contains a prompt key, never the visitor's words.
export const prompts = {
  pause: ['Was würde dir gerade guttun?', 'Was spürst du jetzt?', 1],
  hand: ['Wonach greifst du, wenn du kurz warten musst?', 'Wann möchtest du dir das nächste Mal einen solchen Moment lassen?', 6],
  naehe: ['Was würdest du gern in Ruhe aussprechen?', 'Was hast du gehört, als du es laut gesagt hast?', 9],
  wahl: ['Welche Entscheidung möchtest du selbst treffen?', 'Welchen Teil der Entscheidung möchtest du bei dir behalten?', 2],
  baum0: ['Was spüre ich gerade?', 'Ist die Empfindung gleich geblieben?', 0],
  baum1: ['Was wiederholt sich bei mir?', 'Woran würdest du es das nächste Mal früher merken?', 4],
  baum2: ['Was ist mir heute wichtig?', 'Wann möchtest du dir wieder Zeit dafür nehmen?', 2],
  tag1: ['Wie geht es dir gerade wirklich?', 'Was sagt dir dieses eine Wort?', 0],
  tag8: ['Was macht deine Hand, wenn du warten musst?', 'Was hast du zuerst bemerkt?', 6],
  tag15: ['Wann hast du zuletzt „Schon gut“ gesagt und etwas anderes gemeint?', 'Was davon möchtest du aussprechen?', 9],
  tag22: ['Welche Verabredung mit dir verschiebst du immer wieder?', 'Wie war der Anfang für dich?', 3],
  tag30: ['Was möchtest du in einer gewöhnlichen Woche behalten?', 'Woran wirst du dich in einer Woche erinnern?', 4],
} as const;

export type Entry = { key: keyof typeof prompts; follow: boolean; hash: string; transfer: boolean };
export function readEntry(loc: Pick<Location,'hash'|'pathname'|'search'> = location): Entry | null {
  const params = new URLSearchParams(loc.search);
  if (loc.pathname !== '/app' || params.has('code') || params.has('error') || params.get('classic') === '1') return null;
  const match = /^#spiegel\/([a-z0-9]+)(\/danach)?(\/text\/[a-f0-9]{32})?$/.exec(loc.hash);
  if (!match || !Object.prototype.hasOwnProperty.call(prompts, match[1])) return null;
  return {key: match[1] as Entry['key'], follow: !!match[2], hash: loc.hash, transfer: !!match[3]};
}

export function wantsIntro() {
  const p = new URLSearchParams(location.search);
  return location.pathname === '/app' && !p.has('code') && !p.has('error') && p.get('classic') !== '1' &&
    (location.hash === '#anfang' || location.hash === '#einfuehrung');
}
const guestKey = 'rooted.compass.guestStart';
export function resumesGuest() {
  try {
    const p = new URLSearchParams(location.search);
    return location.pathname === '/app' && !location.hash && !p.has('code') && !p.has('error') && p.get('classic') !== '1'
      && localStorage.getItem(guestKey) === '1';
  } catch { return false; }
}
export function keepGuest() {
  try { localStorage.setItem(guestKey,'1'); } catch { /* session only */ }
}

const senders = ['https://lasselaube.com','https://www.lasselaube.com'];
export function isDraft(event: MessageEvent, source: Window, entry: Entry) {
  return entry.transfer && senders.includes(event.origin) && event.source === source && event.data?.type === 'rc-draft' &&
    event.data.hash === entry.hash && typeof event.data.draft === 'string' &&
    event.data.draft.length <= 240 && !!event.data.draft.trim();
}

export function receiveDraft(entry: Entry, accept: (draft:string|null)=>void) {
  const source = window.opener as Window | null;
  if (!source) { accept(null); return; }
  const dispose = () => {
    window.removeEventListener('message', receive);
    window.clearTimeout(timer);
  };
  function receive(event: MessageEvent) {
    if (!source || !isDraft(event,source,entry)) return;
    dispose();
    accept(event.data.draft);
    source.postMessage({type:'rc-received',hash:entry.hash},event.origin);
    window.opener = null;
  }
  const timer = window.setTimeout(() => { dispose(); accept(null); window.opener=null; }, 6500);
  window.addEventListener('message',receive);
  for (const origin of senders) source.postMessage({type:'rc-ready',hash:entry.hash},origin);
  return dispose;
}
