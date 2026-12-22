// @vitest-environment jsdom
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { beforeEach, afterEach, expect, it, vi } from 'vitest';
import { App } from './App';
import { baseState, habit } from './test/fixtures';
import { getLocalDateString, shiftDateString } from './utils/date';
import { extrasKey, loadExtras, visitFor } from './components/compassV2/model';
import type { RootedState } from './types';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
vi.stubGlobal('scrollTo', vi.fn());
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () { this.open = false; };

const date = getLocalDateString();
const before = shiftDateString(date, -1);
const saved = (): RootedState => JSON.parse(localStorage.getItem('rooted_state_v1')!);
let root: Root;

async function mount(initialLanguage?: "de"|"en") {
  const container = document.createElement('div');
  document.body.append(container);
  root = createRoot(container);
  await act(async () => { root.render(<App initialLanguage={initialLanguage}/>); await vi.dynamicImportSettled(); });
  await act(async () => { await vi.dynamicImportSettled(); });
}

async function click(label: string) {
  const scope = document.querySelector('dialog[open]') || document;
  const buttons = [...scope.querySelectorAll('button')];
  const target = buttons.find(b => b.getAttribute('aria-label') === label || b.textContent?.trim() === label)
    || buttons.find(b => b.textContent?.includes(label));
  expect(target, 'Missing button ' + label + ' in ' + scope.querySelector('h2')?.textContent).toBeDefined();
  await act(async () => { target!.click(); });
  await act(async () => { await vi.dynamicImportSettled(); });
}

function fill(name: string, value: string) {
  document.querySelector<HTMLInputElement>('dialog [name="' + name + '"]')!.value = value;
}

beforeEach(async () => {
  localStorage.clear();
  window.history.replaceState({}, '', '/app?classic=1');
  const data = baseState({
    hasCompletedOnboarding: true, hasSeenAccountPrompt: true,
    seenGuides: { today: true, habits: true, book: true, tree: true },
    habits: [habit({
      id: 'existing', title: 'Tee aufgießen', smallVersion: 'Wasser kochen',
      linkedSkillIds: ['skill-grounding', 'skill-selfcare'], completedDates: [before],
      steps: [{ id: 'a', title: 'Kanne füllen', order: 0 }, { id: 'b', title: 'Aufbrühen', order: 1 }],
      stepCompletions: { [date]: ['a'] },
    })],
    checkIns: { [date]: { date, presentAndNeeded: 'Luft', keyStep: 'Zeit lassen', gratitude: 'Ruhe', updatedAt: date } },
    reviews: { [date]: { date, whatObserved: 'Alt', whatHelped: 'Musik', whatCouldBeEasier: 'Pausen', updatedAt: date } },
    todos: [{ id: 'work', text: 'Ein Paket abholen', createdOn: before, done: false }],
  });
  localStorage.setItem('rooted_state_v1', JSON.stringify(data));
  await mount();
});

afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
  localStorage.clear();
});

it('switches in the real app and preserves partial history, mini, upgrade, XP and undo', async () => {
  const original = saved();
  await click('Zu Rooted V2 wechseln');
  expect(document.querySelector('h1')?.textContent).toContain('Wie geht es dir');
  expect(saved()).toEqual(original);
  await click('Heute');
  expect(document.body.textContent).toContain('Zeit lassen');
  await click('Meine Routinen');
  await click('Tee aufgießen');
  await click('Mini-Version erledigt');
  expect(saved().habits[0].miniCompletedDates).toEqual([date]);
  await click('Schließen');
  await act(async () => root.unmount());
  window.history.replaceState({}, '', '/app?classic=1');
  await mount();
  expect(document.querySelector('.rc2')).toBeNull();
  expect(document.body.textContent).toContain('Tee aufgießen');
  await click('V2');
  await click('Heute');
  await click('Meine Routinen');
  await click('Tee aufgießen');
  await click('Ganze Version eintragen');
  const upgraded = saved();
  expect(upgraded.version).toBe(1);
  expect(upgraded.habits).toHaveLength(1);
  expect(upgraded.habits[0].completedDates).toEqual([before, date]);
  expect(upgraded.habits[0].miniCompletedDates).toEqual([]);
  expect(upgraded.habits[0].stepCompletions?.[date]).toEqual(['a', 'b']);
  expect(upgraded.resetSettings?.awardedHabitXp?.[date + ':existing']).toBe(5);
  await click('Eintrag zurücknehmen');
  expect(saved().habits[0].completedDates).toEqual([before]);
  await click('Kanne füllen');
  await click('Aufbrühen');
  expect(saved().habits[0].completedDates).toEqual([before, date]);
  expect(saved().resetSettings?.awardedHabitXp?.[date + ':existing']).toBe(5);
  await click('Schließen');
  window.history.replaceState({}, '', '/app?classic=1');
  await act(async () => root.unmount());
  await mount();
  expect(document.querySelector('.rc2')).toBeNull();
  expect(saved().habits[0].completedDates).toEqual([before, date]);
});

it('uses shared check-ins, reviews and todos, keeping free mirror notes outside the sync payload', async () => {
  await click('V2');
  await click('Gedanken festhalten');
  fill('text', 'V2-Testnotiz');
  await click('Im Tagebuch speichern');
  expect(JSON.stringify(saved())).not.toContain('V2-Testnotiz');
  expect(loadExtras(extrasKey()).data.notes[0].text).toBe('V2-Testnotiz');
  expect(loadExtras(extrasKey('other')).data.notes).toHaveLength(0);
  await click('Heute');
  await click('Ankommen');
  await click('Wenig');
  fill('step', 'Kurz ans Fenster');
  await click('Check-in speichern');
  expect(saved().checkIns[date]).toMatchObject({ energyLevel: 'low', gratitude: 'Ruhe', keyStep: 'Kurz ans Fenster' });
  await click('Tagesplan');
  await click('Ein Paket abholen');
  expect(saved().todos?.[0].done).toBe(true);
  await click('Schließen');
  await click('Abendrückblick');
  fill('text', 'Neu');
  await click('Rückblick speichern');
  expect(saved().reviews[date]).toMatchObject({ whatObserved: 'Neu', whatHelped: 'Musik', whatCouldBeEasier: 'Pausen' });
  await act(async () => root.unmount());
  await mount();
  expect(document.querySelector('.rc2')).toBeTruthy();
  await click('Mein Tagebuch');
  expect(document.body.textContent).toContain('V2-Testnotiz');
});

it('keeps journey, stories, character and mock voice rooms separate from the reset', async () => {
  const original = saved();
  await click('V2');
  await click('Kompass');
  expect([...document.querySelectorAll('.seedZones button span')].map(e=>e.textContent)).toEqual(['Wurzeln','Stamm','Krone']);
  await click('Verlauf und Routinen');
  expect(document.querySelector('dialog')?.textContent).toContain('Tee aufgießen');
  await click('Schließen');
  await click('Profil und Einstellungen');
  await click('Deine Reise');
  await click('Nächste Woche');
  await click('Tag 12');
  await click('Diesen Tag wählen');
  await click('Erledigt');
  await click('Fertig');
  await click('Der freie Samstag');
  await click('Den eigenen Plan prüfen');
  await click('Im Alltag ausprobieren');
  await click('Erledigt');
  await click('Es ist noch offen');
  await click('Siegel entdeckt');
  await click('Siegel');
  await click('Zum Lagerfeuer');
  await click('Kreis auswählen');
  await click('Stumm beitreten');
  await click('Mikro aus');
  await click('Verlassen');
  const extras = loadExtras(extrasKey()).data;
  expect(extras.figure.prop).toBe(2);
  expect(visitFor(extras, shiftDateString(date, 5)).station).toBe(12);
  expect(saved()).toEqual(original);
});


it('shows changes from V1 in V2 and preserves history and skill links on a title edit', async () => {
  const button = document.querySelector('[aria-label="Ein Paket abholen"]')?.closest('li')?.querySelector('button');
  expect(button).toBeTruthy();
  await act(async () => button!.click());
  const original = saved().habits[0];
  await click('V2');
  await click('Heute');
  await click('Tagesplan');
  expect(document.querySelector('dialog')?.textContent).toContain('Ein Paket abholenErledigt');
  await click('Ein Paket abholen');
  await click('Schließen');
  await click('Meine Routinen');
  await click('Tee aufgießen');
  await click('Bearbeiten');
  fill('title', 'Morgentee');
  await click('Routine speichern');
  const current = saved().habits[0];
  expect(current).toEqual({ ...original, title: 'Morgentee', updatedAt: current.updatedAt });
  await click('Schließen');
  await act(async () => root.unmount());
  window.history.replaceState({}, '', '/app?classic=1');
  await mount();
  expect(document.body.textContent).toContain('Morgentee');
  expect(saved().todos?.[0].done).toBe(false);
});

it('can return to classic settings through a deep link even when V2 was remembered', async () => {
  await click('V2');
  await act(async () => root.unmount());
  window.history.replaceState({}, '', '/app?classic=1&activeTab=settings');
  await mount();
  expect(document.querySelector('.rc2')).toBeNull();
  expect(document.querySelector('[aria-label="Zu Rooted V2 wechseln"]')).toBeTruthy();
});

it('opens V2 by default, records daily practice in place and shows its connections in Insights', async () => {
  await act(async () => root.unmount());
  window.history.replaceState({}, '', '/app');
  await mount();
  expect([...document.querySelectorAll('.rc2 nav button')].map(b => b.textContent)).toEqual(['Spiegel', 'Heute', 'Kompass', 'Lernen', 'Kreis']);
  await click('Heute');
  await click('Abhaken · Tee aufgießen');
  await click('Abhaken · Ein Paket abholen');
  expect(saved().todos?.[0].done).toBe(true);
  expect(saved().habits[0].completedDates).toEqual([before, date]);
  await click('Insights');
  expect(document.querySelector('.numbers')?.textContent).toContain('2Übungen2Übungstage');
  await click('30 Tage');
  expect(document.querySelectorAll('.calendar button')).toHaveLength(30);
  await click('Fähigkeit');
  expect(document.querySelector('.stats')?.textContent).toContain('Innere Verwurzelung');
  await click('Innere Verwurzelung');
  expect(document.querySelector('.seedZones [aria-pressed=true] span')?.textContent).toBe('Wurzeln');
  expect(document.querySelector('#rc2-detail h2')?.textContent).toBe('Innere Verwurzelung');
});

it('moves through four elemental weeks, brings them together in presence and returns to day one', async () => {
  await click('V2');
  await click('Profil und Einstellungen');
  await click('Deine Reise');
  for (const chapter of ['Liebender · Wasser', 'Magier · Luft', 'König · Erde', 'Krieger · Feuer']) {
    expect(document.querySelector('.chapterTitle')?.textContent).toBe(chapter);
    expect(document.querySelectorAll('.stations button')).toHaveLength(7);
    await click(chapter.startsWith('Krieger') ? 'Zur Präsenz' : 'Nächste Woche');
  }
  expect(document.querySelector('.chapterTitle')?.textContent).toContain('Präsenz');
  expect(document.querySelectorAll('.stations button')).toHaveLength(2);
  await click('Tag 29');
  await click('Zur Ruhe kommen');
  expect(document.querySelector('dialog[data-kind=presence]')).toBeTruthy();
  await click('Schließen');
  await click('Tag 30');
  expect(document.querySelector('.journey')?.textContent).toContain('gewöhnlichen Woche');
  await click('Zur ersten Woche');
  expect(document.querySelector('.stations button[aria-pressed=true]')?.getAttribute('aria-label')).toBe('Tag 1');
});

it('updates the chosen day after setting a shared start date and can pin a landscape', async () => {
  await click('V2');
  await click('Profil und Einstellungen');
  await click('Deine Reise');
  await click('Gemeinsam starten');
  const start = shiftDateString(date, -7);
  fill('start', start);
  await click('Starttag übernehmen');
  expect(document.querySelector('.stations button[aria-pressed=true]')?.getAttribute('aria-label')).toBe('Tag 8');
  expect(loadExtras(extrasKey()).data.start).toBe(start);
  expect(document.querySelector('.rc2')?.getAttribute('data-land')).toBe('2');
  await click('Profil und Einstellungen');
  await click('Landschaft');
  await click('Sommerwiese');
  expect(loadExtras(extrasKey()).data.landscape).toBe(1);
  expect(document.querySelector('.rc2')?.getAttribute('data-land')).toBe('1');
});

it('can book and release a local seat without writing to the sync payload', async () => {
  const previous = saved();
  await click('V2');
  await click('Kreis');
  await click('Platz am Feuer');
  await act(async () => document.querySelectorAll<HTMLButtonElement>('.fireDates button')[1].click());
  const rounds = [...document.querySelectorAll('.fireRound')];
  expect(rounds.map(r => r.querySelector('.roundName')?.textContent)).toEqual(['Morgenkreis','Abendkreis']);
  expect(rounds[0].textContent).toContain('08:00–08:30');
  expect(rounds[1].textContent).toContain('20:00–20:30');
  await click('Platz reservieren');
  expect(loadExtras(extrasKey()).data.meetings?.booked).toHaveLength(1);
  await click('Platz freigeben');
  expect(loadExtras(extrasKey()).data.meetings?.booked).toHaveLength(0);
  expect(saved()).toEqual(previous);
});

it('pauses and exits guided presence without crediting unfinished minutes', async () => {
  await click('V2');
  await click('Präsenz');
  await click('3 Min.');
  await click('Zur Ruhe kommen');
  await click('Anhalten');
  expect(document.querySelector('.timer')?.textContent).toBe('3:00');
  await click('Weiter');
  await click('Beenden');
  expect(document.querySelector('dialog')).toBeNull();
  expect(loadExtras(extrasKey()).data.presence).toBeUndefined();
});

it('connects a new routine to an existing skill and a new value through the shared data model', async () => {
  await click('V2');
  await click('Heute');
  await click('Routine hinzufügen');
  fill('title', 'Still werden');
  fill('value', 'Verbundenheit');
  await click('Innere Verwurzelung');
  await click('Routine speichern');
  const current = saved();
  expect(current.habits.find(h => h.title === 'Still werden')).toMatchObject({
    linkedSkillIds: ['skill-grounding'], linkedValueIds: ['Verbundenheit'],
  });
  expect(current.identity.values).toContain('Verbundenheit');
  await click('Schließen');
  await click('Abhaken · Still werden');
  await click('Insights');
  await click('Wert');
  expect(document.querySelector('.stats')?.textContent).toContain('VerbundenheitStill werden1×');
});

it('keeps app music and presence preferences separate and pauses playback for presence', async () => {
  const events: string[] = [];
  class AudioStub {
    src = '';
    play() { events.push('play'); return Promise.resolve(); }
    pause() { events.push('pause'); }
    load() {}
    removeAttribute() {}
  }
  const real = window.Audio;
  window.Audio = AudioStub as unknown as typeof Audio;
  try {
    await click('V2');
    const original = saved();
    await click('Profil und Einstellungen');
    expect(document.querySelector('dialog canvas.sprite')).toBeTruthy();
    await click('Hintergrundmusik');
    await click('Erstes Licht');
    expect(events).toEqual(['play']);
    await click('Schließen');
    await click('Präsenz');
    expect(events[events.length - 1]).toBe('pause');
    await click('30 Min.');
    await click('Ohne Impulse');
    await click('Musik und Lautstärke');
    await click('Weite');
    await click('Übernehmen');
    expect(events[events.length - 1]).toBe('pause');
    await click('Zur Ruhe kommen');
    expect(document.querySelector('.timer')?.textContent).toBe('30:00');
    expect(document.querySelector('dialog blockquote')).toBeNull();
    await click('Anhalten');
    expect(events[events.length - 1]).toBe('pause');
    await click('Beenden');
    expect(events[events.length - 1]).toBe('play');
    const data = loadExtras(extrasKey()).data;
    expect(data.music?.track).toBe(1);
    expect(data.meditation).toMatchObject({ minutes: 30, guided: false, track: 2 });
    expect(saved()).toEqual(original);
    await click('Musik pausieren');
  } finally { window.Audio = real; }
});

it('accepts custom minutes and rejects zero, fractions and out-of-range durations', async () => {
  await click('V2');
  await click('Präsenz');
  const input = document.querySelector<HTMLInputElement>('dialog input[type=number]')!;
  const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!;
  function changeDuration(value: string) {
    act(() => {
      setter.call(input, value);
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
  }
  for (const value of ['', '0', '2.5', '181']) {
    changeDuration(value);
    expect(document.querySelector('dialog .primary')?.hasAttribute('disabled')).toBe(true);
  }
  changeDuration('17');
  await click('Zur Ruhe kommen');
  expect(document.querySelector('.timer')?.textContent).toBe('17:00');
  await click('Beenden');
  await click('Präsenz');
  expect(document.querySelector<HTMLInputElement>('dialog input[type=number]')?.value).toBe('17');
});

it('shows the selected visitor, lets me switch circles and mute a single voice in the demo', async () => {
  await click('V2');
  await click('Kreis');
  await click('Ben · Person ansehen');
  expect(document.querySelector('dialog h2')?.textContent).toBe('Ben');
  await click('Kreis auswählen');
  await click('Stille am See');
  await click('Stumm beitreten');
  expect(document.querySelectorAll('.visitor')).toHaveLength(2);
  await click('Ben · Person ansehen');
  await click('Für mich stummschalten');
  await click('Ben · Person ansehen');
  await click('Wieder hören');
  await click('Anderen Kreis wählen');
  await click('Sonntagskreis');
  await click('Stumm beitreten');
  expect(document.querySelectorAll('.visitor')).toHaveLength(3);
});

it('credits a finished presence session once even after the tab was in the background', async () => {
  await click('V2');
  await click('Präsenz');
  await click('5 Min.');
  const now = Date.now();
  const clock = vi.spyOn(Date, 'now').mockReturnValue(now);
  try {
    await click('Zur Ruhe kommen');
    clock.mockReturnValue(now + 301000);
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(document.querySelector('dialog')?.textContent).toContain('Zurück in den Tag');
    await act(async () => { document.dispatchEvent(new Event('visibilitychange')); });
    expect(loadExtras(extrasKey()).data.presence?.[date]).toBe(5);
  } finally { clock.mockRestore(); }
});

it('groups eleven distinct illustrations by the visible tree and opens the corresponding skill', async () => {
  const initial = saved();
  await click('V2');
  await click('Kompass');
  await click('Alle Fähigkeiten');
  const sections = [...document.querySelectorAll('.skillList section')];
  expect(sections.map(s => s.getAttribute('aria-label'))).toEqual(['Wurzeln', 'Stamm', 'Krone']);
  expect(sections.map(s => s.querySelectorAll('.skillEmblem').length)).toEqual([2,4,5]);
  expect(new Set([...document.querySelectorAll('.skillEmblem')].map(e => e.innerHTML)).size).toBe(11);
  expect(sections[0].textContent).toContain('Selbstfürsorge');
  expect(sections[1].textContent).toContain('Wiederkommen');
  expect(sections[2].textContent).toContain('Klarheit der Werte');
  await click('Verbundenheit');
  expect(document.querySelector('#rc2-detail h2')?.textContent).toBe('Verbundenheit');
  await click('Baum zeigen');
  expect(document.querySelector('.seedZones [aria-pressed=true] span')?.textContent).toBe('Krone');
  expect(document.querySelector('#rc2-detail h2')?.textContent).toBe('Verbundenheit');
  expect(saved()).toEqual(initial);
});

it('keeps personal skill names and provides a distinct fallback motif in each zone', async () => {
  await act(async () => root.unmount());
  const customSkills = (['roots', 'trunk', 'crown'] as const).map((zone, i) => ({
    zone, title: 'Eigene Übung ' + i, id: 'my-skill-' + i, category: 'Persönlich', description: 'Mein Text',
    level: 1, progress: 0, unlocked: true, custom: true,
  }));
  localStorage.setItem('rooted_state_v1', JSON.stringify({ ...saved(), customSkills }));
  await mount();
  await click('V2');
  await click('Kompass');
  await click('Alle Fähigkeiten');
  const sections = [...document.querySelectorAll('.skillList section')];
  const art = sections.map((section, i) => {
    const row = [...section.querySelectorAll('button')].find(item => item.textContent?.includes(customSkills[i].title));
    expect(row).toBeDefined();
    return row?.querySelector('.skillEmblem')?.innerHTML;
  });
  expect(new Set(art).size).toBe(3);
  await click('Eigene Übung 1');
  expect(document.querySelector('#rc2-detail h2')?.textContent).toBe('Eigene Übung 1');
  expect(saved().customSkills).toEqual(customSkills);
});

it('keeps answers and bookmarks connected to the original question after a journey update', async () => {
  const data = loadExtras(extrasKey()).data;
  delete data.journeyEdition;
  data.notes = [{ question: 3, text: 'Den Wecker', date }];
  data.bookmarks = [3];
  localStorage.setItem(extrasKey(), JSON.stringify(data));
  await click('V2');
  await click('Profil und Einstellungen');
  await click('Tagebuch');
  await click('Den Wecker');
  expect(document.querySelector('dialog h2')?.textContent).toContain('Was greifst du morgens ganz automatisch?');
  const current = loadExtras(extrasKey()).data;
  expect(current.notes[0].question).toBe(current.bookmarks[0]);
  expect(current.journeyEdition).toBe(2);
});

it('switches the V2 interface and journey live, keeping the same notes, day and personal routines', async () => {
  await click('V2');
  await click('Gedanken festhalten');
  fill('text', 'Mein eigener Gedanke');
  await click('Im Tagebuch speichern');
  const previous = loadExtras(extrasKey()).data;
  await click('Profil und Einstellungen');
  await click('Switch to English');
  expect(document.querySelector<HTMLElement>('.rc2')?.lang).toBe('en');
  expect(saved().language).toBe('en');
  await click('Close');
  expect(document.querySelector('h1')?.textContent).toContain('How are you, really?');
  await click('Read my thoughts');
  expect(document.querySelector<HTMLTextAreaElement>('textarea')?.value).toBe('Mein eigener Gedanke');
  await click('Close');
  await click('Day 1 of 30');
  await click('Meet your guides');
  await click('Take a seat');
  expect(document.querySelector('dialog')?.textContent).toContain('The Lover');
  await click('Close');
  await click('Next week');
  expect(document.querySelector('.chapterTitle')?.textContent).toBe('Magician · Air');
  await click('Today');
  expect(document.body.textContent).toContain('Tee aufgießen');
  await click('Compass');
  expect(document.querySelector('.bud')?.getAttribute('aria-label')).toBe('Grounding');
  await click('Circle');
  await click('Seat by the fire');
  expect(document.querySelector('dialog')?.textContent).toContain('Evening circle');
  await click('Close');
  await click('Presence');
  expect(document.querySelector('dialog')?.textContent).toContain('Settle in');
  await click('Close');
  await click('Profile and settings');
  await click('Auf Deutsch wechseln');
  await click('Schließen');
  expect(saved().language).toBe('de');
  expect(loadExtras(extrasKey()).data).toEqual(previous);
});

it('shares only the feedback text and keeps it out of saved app data', async () => {
  const share = vi.fn().mockResolvedValue(undefined);
  const writeText = vi.fn().mockResolvedValue(undefined);
  const agent = navigator;
  vi.stubGlobal('navigator', Object.assign(Object.create(agent), { share, clipboard: { writeText } }));
  try {
    await click('Zu Rooted V2 wechseln');
    await click('Profil und Einstellungen');
    await click('Feedback geben');
    const field = document.querySelector<HTMLTextAreaElement>('dialog textarea')!;
    const set = Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!;
    act(() => {
      set.call(field, '  Mehr Musik  ');
      field.dispatchEvent(new Event('input', { bubbles: true }));
    });
    await click('App zum Teilen wählen');
    expect(share).toHaveBeenCalledWith({ title: 'Rooted', text: 'Mehr Musik' });
    await click('Text kopieren');
    expect(writeText).toHaveBeenCalledWith('Mehr Musik');
    expect(JSON.stringify(localStorage)).not.toContain('Mehr Musik');
  } finally {
    vi.stubGlobal('navigator', agent);
  }
});

it('opens a specific reflection without signing in and keeps the original title and guest journal on return',async()=>{
  await act(async()=>root.unmount());
  localStorage.clear();
  history.replaceState({},'','/app?lang=de#spiegel/pause');
  await mount('de');
  expect(document.querySelector('main h1')?.textContent).toBe('Was würde dir gerade guttun?');
  const box=document.querySelector('textarea')!;
  const setText=Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype,'value')!.set!;
  await act(async()=>{setText.call(box,'Nur als Test');box.dispatchEvent(new Event('input',{bubbles:true}));});
  expect(loadExtras(extrasKey()).data.notes).toHaveLength(0);
  await click('Im Tagebuch speichern');
  expect(loadExtras(extrasKey()).data.notes[0]).toMatchObject({text:'Nur als Test',prompt:'Was würde dir gerade guttun?'});
  expect(JSON.stringify(saved())).not.toContain('Nur als Test');
  expect(saved().hasCompletedOnboarding).toBeFalsy();
  expect(location.hash).toBe('');
  await act(async()=>root.unmount());
  await mount();
  expect(document.querySelector('.mirror')).toBeTruthy();
  await click('Mein Tagebuch');
  await click('Nur als Test');
  expect(document.querySelector('dialog h2')?.textContent).toBe('Was würde dir gerade guttun?');
});

it('links a lesson to a real routine only after confirmation and preserves the existing ones',async()=>{
  const existing=saved().habits.length;
  await click('V2');
  await click('Lernen');
  await click('Ausprobieren');
  await click('Weiter');
  await click('Am Körper');
  await click('Eine andere Frage');
  await click('Wählen');
  await click('Zurück');
  expect(document.querySelector('dialog')?.textContent).toContain('Spür kurz, wo du den Boden');
  await click('Übung abschließen');
  await click('Als Routine planen');
  expect(saved().habits).toHaveLength(existing);
  await click('Routine speichern');
  const added=saved().habits.find(h=>h.title==='Beim Hinsetzen kurz den Boden spüren');
  expect(added?.linkedSkillIds).toEqual(['skill-grounding']);
  expect(saved().habits).toHaveLength(existing+1);
  await click('Schließen');
  await click('Heute');
  await click('Abhaken · Beim Hinsetzen kurz den Boden spüren');
  expect(saved().habits.find(h=>h.id===added?.id)?.completedDates).toContain(date);
  await click('Kompass');
  expect(document.querySelector('#rc2-detail')?.textContent).toContain('Beim Hinsetzen kurz den Boden spüren');
});
