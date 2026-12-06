// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { RootedSheet } from './RootedSheet';

describe('RootedSheet', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('traps focus, closes on Escape, and restores focus and inert state', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    vi.spyOn(HTMLElement.prototype, 'offsetParent', 'get').mockImplementation(function (this: HTMLElement) {
      return this.parentElement;
    });
    const container = document.createElement('div');
    container.inert = false;
    const opener = document.createElement('button');
    document.body.append(opener, container);
    opener.focus();
    const close = vi.fn();
    const root = createRoot(container);
    act(() => root.render(<RootedSheet ariaLabel="Test" onClose={close}><div><button>First</button><button>Last</button></div></RootedSheet>));
    const dialog = document.querySelector<HTMLElement>('[role="dialog"]')!;
    const buttons = dialog.querySelectorAll('button');
    expect(container.inert).toBe(true);
    expect(document.activeElement).toBe(buttons[0]);
    buttons[1].focus();
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Tab', bubbles: true, cancelable: true })));
    expect(document.activeElement).toBe(buttons[0]);
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(close).toHaveBeenCalledOnce();
    act(() => root.unmount());
    expect(container.inert).toBe(false);
    expect(document.activeElement).toBe(opener);
  });
});
