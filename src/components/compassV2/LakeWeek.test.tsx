// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { baseState } from '../../test/fixtures';
import { shiftDateString } from '../../utils/date';
import CompassV2 from './CompassV2';
import LakePreview from './AppPreview';
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () { this.open = false; };
import { dialogue, followUp } from './dialogue';
import { startLake } from './lake';
import { extrasKey, loadExtras, type Props } from './model';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
vi.stubGlobal('scrollTo', vi.fn());
const root = () => createRoot(document.body.appendChild(document.createElement('div')));
let app: ReturnType<typeof root>;
afterEach(() => {
  if (app) act(() => app.unmount());
  document.body.innerHTML = '';
  localStorage.clear();
  vi.useRealTimers();
});
function click(label: string) {
  const button = [...document.querySelectorAll('button')].find(b => b.ariaLabel === label || b.textContent?.includes(label));
  expect(button, label).toBeDefined();
  act(() => button!.click());
}
it('steps through the isolated week and leaves saved records alone', () => {
  const key = extrasKey();
  localStorage.setItem(key, 'untouched');
  app = root();
  act(() => app.render(<LakePreview/>));
  const next = () => click('Nächster Tag');
  click('Kreis');
  expect(document.querySelector('.night')).toBeTruthy();
  click('Rooted · zum Spiegel');
  click('Andere Frage');
  click('Gedanken festhalten');
  const field = document.querySelector('textarea')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, 'Im Moment müde');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  click('Ins Journal legen');
  click('Mein Journal');
  expect(document.body.textContent).toContain('Im Moment müde');
  click('Schließen');
  click('Reise');
  click('Nähe');
  expect(document.body.textContent).toContain('gegenübersitzen');
  next();
  click('Ich habe innegehalten');
  click('Eigentlich nichts.');
  expect(document.body.textContent).toContain('Türklinke');
  expect(document.body.textContent).toContain('Innere Verwurzelung');
  next();
  click('Ein Glas Wasser');
  next();
  click('Nach dem ersten Schluck');
  click('Mini');
  click('Rückgängig');
  next();
  expect(document.querySelector('button[aria-label="Mein Journal"]')).toBeTruthy();
  click('Ich habe zugehört');
  next();
  expect(document.body.textContent).not.toContain('Im Moment müde');
  click('Ersten Eintrag');
  expect(document.body.textContent).toContain('Im Moment müde');
  next();
  click('Meine Figur');
  expect(document.querySelector('.nameplate')).toBeTruthy();
  click('Reise');
  click('Ich brauche Ruhe');
  click('Bis bald');
  expect(document.querySelector('.guideSprite')).toBeNull();
  next();
  expect(document.body.textContent).toContain('Ich brauche Ruhe.');
  click('Ein Ziehen im Bauch');
  expect(document.body.textContent).toContain('Körper');
  next();
  click('Was gestern war');
  next();
  click('Eine schwierige Aufgabe');
  click('Meine Muster');
  expect(document.body.textContent).toContain('Eine schwierige Aufgabe');
  next();
  click('Typisch ich');
  next();
  click('Mach es allein');
  next();
  expect(document.body.textContent).toContain('Mach es allein');
  click('Ich kann eine Stunde');
  next();
  click('Eine klare Grenze');
  click('Meine Muster');
  expect(document.body.textContent).toContain('Ich kann eine Stunde');
  click('Bis bald');
  click('EN');
  expect(document.body.textContent).toContain('Open Compass');
  click('Restart');
  expect(document.querySelector('.mirror')).toBeTruthy();
  expect(localStorage.getItem(key)).toBe('untouched');
  expect(localStorage.length).toBe(1);
});

it('advances once per active date and writes to the actual Compass callbacks', () => {
  vi.useFakeTimers();
  const today = '2026-03-25';
  const date = (n: number) => vi.setSystemTime(new Date(shiftDateString(today,n)+'T12:00:00'));
  const props: Props = { newUser: true, state: baseState({ habits: [], language: 'de' }),
    userId: 'lake', tree: [], onEditHabit: vi.fn(), onToggleHabit: vi.fn(), onToggleMini: vi.fn(),
    onSaveHabit: vi.fn(), onLanguage: vi.fn(), onAccount: vi.fn(), onValues: vi.fn(), onToggleItem: vi.fn(),
    onUpdateTodo: vi.fn(), onToggleTodo: vi.fn(), onAddTodo: vi.fn(), onToggleStep: vi.fn(), onCheckIn: vi.fn(), onReview: vi.fn() };
  const show = (n: number) => {
    date(n);
    act(() => app.render(<CompassV2 {...props} key={n}/>));
    if (n < 17) click('Reise');
  };
  app = root();
  show(0);
  click('Still beantworten');
  show(4);
  click('Ich habe innegehalten');
  click('Eigentlich nichts.');
  expect(document.body.textContent).toContain('Türklinke');
  expect(loadExtras(extrasKey('lake')).data.visits[shiftDateString(today,4)].logs).toHaveLength(1);
  show(5);
  click('Eine Minute');
  const h = vi.mocked(props.onSaveHabit).mock.calls[0][0];
  expect(h.smallVersion).toBe('Ein Atemzug');
  props.state.habits = [h as typeof props.state.habits[number]];
  show(6);
  click('Nach dem Zähneputzen');
  expect(props.onEditHabit).toHaveBeenCalledWith(h.id, { anchorMoment: 'Nach dem Zähneputzen' });
  click('Mini');
  expect(props.onToggleMini).toHaveBeenCalledWith(h.id,shiftDateString(today,6));
  show(7); show(8); show(9); show(10);
  expect(document.querySelector('.lake')).toBeTruthy();
  click('Ein schnelles Ja');
  show(11);
  click('Was gestern war');
  expect(loadExtras(extrasKey('lake')).data.visits[shiftDateString(today,11)].logs[0].skillId).toBe('skill-morning');
  show(12); show(13); show(14); show(15); show(16); show(17);
  expect(document.querySelector('.lake')).toBeNull();
  click('Reise');
  expect(document.querySelector('.chapterTitle')?.textContent).toContain('König');
  expect(document.querySelector('.stations button:not(:disabled)')).toBeNull();
  expect(loadExtras(extrasKey('lake')).data.visits[shiftDateString(today,17)].station).toBe(14);
});

it('uses the same journey for the mirror, navigation and journal without exposing future weeks', () => {
  app = root();
  act(() => app.render(<LakePreview/>));
  click('Profil und Einstellungen');
  expect(document.querySelector('dialog')?.textContent).not.toContain('Geführte Reise');
  click('Schließen');
  click('Reise');
  expect(document.querySelector('.lakeLabel')?.textContent).toContain('1 / 30');
  click('Mein Journal');
  expect(document.querySelector('.mentor')?.textContent).toContain('Liebender');
  click('Schließen');
  for (let i=1; i<8; i++) click('Nächster Tag');
  expect(document.querySelector('.lakeLabel')?.textContent).toContain('Magier');
  click('Mein Journal');
  expect(document.querySelector('.mentor')?.textContent).toContain('Magier');
  click('Schließen');
  click('Kompass');
  expect(document.querySelector('.mentor')?.textContent).toContain('Magier');
  click('Deine Reise');
  expect(document.querySelector('.lakeLabel')?.textContent).toContain('8 / 30');
  expect(document.querySelector('.stations')).toBeNull();
});

it('carries all three answers across the lake and the ridge in both languages', () => {
  for (const lang of ['de', 'en'] as const) {
    for (const day of [1, 5, 7]) {
      const paths = [0,1,2].map(choice => followUp(lang, { ...startLake('2026-01-01'), answers: { 0: choice, 4: choice }, choice }, day));
      expect(paths).not.toContain(undefined);
      expect(new Set(paths).size).toBe(3);
      expect(followUp(lang, startLake('2026-01-01'), day)).toBeUndefined();
    }
    for (let day = 7; day < 14; day++) {
      const paths = [0,1,2].map(index => dialogue(lang, { ...startLake('2026-01-01'), answers: { [day]: index } }, day).reply);
      expect(paths).not.toContain(undefined);
      expect(new Set(paths).size).toBe(3);
    }
  }
});

it('opens Journal and Circle immediately and grows the live map and list together', () => {
  app = root();
  act(() => app.render(<LakePreview/>));
  const buds = () => document.querySelectorAll('.oak .bud').length;
  const nav = () => document.querySelector('nav')?.textContent;
  expect(nav()).toContain('Kreis');
  expect(nav()).not.toContain('Heute');
  expect(nav()).not.toContain('Kompass');
  click('Mein Journal');
  click('Schließen');
  click('Nächster Tag');
  click('Kompass');
  expect(buds()).toBe(1);
  click('Nächster Tag');
  expect(buds()).toBe(2);
  click('Alle Fähigkeiten');
  expect(document.querySelectorAll('.skillList .row')).toHaveLength(2);
  click('Nächster Tag');
  expect(nav()).toContain('Heute');
  expect(document.querySelectorAll('.skillList .row')).toHaveLength(3);
  click('Heute');
  expect(document.querySelector('.practice')).toBeTruthy();
  click('Kompass');
  for (let i=4; i<14; i++) click('Nächster Tag');
  expect(buds()).toBe(11);
  click('Zurück');
  expect(buds()).toBe(10);
  click('Neu starten');
  expect(nav()).not.toContain('Kompass');
});
