// @vitest-environment jsdom
import { act, type ReactElement } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VALUE_PATH_CATALOG } from '../data/valuePathCatalog';
import { adoptValuePath } from '../utils/valuePath';
import { valueIconNames } from './ValueIcon';
import { ValuePathOfferCard } from './ValuePathOfferCard';
import { ValuePathSpiegelung } from './ValuePathSpiegelung';

function render(node: ReactElement) {
  const container = document.createElement('div');
  document.body.append(container);
  const root = createRoot(container);
  act(() => root.render(node));
  return {
    unmount: () => {
      act(() => root.unmount());
      container.remove();
    },
  };
}

describe('value path spiegelung', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('loads the value icons from the values folder', () => {
    expect(valueIconNames()).toEqual(
      [
        'authenticity',
        'care',
        'clarity',
        'connection',
        'courage',
        'freedom',
        'integrity',
        'presence',
        'responsibility',
        'truth',
      ]
    );
  });

  it('shows adopted values and the next three seeds, with icons and a quiet lock', () => {
    const path = adoptValuePath(undefined, VALUE_PATH_CATALOG[0], '2026-12-06T12:00:00.000Z');
    const view = render(
      <ValuePathSpiegelung
        language="de"
        path={path}
        completion={{ videoProgress: { 'reset-video-day-2': { isCompleted: true } } }}
      />
    );

    const dialog = document.body;
    expect(dialog.querySelector('[data-testid="value-icon-truth"] svg')).toBeTruthy();
    expect(dialog.querySelector('[data-testid="value-root-reset-video-day-1"]')?.textContent).toContain('Wahrheit');
    expect(dialog.querySelector('[data-testid="value-root-reset-video-day-1"]')?.textContent).toContain('Stufe 1');
    expect(dialog.querySelector('[data-testid="value-bud-reset-video-day-1"]')?.textContent).toContain('Ehrlicher Ist-Check');
    expect(dialog.querySelector('[data-testid="value-bud-reset-video-day-1"]')?.textContent).toContain('Stufe 1');
    expect(dialog.querySelector('[data-testid="value-seed-reset-video-day-2"]')?.getAttribute('data-unlocked')).toBe('true');
    expect(dialog.querySelector('[data-testid="value-adopt-reset-video-day-2"]')).toBeTruthy();
    expect(dialog.querySelector('[data-testid="value-seed-reset-video-day-3"]')?.getAttribute('data-unlocked')).toBe('false');
    expect(dialog.querySelector('[data-testid="value-adopt-reset-video-day-3"]')).toBeNull();
    expect(dialog.querySelector('[data-testid="value-icon-presence"]')).toBeTruthy();
    expect(dialog.textContent).not.toContain('Mut');
    expect(dialog.querySelector('[data-testid="value-path-more"]')).toBeTruthy();

    act(() => {
      dialog.querySelector<HTMLButtonElement>('[data-testid="value-path-more"]')?.click();
    });
    expect(dialog.textContent).toContain('Mut');
    expect(dialog.textContent).toContain('Verbundenheit');
    view.unmount();
  });

  it('shows the follow line when every catalogue entry is adopted', () => {
    let path = adoptValuePath(undefined, VALUE_PATH_CATALOG[0], '2026-12-06T12:00:00.000Z');
    for (const entry of VALUE_PATH_CATALOG.slice(1)) {
      path = adoptValuePath(path, entry, '2026-12-06T12:00:00.000Z');
    }
    const view = render(<ValuePathSpiegelung language="de" path={path} />);
    expect(document.body.textContent).toContain('Neue Lektion folgt.');
    expect(document.body.querySelector('[data-testid="value-path-more"]')).toBeNull();
    view.unmount();
  });
});

describe('value path offer card', () => {
  afterEach(() => {
    document.body.innerHTML = '';
  });

  it('introduces the day’s value and skill with an icon', () => {
    const onAdopt = vi.fn();
    const view = render(
      <ValuePathOfferCard
        language="de"
        offer={{ kind: 'card', lessonId: 'reset-video-day-1' }}
        onAdopt={onAdopt}
        onLater={vi.fn()}
        onClose={vi.fn()}
      />
    );
    const offer = document.querySelector('[data-testid="value-path-offer"]');
    expect(offer?.textContent).toContain('Wahrheit');
    expect(offer?.textContent).toContain('Ehrlicher Ist-Check');
    expect(offer?.querySelector('[data-testid="value-icon-truth"] svg')).toBeTruthy();
    act(() => {
      document.querySelector<HTMLButtonElement>('[data-testid="value-offer-adopt"]')?.click();
    });
    expect(onAdopt).toHaveBeenCalledWith('reset-video-day-1');
    view.unmount();
  });

  it('shows a calm follow state when no further day is in the catalogue', () => {
    const view = render(
      <ValuePathOfferCard
        language="de"
        offer={{ kind: 'follows' }}
        onAdopt={vi.fn()}
        onLater={vi.fn()}
        onClose={vi.fn()}
      />
    );
    expect(document.body.textContent).toContain('Neue Lektion folgt.');
    expect(document.querySelector('[data-testid="value-offer-adopt"]')).toBeNull();
    view.unmount();
  });
});
