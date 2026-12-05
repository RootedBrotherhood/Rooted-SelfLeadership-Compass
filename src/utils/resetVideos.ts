import { SupabaseSettings } from '../types';
import { getSupabaseClient } from './supabaseClient';

export interface ResetVideo {
  day: number;
  title: string;
  url: string;
}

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
  if (error || !data || typeof data.title !== 'string' || typeof data.url !== 'string') {
    return null;
  }

  try {
    const url = new URL(data.url);
    if (url.protocol !== 'https:') return null;
    return { day, title: data.title, url: url.toString() };
  } catch {
    return null;
  }
}
