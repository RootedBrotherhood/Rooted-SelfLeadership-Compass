// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, expect, it, vi } from 'vitest';
import { Meetings } from './Meetings';
import { Context } from './useCompass';
import { baseState } from '../../test/fixtures';

const stub = vi.hoisted(() => ({ invoke: vi.fn(), rpc: vi.fn() }));
vi.mock('../../utils/supabaseClient', () => {
  const client = { rpc: stub.rpc, functions: { invoke: stub.invoke } };
  return { getSupabaseClient: () => client };
});
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () { this.open = false; };
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
const starts = '2026-03-29T06:00:00.000Z';
const open = vi.fn(), onAccount = vi.fn();
let root: ReturnType<typeof createRoot>;
async function render(userId?: string, ready = true) {
  vi.stubEnv('VITE_ROOTED_CIRCLES', 'true');
  vi.stubEnv('VITE_ROOTED_VOICE', 'true');
  vi.useFakeTimers();
  vi.setSystemTime(new Date('2026-03-29T06:12:00Z'));
  stub.invoke.mockResolvedValue({ data: { ready } });
  stub.rpc.mockResolvedValue({ data: [{ starts, mine: false, taken: 7 }] });
  const el = document.createElement('div');
  document.body.append(el);
  root = createRoot(el);
  const view = { userId, state: baseState({}), extras: {}, open, close: vi.fn(), onAccount,
    panel: { kind: 'meetings' } } as unknown as React.ContextType<typeof Context>;
  await act(async () => root.render(<Context.Provider value={view}><Meetings/></Context.Provider>));
  return el;
}
afterEach(() => {
  act(() => root.unmount());
  document.body.innerHTML = '';
  vi.unstubAllEnvs();
  vi.useRealTimers();
  vi.clearAllMocks();
});
it('offers guests two rounds and an account instead of saving a fake reservation', async () => {
  const el = await render();
  expect(el.querySelectorAll('.fireRound')).toHaveLength(2);
  expect(el.querySelector('.fireRound button')).toBeNull();
  await act(async () => el.querySelector<HTMLButtonElement>('.primary')!.click());
  expect(onAccount).toHaveBeenCalledOnce();
  expect(stub.rpc).not.toHaveBeenCalled();
  expect(stub.invoke).not.toHaveBeenCalled();
});
it('books a free seat in a running round before opening the consent screen', async () => {
  const el = await render('member');
  expect(el.textContent).toContain('Jetzt dazukommen');
  await act(async () => el.querySelector<HTMLButtonElement>('.fireRound button')!.click());
  expect(stub.rpc).toHaveBeenCalledWith('rooted_fire_reserve', { slot_time: starts, reserve: true });
  expect(open).toHaveBeenCalledWith({ kind: 'voice', starts });
  expect(stub.invoke).toHaveBeenCalledWith('rooted-fire', { body: { action: 'status' } });
});
it('keeps the calendar available without promising calls when Daily is unavailable', async () => {
  const el = await render('member', false);
  expect(el.textContent).toContain('gerade nicht verfügbar');
  expect(el.textContent).not.toContain('Jetzt dazukommen');
  expect(el.textContent).toContain('Platz reservieren');
  expect(el.querySelector('input[type="time"]')).toBeNull();
});
