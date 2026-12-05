import { SupabaseSettings } from '../types';
import { getSupabaseClient } from './supabaseClient';

const BODY_PHOTO_BUCKET = 'body_photos';
const SIGNED_URL_SECONDS = 300;
const MAX_PHOTO_BYTES = 10 * 1024 * 1024;
const PHOTO_EXTENSIONS: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

async function getAuthenticatedUserId(settings?: SupabaseSettings): Promise<string> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Bitte melde dich an, um Körperbilder zu nutzen.');
  const { data, error } = await client.auth.getSession();
  if (error || !data.session?.user.id) {
    throw new Error('Bitte melde dich an, um Körperbilder zu nutzen.');
  }
  return data.session.user.id;
}

function assertOwnStoragePath(path: string, userId: string): void {
  if (!path.startsWith(`${userId}/`) || path.split('/').some((part) => !part || part === '.' || part === '..')) {
    throw new Error('Der Bildpfad gehört nicht zum angemeldeten Konto.');
  }
}

export async function getBodyPhotoUserId(settings?: SupabaseSettings): Promise<string | null> {
  try {
    return await getAuthenticatedUserId(settings);
  } catch {
    return null;
  }
}

export async function uploadBodyPhoto(file: File, settings?: SupabaseSettings): Promise<string> {
  const extension = PHOTO_EXTENSIONS[file.type];
  if (!extension || file.size > MAX_PHOTO_BYTES) {
    throw new Error('Bitte wähle ein JPEG-, PNG- oder WebP-Bild bis 10 MB.');
  }

  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Bitte melde dich an, um Körperbilder zu nutzen.');
  const userId = await getAuthenticatedUserId(settings);
  const path = `${userId}/${globalThis.crypto.randomUUID()}.${extension}`;
  const { error } = await client.storage.from(BODY_PHOTO_BUCKET).upload(path, file, {
    cacheControl: '300',
    contentType: file.type,
    upsert: false,
  });
  if (error) throw new Error('Das Bild konnte nicht gespeichert werden.');
  return path;
}

export async function createBodyPhotoSignedUrl(
  path: string,
  settings?: SupabaseSettings
): Promise<string> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Bitte melde dich an, um Körperbilder zu nutzen.');
  const userId = await getAuthenticatedUserId(settings);
  assertOwnStoragePath(path, userId);
  const { data, error } = await client.storage
    .from(BODY_PHOTO_BUCKET)
    .createSignedUrl(path, SIGNED_URL_SECONDS);
  if (error || !data?.signedUrl) throw new Error('Das Bild konnte nicht geöffnet werden.');
  return data.signedUrl;
}

export async function removeBodyPhotoObject(
  path: string,
  settings?: SupabaseSettings
): Promise<void> {
  const client = getSupabaseClient(settings);
  if (!client) throw new Error('Bitte melde dich an, um Körperbilder zu nutzen.');
  const userId = await getAuthenticatedUserId(settings);
  assertOwnStoragePath(path, userId);
  const { error } = await client.storage.from(BODY_PHOTO_BUCKET).remove([path]);
  if (error) throw new Error('Das Bild konnte nicht gelöscht werden.');
}
