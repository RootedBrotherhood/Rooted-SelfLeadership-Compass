// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { expect, it, vi } from 'vitest';
import { baseState, habit } from '../../test/fixtures';
import { calculateSkillTree } from '../../utils/skillTree';
import { defaultFigure, skills } from './catalog';
import { copy } from './copy';
import { words } from './experience';
import { companionsFor } from './practice';
import { Tree } from './Path';
import { Context } from './useCompass';

it('keeps the same skill illustrations in the list and linked Insights rows after selecting the three-zone tree', () => {
  const date = '2026-03-31';
  const state = baseState({
    habits: [
      habit({ id: 'walk', title: 'Spaziergang', linkedSkillId: 'skill-return',
        linkedSkillIds: ['skill-grounding', 'skill-return'], completedDates: [date] }),
      habit({ id: 'read', title: 'Lesen', linkedSkillId: 'personal' }),
    ],
    customSkills: [{ ...calculateSkillTree(baseState())[0], id: 'personal', zone: 'crown', custom: true, title: 'Neugier' }],
  });
  const navigate = vi.fn();
  const extras = { visits: {}, figure: defaultFigure, bookmarks: [], gifts: [], notes: [] };
  const view = { state, tree: calculateSkillTree(state), date, selected: 'skill-return', extras, navigate,
    companions: companionsFor(state.habits, extras, date) };
  const host = document.createElement('div');
  const root = createRoot(host);
  const render = (insights: boolean) => {
    const value = { ...view, insights } as unknown as React.ContextType<typeof Context>;
    act(() => root.render(<Context.Provider value={value}><Tree/></Context.Provider>));
  };
  const button = (label: string) => {
    const match = [...host.querySelectorAll('button')].find(b =>
      b.getAttribute('aria-label') === label || b.textContent?.startsWith(label));
    expect(match, label).toBeDefined();
    return match!;
  };
  const art = (name: string) => button(name).querySelector('.skillEmblem')?.innerHTML;
  vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);
  try {
    render(false);
    expect(host.querySelectorAll('.seedZones button')).toHaveLength(3);
    act(() => button(copy.allSkills).click());
    const motifs = skills.map(skill => art(skill.title));
    expect(motifs.every(Boolean)).toBe(true);
    expect(new Set(motifs).size).toBe(skills.length);
    act(() => button(copy.showTree).click());
    expect(host.querySelectorAll('.seedZones button')).toHaveLength(3);
    act(() => button(copy.allSkills).click());
    expect(skills.map(skill => art(skill.title))).toEqual(motifs);
    const personal = art('Neugier');
    const returning = art('Wiederkommen');
    expect(personal).toBeTruthy();
    render(true);
    expect(art('Spaziergang')).toBe(returning);
    expect(button('Spaziergang').querySelector('.skillCheck')).toBeTruthy();
    expect(art('Lesen')).toBe(personal);
    act(() => button(words.level).click());
    expect(art('Wiederkommen')).toBe(returning);
    expect(art('Neugier')).toBe(personal);
    expect(art('Innere Verwurzelung')).toBe(motifs[0]);
    act(() => button('Wiederkommen').click());
    expect(navigate).toHaveBeenCalledWith(2, 'skill-return');
  } finally {
    act(() => root.unmount());
    vi.unstubAllGlobals();
  }
});
