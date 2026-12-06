import { describe, expect, it } from 'vitest';
import baseline from './designBaseline.json';
import { collectRules, compareRules, countRules } from './designRules.mjs';

describe('Design-Regeln', () => {
  it('überschreitet die Baseline pro Datei und Regel nicht', () => {
    const { increased, decreased } = compareRules(collectRules(), baseline);
    if (decreased.length) {
      console.info(`Design-Baseline bitte senken (npm run design:baseline):\n${decreased.join('\n')}`);
    }
    expect(increased, `Design-Baseline überschritten:\n${increased.join('\n')}`).toEqual([]);
  });

  it('zählt verbotene Klassen und Kombinationen ohne ähnliche Klassen zu verwechseln', () => {
    const counts = countRules(`
      <div className="font-bold hover:font-semibold uppercase tracking-wider text-[11px] bg-[#fff]" />
      <div className="rounded-full px-2.5 font-serif sm:text-sm" />
      <div className="rounded-full px-20 font-serif text-xl tracking-tight" />
      <div className="rounded-full" /><div className="px-2 text-sm" />
      <div className={\`rounded-full \${active ? 'px-1.5' : 'px-4'}\`} />
    `);
    expect(counts).toEqual({
      'font-bold': 1, 'font-semibold': 1, uppercase: 1, tracking: 1,
      'small-text': 1, 'hex-color': 1, 'small-pill': 2, 'small-serif': 1,
    });
  });

  it('meldet Erhöhungen auch in neuen Dateien und Senkungen ohne Fehler', () => {
    const result = compareRules(
      { 'new.tsx': { 'font-bold': 1 }, 'old.tsx': { uppercase: 1 } },
      { 'old.tsx': { uppercase: 2 } },
    );
    expect(result.increased).toEqual(['new.tsx: font-bold 0 → 1']);
    expect(result.decreased).toEqual(['old.tsx: uppercase 2 → 1']);
  });
});
