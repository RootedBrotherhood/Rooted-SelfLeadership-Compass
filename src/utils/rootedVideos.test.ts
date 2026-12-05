import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { RootedVideo } from './rootedVideos';
import { fetchRootedVideos, videosForSlot } from './rootedVideos';
import { getSupabaseClient } from './supabaseClient';

vi.mock('./supabaseClient', () => ({ getSupabaseClient: vi.fn() }));

const video = (id: string, slot: RootedVideo['slot'], position: number, day: number | null = null): RootedVideo => ({
  id, kind: slot === 'start' ? 'start' : 'practice', slot, position, day, title: id, url: '',
});

describe('rooted videos', () => {
  beforeEach(() => vi.resetAllMocks());

  it('sorts each slot by position without changing the source', () => {
    const videos = [video('second', 'start', 2), video('first', 'start', 1)];
    expect(videosForSlot(videos, 'start').map((item) => item.id)).toEqual(['first', 'second']);
    expect(videos[0].id).toBe('second');
  });

  it('returns nothing for an empty slot or a day without a row', () => {
    const videos = [video('day-4', 'day', 1, 4)];
    expect(videosForSlot(videos, 'morning-movement')).toEqual([]);
    expect(videosForSlot(videos, 'day', 8)).toEqual([]);
    expect(videosForSlot(videos, 'day', 4)).toHaveLength(1);
  });

  it('does not query without a session', async () => {
    const from = vi.fn();
    vi.mocked(getSupabaseClient).mockReturnValue({
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session: null }, error: null }) },
      from,
    } as unknown as ReturnType<typeof getSupabaseClient>);
    expect(await fetchRootedVideos()).toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it('returns nothing on a session error', async () => {
    const from = vi.fn();
    vi.mocked(getSupabaseClient).mockReturnValue({
      auth: { getSession: vi.fn().mockRejectedValue(new Error('offline')) },
      from,
    } as unknown as ReturnType<typeof getSupabaseClient>);
    expect(await fetchRootedVideos()).toEqual([]);
    expect(from).not.toHaveBeenCalled();
  });

  it('requests the specified columns in position order for a signed-in user', async () => {
    const order = vi.fn().mockResolvedValue({ data: [], error: null });
    const select = vi.fn().mockReturnValue({ order });
    const from = vi.fn().mockReturnValue({ select });
    vi.mocked(getSupabaseClient).mockReturnValue({
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'test-user' } } }, error: null }) },
      from,
    } as unknown as ReturnType<typeof getSupabaseClient>);
    expect(await fetchRootedVideos()).toEqual([]);
    expect(from).toHaveBeenCalledWith('rooted_videos');
    expect(select).toHaveBeenCalledWith('id,kind,slot,position,day,title,url');
    expect(order).toHaveBeenCalledWith('position');
  });

  it('quietly returns nothing when the table is missing', async () => {
    const order = vi.fn().mockResolvedValue({ data: null, error: { code: '42P01' } });
    vi.mocked(getSupabaseClient).mockReturnValue({
      auth: { getSession: vi.fn().mockResolvedValue({ data: { session: { user: { id: 'test-user' } } }, error: null }) },
      from: vi.fn().mockReturnValue({ select: vi.fn().mockReturnValue({ order }) }),
    } as unknown as ReturnType<typeof getSupabaseClient>);
    const consoleError = vi.spyOn(console, 'error');
    expect(await fetchRootedVideos()).toEqual([]);
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });
});
