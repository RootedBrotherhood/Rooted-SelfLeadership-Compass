// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { INITIAL_EMPTY_STATE } from '../utils/storage';
import { getLocalDateString } from '../utils/date';
import { habit } from '../test/fixtures';
import { KompassTreeStage } from './KompassTreeStage';
import { TreeIdentityView } from './TreeIdentityView';

function render(node: ReactElement) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(node));
  return {
    container,
    unmount: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

describe('Kompass tree stage', () => {
  afterEach(() => {
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('puts the tree in a slot and opens an area from a hotspot and from the list', () => {
    const onOpenArea = vi.fn();
    const view = render(
      <KompassTreeStage
        language="de"
        onOpenArea={onOpenArea}
        tree={<svg data-testid="tree-art" />}
      />
    );

    expect(view.container.querySelector('[data-testid="kompass-tree-slot"] svg')).toBeTruthy();
    expect(view.container.querySelector('[data-testid="kompass-hotspot-crown"]')?.textContent).toContain('Krone');
    expect(view.container.querySelector('[data-testid="kompass-hotspot-trunk"]')?.textContent).toContain('Stamm');
    expect(view.container.querySelector('[data-testid="kompass-hotspot-roots"]')?.textContent).toContain('Wurzeln');

    act(() => {
      view.container.querySelector<HTMLButtonElement>('[data-testid="kompass-hotspot-crown"]')?.click();
    });
    act(() => {
      view.container.querySelector<HTMLButtonElement>('[data-testid="kompass-area-soil"]')?.click();
    });

    expect(onOpenArea).toHaveBeenNthCalledWith(1, 'crown');
    expect(onOpenArea).toHaveBeenNthCalledWith(2, 'soil');
    expect(view.container.textContent).toContain('deine Spiegelung, aus der alles wächst');
    expect(view.container.textContent).not.toContain('Wurzel-Baum');
    view.unmount();
  });

  it('saves the focus step from the card under the tree', () => {
    const onSaveFocus = vi.fn();
    const view = render(
      <KompassTreeStage language="de" onOpenArea={vi.fn()} onSaveFocus={onSaveFocus} tree={<svg />} />
    );
    const input = view.container.querySelector<HTMLInputElement>('#kompass-focus-step')!;
    act(() => {
      const setter = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value')?.set;
      setter?.call(input, 'Ein ruhiger Spaziergang');
      input.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      view.container.querySelector('form')?.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(onSaveFocus).toHaveBeenCalledWith('Ein ruhiger Spaziergang');
    view.unmount();
  });
});

describe('Kompass sheets', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  const baseProps = {
    state: { ...INITIAL_EMPTY_STATE, language: 'de' as const },
    activeDaysCount: 1,
    activeDays: ['2026-12-06'],
    identity: INITIAL_EMPTY_STATE.identity,
    language: 'de' as const,
    goalsVisionNode: <p>Ziele und Vision</p>,
    onOpenRoutines: vi.fn(),
    onOpenCompassLevel: vi.fn(),
    onCloseCompassLevel: vi.fn(),
    onSaveIdentity: vi.fn(),
  };

  it('opens the identity sheet and the goals sheet without the old sub-navigation', () => {
    const onOpenCompassLevel = vi.fn();
    const view = render(
      <TreeIdentityView
        {...baseProps}
        activeCompassLevel={null}
        onOpenCompassLevel={onOpenCompassLevel}
      />
    );

    expect(view.container.textContent).not.toContain('Wurzel-Baum');
    expect(view.container.querySelector('nav')).toBeNull();

    act(() => {
      view.container.querySelector<HTMLButtonElement>('[data-testid="kompass-hotspot-roots"]')?.click();
    });
    expect(onOpenCompassLevel).toHaveBeenCalledWith('roots');
    view.unmount();

    const open = render(
      <TreeIdentityView {...baseProps} activeCompassLevel="roots" onOpenCompassLevel={onOpenCompassLevel} />
    );
    const dialog = document.querySelector('[role="dialog"]');
    expect(dialog?.textContent).toContain('Wurzeln');
    expect(dialog?.textContent).toContain('Persönliche Werte');
    open.unmount();

    const crown = render(
      <TreeIdentityView {...baseProps} activeCompassLevel="crown" onOpenCompassLevel={onOpenCompassLevel} />
    );
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Krone');
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Ziele und Vision');
    crown.unmount();
  });

  it('opens routines and patterns from the area list', () => {
    const onOpenRoutines = vi.fn();
    const today = getLocalDateString();
    const routines = render(
      <TreeIdentityView
        {...baseProps}
        state={{
          ...baseProps.state,
          habits: [
            habit({ id: 'still', title: 'Stille', completedDates: [today] }),
            habit({ id: 'atem', title: 'Atem', completedDates: [] }),
            habit({ id: 'seiten', title: 'Seiten', completedDates: [] }),
            habit({ id: 'water', title: 'Wasser', completedDates: [] }),
            habit({ id: 'walk', title: 'Spaziergang', completedDates: [] }),
          ],
        }}
        activeCompassLevel="trunk"
        onOpenRoutines={onOpenRoutines}
      />
    );
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Stamm');
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Heute 1 von 5.');
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Atem');
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Wasser');
    expect(document.querySelector('[role="dialog"]')?.textContent).not.toContain('Spaziergang');
    expect(document.querySelector('[role="dialog"]')?.textContent).not.toContain('Stille');
    act(() => {
      const button = Array.from(document.querySelectorAll('button')).find((item) =>
        item.textContent?.includes('Routinen öffnen')
      );
      button?.click();
    });
    expect(onOpenRoutines).toHaveBeenCalledOnce();
    routines.unmount();

    const patterns = render(
      <TreeIdentityView {...baseProps} activeCompassLevel="soil" />
    );
    expect(document.querySelector('[role="dialog"]')?.textContent).toContain('Muster');
    patterns.unmount();
  });
});
