// @vitest-environment jsdom
import { act, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { App } from './App';
import { baseState, commitment, habit } from './test/fixtures';
import { DEFAULT_RESET_SETTINGS } from './utils/storage';

vi.mock('./components/TreeIdentityView', () => ({
  TreeIdentityView: ({ habitsNode }: { habitsNode: ReactNode }) => habitsNode,
}));

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

describe('reset activation paths', () => {
  const container = document.createElement('div');
  const root = createRoot(container);

  afterEach(() => {
    act(() => root.render(null));
    document.body.innerHTML = '';
    localStorage.clear();
    window.history.replaceState({}, '', '/');
  });

  const render = async (path: 'settings' | 'habits', given: boolean) => {
    window.history.replaceState({}, '', `/?classic=1&activeTab=${path}`);
    const state = baseState({
      hasCompletedOnboarding: true,
      hasSeenAccountPrompt: true,
      resetSettings: { ...DEFAULT_RESET_SETTINGS, enabled: false },
      commitments: given ? [commitment({ id: 'reset-commitment-core' })] : [],
      habits: [habit({ id: 'existing', completedDates: ['2026-01-01'] })],
    });
    localStorage.setItem('rooted_state_v1', JSON.stringify(state));
    document.body.append(container);
    await act(async () => root.render(<App />));
  };

  const clickButton = async (text: string) => {
    const target = [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === text);
    if (!target) throw new Error(`Missing button: ${text}`);
    await act(async () => target.click());
  };

  for (const path of ['settings', 'habits'] as const) {
    for (const given of [false, true]) {
      it(`${path}: ${given ? 'resumes with' : 'opens kickoff without'} a saved promise`, async () => {
        await render(path, given);
        if (path === 'habits') {
          const menu = document.querySelector<HTMLButtonElement>('[aria-label="Weitere Routinen-Aktionen"]')!;
          await act(async () => menu.click());
          await clickButton('Reset-Routinen importieren');
        } else {
          await clickButton('Reset jetzt aktivieren');
        }
        if (!given) {
          expect(document.querySelector('[role="dialog"][aria-label="Reset starten"]')).not.toBeNull();
          expect(JSON.parse(localStorage.getItem('rooted_state_v1')!).resetSettings.enabled).toBe(false);
          await act(async () => document.querySelector<HTMLButtonElement>('[aria-label="Schließen"]')!.click());
          expect(JSON.parse(localStorage.getItem('rooted_state_v1')!).commitments).toEqual([]);
        } else {
          expect(document.querySelector('[role="dialog"][aria-label="Reset starten"]')).toBeNull();
          const saved = JSON.parse(localStorage.getItem('rooted_state_v1')!);
          expect(saved.resetSettings.enabled).toBe(true);
          expect(saved.habits.find((item: { id: string }) => item.id === 'existing').completedDates).toEqual(['2026-01-01']);
          expect(saved.commitments.filter((item: { id: string }) => item.id === 'reset-commitment-core')).toHaveLength(1);
        }
      });
    }
  }
});
