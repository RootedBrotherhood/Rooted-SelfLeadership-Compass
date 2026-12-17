// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { baseState } from '../../test/fixtures';
import { shiftDateString } from '../../utils/date';
import CompassV2 from './CompassV2';
import LakePreview from './LakeWeek';
import { dialogue, followUp } from './dialogue';
import { arrive, startLake } from './lake';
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
  expect(document.querySelector('canvas')).toBeNull();
  click('Andere Frage');
  const field = document.querySelector('textarea')!;
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLTextAreaElement.prototype, 'value')!.set!.call(field, 'Im Moment müde');
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
  click('Gedanken festhalten');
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
  expect(document.body.textContent).not.toContain('Journal');
  click('Ich habe zugehört');
  next();
  expect(document.body.textContent).not.toContain('Im Moment müde');
  click('Ersten Eintrag');
  expect(document.body.textContent).toContain('Im Moment müde');
  next();
  click('Meine Figur');
  click('Mantel');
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
  expect(document.body.textContent).toContain('End of preview');
  click('Restart');
  expect(document.querySelector('textarea')).toBeTruthy();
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
  expect(document.querySelector('nav')).toBeNull();
  click('Ein schnelles Ja');
  show(11);
  click('Was gestern war');
  expect(loadExtras(extrasKey('lake')).data.visits[shiftDateString(today,11)].logs[0].skillId).toBe('skill-morning');
  show(12); show(13); show(14); show(15); show(16); show(17);
  expect(document.querySelector('nav')).toBeTruthy();
  expect(loadExtras(extrasKey('lake')).data.lake?.dates.length).toBe(15);
});

it('respects pauses and clock rollback', () => {
  const lake = startLake('2026-01-04');
  expect(arrive(lake,'2026-01-03')).toBe(lake);
  expect(arrive(lake,'2026-01-04')).toBe(lake);
  expect(arrive({ ...lake, paused: true }, '2026-01-07').dates).toHaveLength(1);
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
