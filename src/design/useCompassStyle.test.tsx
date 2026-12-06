// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { anchorSrc, readCompassStyle, useCompassStyle } from './useCompassStyle';

function Probe({ id }: { id: string }) {
  const [style, setStyle] = useCompassStyle();
  return (
    <button id={id} type="button" onClick={() => setStyle('brass-compass')}>
      {style}
    </button>
  );
}

describe('useCompassStyle', () => {
  afterEach(() => {
    localStorage.clear();
    document.body.innerHTML = '';
    vi.restoreAllMocks();
  });

  it('defaults to the living tree and ignores unknown stored values', () => {
    expect(readCompassStyle()).toBe('living-tree');
    localStorage.setItem('rooted.compassStyle', 'marble');
    expect(readCompassStyle()).toBe('living-tree');
  });

  it('stores the choice locally and updates every listener', () => {
    vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
    const container = document.createElement('div');
    document.body.append(container);
    const root = createRoot(container);
    act(() => root.render(<><Probe id="a" /><Probe id="b" /></>));
    expect(document.getElementById('a')?.textContent).toBe('living-tree');
    act(() => document.getElementById('b')?.click());
    expect(localStorage.getItem('rooted.compassStyle')).toBe('brass-compass');
    expect(document.getElementById('a')?.textContent).toBe('brass-compass');
    expect(document.getElementById('b')?.textContent).toBe('brass-compass');
    act(() => root.unmount());
  });

  it('builds the page-anchor path from the page and the style', () => {
    expect(anchorSrc('today', 'living-tree')).toBe('/assets/page-anchors/anchor-today-living-tree.webp');
    expect(anchorSrc('reset', 'tree-ring')).toBe('/assets/page-anchors/anchor-reset-tree-ring.webp');
  });
});
