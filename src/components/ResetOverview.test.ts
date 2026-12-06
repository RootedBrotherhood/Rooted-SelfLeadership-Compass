import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { ResetOverview } from './ResetOverview';

describe('reset overview', () => {
  it('shows the time and complete two-week model', () => {
    const page = renderToStaticMarkup(React.createElement(ResetOverview, { language: 'de' }));
    for (const text of [
      'mindestens 1½ Stunden am Tag',
      'Zwei Wochen, zehn aktive Tage',
      'Sonntag: gemeinsamer Auftakt',
      'Mo–Fr: zehn aktive Tage in zwei Arbeitswochen',
      'Samstag: bewusste Lockerung, ohne Pflicht',
      'Sonntag: Regeln gelten wieder; Meditation ist nicht Pflicht',
      'Männerkreis in Woche 1, Abschluss in Woche 2',
      'täglicher Check-in in der WhatsApp-Gruppe',
    ]) expect(page).toContain(text);
  });
});
