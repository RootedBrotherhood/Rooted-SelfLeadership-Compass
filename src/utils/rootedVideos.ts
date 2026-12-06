import { useEffect, useState } from 'react';
import type { SupabaseSettings } from '../types';
import { getSupabaseClient } from './supabaseClient';

export interface RootedVideo {
  id: string;
  kind: 'start' | 'practice';
  slot: 'start' | 'morning-meditation' | 'morning-movement' | 'evening-bodyscan' | 'day';
  position: number;
  day: number | null;
  title: string;
  url: string;
  duration_seconds?: number | null;
}

export function videosForSlot(videos: RootedVideo[], slot: RootedVideo['slot'], day?: number): RootedVideo[] {
  return videos
    .filter((video) => video.slot === slot && (slot !== 'day' || video.day === day))
    .sort((a, b) => a.position - b.position);
}

export async function fetchRootedVideos(settings?: SupabaseSettings): Promise<RootedVideo[]> {
  try {
    const client = getSupabaseClient(settings);
    if (!client) return [];
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError || !sessionData.session?.user) return [];
    const { data, error } = await client
      .from('rooted_videos')
      .select('*')
      .order('position');
    if (error || !data) return [];
    return (data as RootedVideo[]).filter((video) => {
      try {
        return typeof video.title === 'string' && new URL(video.url).protocol === 'https:';
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

export function useRootedVideos(settings?: SupabaseSettings): RootedVideo[] {
  const [videos, setVideos] = useState<RootedVideo[]>([]);
  useEffect(() => {
    let active = true;
    let request = 0;
    let userId: string | null | undefined;
    const load = () => {
      if (!active) return;
      const current = ++request;
      void fetchRootedVideos(settings).then((result) => {
        if (active && current === request) setVideos(result);
      });
    };
    const client = getSupabaseClient(settings);
    setVideos([]);
    const subscription = client?.auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
      const nextUserId = session?.user?.id ?? null;
      if (nextUserId === userId) return;
      userId = nextUserId;
      request++;
      setVideos([]);
      if (nextUserId) queueMicrotask(load);
    }).data.subscription;
    return () => {
      active = false;
      request++;
      subscription?.unsubscribe();
    };
  }, [settings]);
  return videos;
}
