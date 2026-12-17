// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { baseState } from '../../test/fixtures';
import { shiftDateString } from '../../utils/date';
import CompassV2 from './CompassV2';
import LakePreview from './LakeWeek';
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
  next();
  click('Ich habe innegehalten');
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
  expect(document.querySelector('nav')).toBeTruthy();
  expect(loadExtras(extrasKey('lake')).data.lake?.dates.length).toBe(8);
});

it('respects pauses and clock rollback', () => {
  const lake = startLake('2026-01-04');
  expect(arrive(lake,'2026-01-03')).toBe(lake);
  expect(arrive(lake,'2026-01-04')).toBe(lake);
  expect(arrive({ ...lake, paused: true }, '2026-01-07').dates).toHaveLength(1);
});
