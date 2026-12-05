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
      .select('id,kind,slot,position,day,title,url')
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
    const load = () => {
      if (!active) return;
      const current = ++request;
      setVideos([]);
      void fetchRootedVideos(settings).then((result) => {
        if (active && current === request) setVideos(result);
      });
    };
    load();
    const client = getSupabaseClient(settings);
    const subscription = client?.auth.onAuthStateChange((event) => {
      if (event === 'SIGNED_OUT') {
        request++;
        setVideos([]);
      } else if (event === 'SIGNED_IN') {
        queueMicrotask(load);
      }
    }).data.subscription;
    return () => {
      active = false;
      request++;
      subscription?.unsubscribe();
    };
  }, [settings]);
  return videos;
}
