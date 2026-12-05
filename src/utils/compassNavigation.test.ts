import { describe, expect, it } from 'vitest';
import { getInitialNavigation, resolveAppTab } from './compassNavigation';

describe('resolveAppTab', () => {
  it.each([
    ['habits', { tab: 'tree', level: 'trunk' }],
    ['commitments', { tab: 'tree', level: 'branches' }],
    ['goals', { tab: 'tree', level: 'branches' }],
    ['vision', { tab: 'tree', level: 'crown' }],
  ] as const)('routes legacy %s into its compass level', (tab, target) => {
    expect(resolveAppTab(tab)).toEqual(target);
  });

  it.each(['today', 'tree', 'book', 'settings'] as const)(
    'keeps %s as a primary destination',
    (tab) => {
      expect(resolveAppTab(tab)).toEqual({ tab, level: null });
    }
  );

  it.each([
    ['?activeTab=habits', '', { tab: 'tree', level: 'trunk' }],
    ['?activeTab=goals', '', { tab: 'tree', level: 'branches' }],
    ['', '#vision', { tab: 'tree', level: 'crown' }],
    ['', '#activeTab=commitments', { tab: 'tree', level: 'branches' }],
    ['?activeTab=unknown', '', { tab: 'today', level: null }],
  ] as const)('resolves old deep link %s%s', (search, hash, target) => {
    expect(getInitialNavigation(search, hash)).toEqual(target);
  });
});
