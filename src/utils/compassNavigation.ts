export type PrimaryTab = 'today' | 'tree' | 'book';
export type CompassLevel = 'soil' | 'roots' | 'trunk' | 'branches' | 'fruits' | 'crown';
export type AppTab = PrimaryTab | 'settings' | 'habits' | 'commitments' | 'goals' | 'vision';

export interface NavigationTarget {
  tab: PrimaryTab | 'settings';
  level: CompassLevel | null;
}

export function resolveAppTab(tab: string): NavigationTarget {
  switch (tab) {
    case 'habits':
      return { tab: 'tree', level: 'trunk' };
    case 'commitments':
    case 'goals':
      return { tab: 'tree', level: 'branches' };
    case 'vision':
      return { tab: 'tree', level: 'crown' };
    case 'today':
    case 'tree':
    case 'book':
    case 'settings':
      return { tab, level: null };
    default:
      return { tab: 'today', level: null };
  }
}

export function getInitialNavigation(search: string, hash: string): NavigationTarget {
  const requestedTab =
    new URLSearchParams(search).get('activeTab') ||
    hash.replace(/^#(?:activeTab=)?/, '') ||
    'today';
  return resolveAppTab(requestedTab);
}
