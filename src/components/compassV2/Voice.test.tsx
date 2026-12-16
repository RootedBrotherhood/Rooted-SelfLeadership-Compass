// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { Voice } from './Voice';
import { Context } from './useCompass';
import { defaultFigure } from './catalog';
import { baseState } from '../../test/fixtures';

const stub = vi.hoisted(() => ({ invoke: vi.fn(), create: vi.fn() }));
vi.mock('../../utils/supabaseClient', () => ({
  getSupabaseClient: () => ({ functions: { invoke: stub.invoke } }),
}));
vi.mock('@daily-co/daily-js', () => ({ default: { createCallObject: stub.create } }));
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
HTMLDialogElement.prototype.showModal = function () { this.open = true; };
HTMLDialogElement.prototype.close = function () { this.open = false; };

it('connects only after consent, starts muted and releases the mic on exit', async () => {
  const starts = new Date(Date.now() - 15000).toISOString();
  const element = document.createElement('div');
  document.body.append(element);
  const root = createRoot(element);
  const state = baseState({});
  const call = {
    join: vi.fn(async () => undefined), on: vi.fn().mockReturnThis(),
    participants: () => ({
      local: { session_id: 'a', local: true, tracks: { audio: {} } },
      second: { session_id: 'b', user_name: 'Gast', tracks: { audio: {} } },
    }),
    setLocalAudio: vi.fn(), meetingState: () => 'joined-meeting',
    destroy: vi.fn(async () => undefined),
  };
  stub.create.mockReturnValue(call);
  stub.invoke.mockResolvedValue({ data: { url: 'https://test.daily.co/demo', token: 'test-pass' } });
  const view = { userId: 'member', state, extras: { figure: defaultFigure },
    close: () => root.unmount(), panel: { kind: 'voice', starts } } as unknown as React.ContextType<typeof Context>;
  const click = async (label: string) => {
    const button = [...element.querySelectorAll('button')].find(item =>
      item.textContent?.includes(label) || item.getAttribute('aria-label') === label);
    expect(button).toBeDefined();
    await act(async () => { button!.click(); await vi.dynamicImportSettled(); });
  };
  await act(async () => root.render(<Context.Provider value={view}><Voice starts={starts}/></Context.Provider>));
  expect(stub.invoke).not.toHaveBeenCalled();
  expect(stub.create).not.toHaveBeenCalled();
  await click('Stumm beitreten');
  expect(stub.invoke).toHaveBeenCalledWith('rooted-fire', { body: { starts, alias: 'Gast' } });
  expect(stub.create).toHaveBeenCalledWith(expect.objectContaining({
    startVideoOff: true, startAudioOff: true, videoSource: false,
  }));
  expect(call.join).toHaveBeenCalledOnce();
  expect(call.setLocalAudio).not.toHaveBeenCalled();
  await click('Für mich stummschalten · Gast');
  expect(element.textContent).toContain('Für dich stumm');
  await click('Mikro aus');
  expect(call.setLocalAudio).toHaveBeenCalledWith(true, expect.anything());
  await click('Verlassen');
  expect(call.setLocalAudio).toHaveBeenLastCalledWith(false, { forceDiscardTrack: true });
  expect(call.destroy).toHaveBeenCalledOnce();
  element.remove();
});
