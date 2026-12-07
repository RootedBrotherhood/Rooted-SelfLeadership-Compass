// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResetGuidelinesModal } from './ResetGuidelinesModal';
import { ResetKickoffModal } from './ResetKickoffModal';
import { getResetHabitsForLevel } from '../utils/resetKickoff';

vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

const button = (text: string) => {
  const found = [...document.querySelectorAll('button')].find((item) => item.textContent?.trim() === text);
  if (!found) throw new Error(`Missing button: ${text}`);
  return found;
};
const click = (element: HTMLElement) => act(() => element.click());
const next = () => click(button('Weiter'));

describe('ResetKickoffModal', () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  const confirm = vi.fn();
  const close = vi.fn();

  afterEach(() => {
    act(() => root.render(null));
    document.body.innerHTML = '';
    confirm.mockReset();
    close.mockReset();
  });

  const render = () => {
    document.body.append(container);
    act(() => root.render(<ResetKickoffModal isOpen onClose={close} language="de" onConfirmKickoff={confirm} />));
  };

  it('shows the weekday workout in the German health guidelines', () => {
    document.body.append(container);
    act(() => root.render(<ResetGuidelinesModal isOpen onClose={close} language="de" />));
    click(button('Schutz / Gesundheit'));
    click(document.querySelector<HTMLButtonElement>('[aria-label="Info: Freiwilligkeit"]')!);
    expect(document.body.textContent).toContain('Das kurze Morgen-Workout ist Mo–Fr Teil des Resets');
  });

  it('closes without starting via the close button, back button, or Escape', () => {
    render();
    click(document.querySelector<HTMLButtonElement>('[aria-label="Schließen"]')!);
    click(button('Zurück'));
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(close).toHaveBeenCalledTimes(3);
    expect(confirm).not.toHaveBeenCalled();
  });

  it('shows four steps, preserves selections across the information sheet, and submits level and challenges', () => {
    render();
    expect(document.body.textContent).toContain('1 / 4');
    expect(document.body.textContent).toContain('mindestens 1½ Stunden');
    click(document.querySelector<HTMLButtonElement>('[aria-label="Informationen zur gemeinsamen Basis"]')!);
    expect(document.body.textContent).toContain('Gemeinsame Basis');
    expect(document.body.textContent).toContain('Das gemeinsame Programm gilt für alle in der Gruppe');
    click(document.querySelector<HTMLButtonElement>('[aria-label="Zurück"]')!);
    next();
    expect(document.body.textContent).toContain('2 / 4');
    expect(document.body.textContent).toContain('Die gemeinsamen Basis-Routinen sind schon für dich drin.');
    expect(document.body.textContent).not.toContain('empfohlen');
    expect(document.querySelector('input[name="reset-level"]')).toBeNull();
    next();
    expect(document.body.textContent).toContain('3 / 4');
    for (const name of ['Morgenroutine', 'Abend-Check-in', 'Clean Shield']) {
      const input = document.querySelector<HTMLInputElement>(`input[aria-label="${name}"]`)!;
      expect(input.checked).toBe(true);
      expect(input.disabled).toBe(true);
    }
    click(document.querySelector<HTMLInputElement>('input[aria-label="kalt duschen"]')!);
    const input = document.querySelector<HTMLInputElement>('#reset-custom-challenge')!;
    act(() => {
      Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')!.set!.call(input, 'Mein eigener Punkt');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    click(button('Hinzufügen'));
    expect(document.body.textContent).not.toMatch(/\b(XP|Level|Spielwerte|Körper|Geist|Disziplin|Verbindung)\b/);
    next();
    expect(document.body.textContent).toContain('4 / 4');
    expect(document.body.textContent).toContain('Das Kernversprechen ist der eine Satz für diese zehn Tage.');
    expect(document.body.textContent).toContain('Gemeinsame Basis und ehrliche Selbstführung.');
    const start = button('Reset starten');
    expect(start.disabled).toBe(true);
    const safety = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    click(safety);
    expect(start.disabled).toBe(true);
    click(safety);
    click(button('Ich gebe das Kernversprechen ab'));
    expect(start.disabled).toBe(true);
    click(safety);
    expect(start.disabled).toBe(false);
    click(start);
    expect(confirm).toHaveBeenCalledOnce();
    const [level, habits, commitments, selected, custom] = confirm.mock.calls[0];
    expect(level).toBe(1);
    expect(habits.map((habit: { id: string }) => habit.id)).toEqual(expect.arrayContaining(getResetHabitsForLevel(1, 'de').map((habit) => habit.id)));
    expect(habits.map((habit: { id: string }) => habit.id)).toContain('reset-challenge-cold-shower');
    expect(commitments[0].id).toBe('reset-commitment-core');
    expect(selected).toContain('cold-shower');
    expect(custom).toEqual([expect.objectContaining({ title: 'Mein eigener Punkt', stat: 'discipline' })]);
  });

  it('submits the default level and permits closing an active reset', () => {
    render();
    next(); next(); next();
    click(document.querySelector<HTMLInputElement>('input[type="checkbox"]')!);
    click(button('Ich gebe das Kernversprechen ab'));
    click(button('Reset starten'));
    expect(confirm.mock.calls[0][0]).toBe(1);
    act(() => document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true })));
    expect(close).toHaveBeenCalledTimes(2);
  });

  it('opens the safety sheet from step 4 and keeps the start gate', () => {
    render();
    next(); next(); next();
    const safety = document.querySelector<HTMLInputElement>('input[type="checkbox"]')!;
    click(safety);
    click(document.querySelector<HTMLButtonElement>('[aria-label="Info: Schutz / Gesundheit"]')!);
    expect(document.body.textContent).toContain('Schutz / Gesundheit');
    expect(document.body.textContent).toContain('Medikamente und Entzug');
    click(document.querySelector<HTMLButtonElement>('[aria-label="Zurück"]')!);
    expect(document.body.textContent).toContain('4 / 4');
    expect(document.querySelector<HTMLInputElement>('input[type="checkbox"]')!.checked).toBe(true);
    expect(button('Reset starten').disabled).toBe(true);
  });

  it('does not inject legacy bundled level-2 habits even when currentLevel is 2', () => {
    act(() =>
      root.render(
        <ResetKickoffModal
          isOpen
          onClose={close}
          language="de"
          currentLevel={2}
          initialSelectedChallengeIds={['cold-shower']}
          onConfirmKickoff={confirm}
        />
      )
    );
    next(); next(); next();
    click(document.querySelector<HTMLInputElement>('input[type="checkbox"]')!);
    click(button('Ich gebe das Kernversprechen ab'));
    click(button('Reset starten'));
    const [, habits] = confirm.mock.calls[0];
    const ids = habits.map((item: { id: string }) => item.id);
    expect(ids).toContain('reset-challenge-cold-shower');
    expect(ids).not.toContain('reset-habit-coldwater');
    expect(ids).not.toContain('reset-habit-digitalsunset');
  });

  it('shows the programme sentence on the personal plan and opens safety directly', () => {
    document.body.append(container);
    act(() => root.render(<ResetGuidelinesModal isOpen onClose={close} language="de" initialArea="personal" />));
    expect(document.body.textContent).toContain('Das gemeinsame Programm gilt für alle in der Gruppe');
    act(() => root.render(<ResetGuidelinesModal isOpen onClose={close} language="de" initialArea="safety" />));
    expect(document.body.textContent).toContain('Medikamente und Entzug');
  });

  it('lets an active reset add optional routines without a new promise', () => {
    document.body.append(container);
    act(() => root.render(
      <ResetKickoffModal
        isOpen
        purpose="extend"
        onClose={close}
        language="de"
        currentLevel={2}
        initialSelectedChallengeIds={['cold-shower']}
        onConfirmKickoff={confirm}
      />
    ));
    expect(document.body.textContent).toContain('Optionale Routinen');
    expect(document.body.textContent).toContain('Du kannst sie jederzeit ergänzen.');
    expect(document.body.textContent).not.toContain('Ich gebe das Kernversprechen ab');
    click(button('Übernehmen'));
    expect(confirm).toHaveBeenCalledOnce();
    const [level, habits, commitments, selected] = confirm.mock.calls[0];
    expect(level).toBe(2);
    expect(commitments).toEqual([]);
    expect(selected).toContain('cold-shower');
    expect(habits.map((habit: { id: string }) => habit.id)).toContain('reset-challenge-cold-shower');
    expect(close).toHaveBeenCalled();
  });
});
