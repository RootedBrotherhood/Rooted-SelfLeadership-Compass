import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { RootedOnboardingModal } from '../components/RootedOnboardingModal';
import { readDesignFile } from './readDesignFile.mjs';

const indexCss = readDesignFile('src/index.css');
const bridgeCss = readDesignFile('src/design/palette-bridge.css');

describe('Mobile input zoom and contrast regression guards', () => {
  it('enforces >=16px font-size on mobile/coarse-pointer form inputs to prevent auto-zoom', () => {
    expect(indexCss).toContain('touch-action: manipulation');
    expect(indexCss).toMatch(/@media\s*\(max-width:\s*767px\),\s*\(pointer:\s*coarse\)/);
    expect(indexCss).toContain('font-size: max(16px, 1rem) !important');
  });

  it('bridges opacity-modified light backgrounds and accent button text to dark forest-gold tokens', () => {
    for (const selector of [
      '.bg-white\\/40',
      '.bg-white\\/60',
      '.bg-white\\/70',
      '.bg-white\\/80',
      '.bg-white\\/90',
      '.bg-white\\/95',
      '.bg-\\[\\#FAF7F2\\]\\/60',
      '.bg-\\[\\#EDE8DE\\]\\/70',
      '.bg-emerald-50\\/80',
      '.bg-amber-50\\/70',
      '.bg-stone-50\\/90',
      '.bg-\\[var\\(--accent\\)\\].text-white',
    ]) {
      expect(bridgeCss).toContain(selector);
    }
  });

  it('renders onboarding primary CTA with --accent-text instead of text-white', () => {
    const markup = renderToStaticMarkup(
      createElement(RootedOnboardingModal, {
        isOpen: true,
        initialLanguage: 'de',
        initialMode: 'minimal',
        onComplete: () => {},
        onClose: () => {},
      })
    );
    expect(markup).toContain('text-[var(--accent-text)]');
    expect(markup).not.toContain('bg-[var(--accent)] px-6 py-3 font-medium text-white');
  });

  it('uses a roomy desktop sheet width and passes sticky header titles in MinimalisticModeView', () => {
    const minimalistic = readDesignFile('src/components/MinimalisticModeView.tsx');
    expect(indexCss).toContain('width: min(100%, 1080px)');
    expect(minimalistic).toContain("title={isEn ? '10-Day Reset' : isLv ? '10 dienu Reset' : '10-Tage-Reset'}");
    expect(minimalistic).not.toContain('<div className="reset-modal w-full max-w-2xl');
    expect(minimalistic).not.toContain('w-full max-w-lg max-h-[90dvh]');
  });
});
