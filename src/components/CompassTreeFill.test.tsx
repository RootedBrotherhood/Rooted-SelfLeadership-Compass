// @vitest-environment jsdom
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterEach, describe, expect, it } from 'vitest';
import { CompassTreeFill } from './CompassHero';
import { RootedIcon } from './RootedIcon';
import { learningIcons } from '../assets/icons';

describe('Compass tree fill', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('keeps the static lake tree for the living style and does not paint a Rive label', () => {
    const html = renderToStaticMarkup(createElement(CompassTreeFill, { resetDay: 1, routineShare: 0 }));
    expect(html).toContain('/assets/tree/tree-a-lake.webp');
    expect(html).not.toContain('>RIVE<');
  });

  it('uses the brass compass image when that style is stored', () => {
    localStorage.setItem('rooted.compassStyle', 'brass-compass');
    const html = renderToStaticMarkup(createElement(CompassTreeFill, { resetDay: 1, routineShare: 0 }));
    expect(html).toContain('compass-style-brass-compass.webp');
    expect(html).not.toContain('tree-a-lake.webp');
  });

  it('uses the tree-ring image when that style is stored', () => {
    localStorage.setItem('rooted.compassStyle', 'tree-ring');
    const html = renderToStaticMarkup(createElement(CompassTreeFill, { resetDay: 1, routineShare: 0 }));
    expect(html).toContain('compass-style-tree-ring.webp');
  });
});

describe('Rooted icons', () => {
  it('keeps the stroke from scaling with the icon', () => {
    const html = renderToStaticMarkup(createElement(RootedIcon, { svg: learningIcons.lesson }));
    expect(html).toContain('vector-effect="non-scaling-stroke"');
    expect(html).toContain('stroke="currentColor"');
  });
});
