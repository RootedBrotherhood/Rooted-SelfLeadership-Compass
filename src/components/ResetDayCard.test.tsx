// @vitest-environment jsdom
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { ResetDayCard } from './ResetDayCard';
import { getResetCurriculum } from '../data/resetProgram';
import { getResetStreakStatus } from '../utils/resetGame';
import type { ResetSettings } from '../types';

const gameStats = vi.hoisted(() => ({ visible: false }));
vi.mock('../utils/habitGameXp', async (importOriginal) => ({
  ...await importOriginal<typeof import('../utils/habitGameXp')>(),
  get SHOW_GAME_STATS() { return gameStats.visible; },
}));
vi.mock('../utils/resetVideos', () => ({ fetchResetVideo: vi.fn().mockResolvedValue(null) }));
vi.mock('../utils/rootedVideos', async (importOriginal) => ({
  ...await importOriginal<typeof import('../utils/rootedVideos')>(),
  useRootedVideos: () => [],
}));
vi.stubGlobal('IS_REACT_ACT_ENVIRONMENT', true);

describe('ResetDayCard', () => {
  const container = document.createElement('div');
  const root = createRoot(container);
  const onUpdateResetSettings = vi.fn();
  const settings: ResetSettings = {
    enabled: true,
    currentDay: 1,
    level: 1,
    startDate: '2026-03-30',
    completedDays: [1, 2],
    selectedChallengeIds: ['cold-shower'],
    customChallenges: [{ id: 'custom', title: 'Eigene Routine', stat: 'body' }],
    gameProgress: {
      xp: { body: 10, mind: 12, discipline: 14, connection: 16 },
      awardedMissions: ['2026-03-30:cold-shower'],
      completedMissionsByDate: { '2026-03-30': ['cold-shower'] },
      sportXpAwardedDates: ['2026-03-30'],
    },
    hasDismissedPreKickoffBanner: true,
  };

  const render = async (overrides: Partial<ResetSettings> = {}) => {
    document.body.append(container);
    await act(async () => root.render(
      <ResetDayCard resetSettings={{ ...settings, ...overrides }} language="de" onUpdateResetSettings={onUpdateResetSettings} />
    ));
  };

  const clickButton = (text: string) => {
    const button = [...container.querySelectorAll('button')].find((item) => item.textContent?.trim() === text);
    expect(button).toBeDefined();
    act(() => button!.click());
  };

  afterEach(() => {
    act(() => root.render(null));
    document.body.innerHTML = '';
    onUpdateResetSettings.mockReset();
    gameStats.visible = false;
    vi.useRealTimers();
  });

  it.each([1, 5])('shows day %i and videos without game values or the challenge picker', async (day) => {
    await render({ currentDay: day });
    expect(container.textContent).toContain(`Tag ${day} von 10`);
    expect(container.textContent).toContain('Gemeinsame Basis');
    expect(container.textContent).not.toContain('Basis + persönlicher Plan');
    expect(container.textContent).not.toContain('Material folgt');
    expect(container.textContent).toContain(`Video · Tag ${day}`);
    expect(container.textContent).not.toMatch(/\b(Spielwerte|XP|Körper|Geist|Disziplin|Verbindung|Herausforderung)\b/);
  });

  it('keeps a stored personal plan without offering a mode choice', async () => {
    const personalItem = getResetCurriculum('de').find((day) => day.dayNumber === 1)!.originalStandards.level2[0];
    await render();
    clickButton('Regeln anzeigen');
    expect(container.textContent).not.toContain('Basis + persönlicher Plan');
    expect(container.textContent).not.toContain(personalItem);
    await render({ level: 2 });
    expect(container.textContent).toContain(personalItem);
  });

  it('does not show a kickoff banner', async () => {
    await render({ hasDismissedPreKickoffBanner: false });
    expect(container.textContent).not.toContain('Gemeinsamer Kickoff');
    expect(container.textContent).not.toContain('Vorbereitungsphase');
    expect(container.textContent).not.toContain('Der Reset läuft');
  });

  it.each([
    ['2026-04-01T12:00:00', 3, false],
    ['2026-04-02T12:00:00', 4, true],
  ])('shows one protection line only when used (%s)', async (date, day, used) => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date(date));
    expect(getResetStreakStatus(settings.completedDays, day, settings.startDate).protectionUsed).toBe(used);
    await render({ currentDay: day });
    expect([...container.querySelectorAll('p')].filter((p) => p.textContent?.includes('Schutztag'))).toHaveLength(used ? 1 : 0);
    expect(container.textContent).not.toContain('Serie:');
    expect(container.textContent).not.toMatch(/Serie verloren|auf 0|auf Null/i);
  });

  it('offers a calm way to add optional routines after the reset has started', async () => {
    const onOpenExtend = vi.fn();
    document.body.append(container);
    await act(async () => root.render(
      <ResetDayCard resetSettings={settings} language="de" onUpdateResetSettings={onUpdateResetSettings} onOpenExtend={onOpenExtend} />
    ));
    clickButton('Optionale Routinen ergänzen');
    expect(onOpenExtend).toHaveBeenCalledOnce();
  });

  it('restores game values, but not the daily challenge picker, when the display flag is enabled', async () => {
    gameStats.visible = true;
    await render();
    expect(container.textContent).toContain('Spielwerte');
    expect(container.textContent).toContain('52 XP');
    expect(container.textContent).toContain('Körper');
    expect(container.textContent).not.toContain('Herausforderung');
  });
});
