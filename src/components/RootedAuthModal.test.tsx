// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { RootedAuthModal } from './RootedAuthModal';
import { signInWithEmailLink, signInWithGoogle } from '../utils/supabaseClient';

vi.mock('../utils/supabaseClient', () => ({
  signInWithGoogle: vi.fn(async () => ({ success: true })),
  signInWithEmailLink: vi.fn(async () => ({ success: true })),
}));
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

it('opens Google login and requests the sign-in link only on submission', async () => {
  const root = createRoot(document.createElement('div'));
  try {
    await act(async () => root.render(<RootedAuthModal isOpen onClose={vi.fn()} language="en" initialTab="login"/>));
    const google = [...document.querySelectorAll('button')].find(b => b.textContent?.includes('Continue with Google'));
    await act(async () => google!.click());
    expect(signInWithGoogle).toHaveBeenCalledOnce();
    const input = document.querySelector<HTMLInputElement>('input[type=email]')!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'beta@example.org');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    expect(signInWithEmailLink).not.toHaveBeenCalled();
    await act(async () => { input.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })); });
    expect(signInWithEmailLink).toHaveBeenCalledWith('beta@example.org', undefined);
    expect(document.body.textContent).toContain('Check your inbox');
  } finally { act(() => root.unmount()); }
});
