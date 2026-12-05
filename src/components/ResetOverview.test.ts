import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it, vi } from 'vitest';
import { ResetGuidelinesModal } from './ResetGuidelinesModal';
import { ResetKickoffModal } from './ResetKickoffModal';

vi.mock('./RootedSheet', () => ({
  RootedSheet: ({ children }: { children: React.ReactNode }) => children,
}));

describe('reset overview', () => {
  it('shows the time and complete two-week model in both entry points', () => {
    const pages = [
      renderToStaticMarkup(React.createElement(ResetGuidelinesModal, { isOpen: true, onClose: () => {}, language: 'de' })),
      renderToStaticMarkup(React.createElement(ResetKickoffModal, {
        isOpen: true, onClose: () => {}, canCancel: false, language: 'de', onConfirmKickoff: () => {},
      })),
    ];
    for (const page of pages) {
      expect(page).toContain('mindestens 1½ Stunden am Tag');
      expect(page).toContain('Zwei Wochen, zehn aktive Tage');
      expect(page).toContain('Sonntag: gemeinsamer Auftakt');
      expect(page).toContain('Mo–Fr: zehn aktive Tage');
      expect(page).toContain('Samstag: bewusste Lockerung, ohne Pflicht');
      expect(page).toContain('Sonntag: Regeln gelten wieder; Meditation ist nicht Pflicht');
      expect(page).toContain('Männerkreis in Woche 1, Abschluss in Woche 2');
      expect(page).toContain('täglicher Check-in in der WhatsApp-Gruppe');
    }
  });
});
