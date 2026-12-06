import { useEffect, useState } from 'react';
import { SupabaseSettings } from '../types';
import { getSupabaseClient } from './supabaseClient';
import { mapResetVideoRow, videosByDay, type LiveResetVideo } from './resetCourse';

export type ResetVideo = LiveResetVideo;

export type ResetVideoLoad =
  | { status: 'loading' }
  | { status: 'signed-out' }
  | { status: 'unavailable' }
  | { status: 'error' }
  | { status: 'ready'; videos: ResetVideo[] };

export async function fetchResetVideo(
  settings: SupabaseSettings | undefined,
  day: number
): Promise<ResetVideo | null> {
  if (!Number.isInteger(day) || day < 1 || day > 10) return null;
  const client = getSupabaseClient(settings);
  if (!client) return null;

  const { data: sessionData, error: sessionError } = await client.auth.getSession();
  if (sessionError || !sessionData.session?.user) return null;

  const { data, error } = await client
    .from('reset_videos')
    .select('day,title,url')
    .eq('day', day)
    .maybeSingle();
  if (error || !data) return null;
  return mapResetVideoRow({ day, title: data.title, url: data.url });
}

export async function fetchResetVideos(settings?: SupabaseSettings): Promise<ResetVideoLoad> {
  try {
    const client = getSupabaseClient(settings);
    if (!client) return { status: 'unavailable' };
    const { data: sessionData, error: sessionError } = await client.auth.getSession();
    if (sessionError || !sessionData.session?.user) return { status: 'signed-out' };
    const { data, error } = await client.from('reset_videos').select('day,title,url').order('day');
    if (error) return { status: 'error' };
    return { status: 'ready', videos: [...videosByDay(Array.isArray(data) ? data : []).values()] };
  } catch {
    return { status: 'error' };
  }
}

export function useResetVideos(settings?: SupabaseSettings): ResetVideoLoad {
  const [load, setLoad] = useState<ResetVideoLoad>({ status: 'loading' });
  useEffect(() => {
    let active = true;
    let request = 0;
    let userId: string | null | undefined;
    const loadVideos = () => {
      if (!active) return;
      const current = ++request;
      void fetchResetVideos(settings).then((result) => {
        if (active && current === request) setLoad(result);
      });
    };
    const client = getSupabaseClient(settings);
    setLoad(client ? { status: 'loading' } : { status: 'unavailable' });
    const subscription = client?.auth.onAuthStateChange((event, session) => {
      if (event !== 'INITIAL_SESSION' && event !== 'SIGNED_IN' && event !== 'SIGNED_OUT') return;
      const nextUserId = session?.user?.id ?? null;
      if (nextUserId === userId) return;
      userId = nextUserId;
      request += 1;
      if (!nextUserId) {
        setLoad({ status: 'signed-out' });
        return;
      }
      setLoad({ status: 'loading' });
      queueMicrotask(loadVideos);
    }).data.subscription;
    return () => {
      active = false;
      request += 1;
      subscription?.unsubscribe();
    };
  }, [settings]);
  return load;
}
