import { describe, expect, it } from 'vitest';
import { getShadowPatternVisualNodes } from './ShadowPatternResult';

describe('shadow pattern result map', () => {
  it('shows only entered optional answers and trims their values', () => {
    expect(
      getShadowPatternVisualNodes(
        { signs: '  body tension ', direction: ' ', supportNeed: 'A pause' },
        'de'
      )
    ).toEqual([
      { key: 'signs', label: 'Anzeichen', value: 'body tension' },
      { key: 'supportNeed', label: 'Unterstützung', value: 'A pause' },
    ]);
  });

  it('uses the language fallback labels without inferring an answer', () => {
    expect(getShadowPatternVisualNodes({ helpfulFunction: 'Help' }, 'en')).toEqual([
      { key: 'helpfulFunction', label: 'What helps', value: 'Help' },
    ]);
    expect(getShadowPatternVisualNodes({ beliefHypothesis: 'Doma' }, 'lv')).toEqual([
      { key: 'beliefHypothesis', label: 'Doma', value: 'Doma' },
    ]);
  });
});
