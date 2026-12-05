import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createBodyPhotoSignedUrl } from './sportPhotos';
import { getSupabaseClient } from './supabaseClient';

vi.mock('./supabaseClient', () => ({ getSupabaseClient: vi.fn() }));

describe('private body photo URLs', () => {
  const createSignedUrl = vi.fn();
  const getPublicUrl = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
    vi.mocked(getSupabaseClient).mockReturnValue({
      auth: {
        getSession: vi.fn().mockResolvedValue({
          data: { session: { user: { id: 'user-id' } } },
          error: null,
        }),
      },
      storage: {
        from: vi.fn().mockReturnValue({ createSignedUrl, getPublicUrl }),
      },
    } as never);
    createSignedUrl.mockResolvedValue({
      data: { signedUrl: 'temporary-signed-url' },
      error: null,
    });
  });

  it('creates a short-lived signed URL for the owner path, never a public URL', async () => {
    const url = await createBodyPhotoSignedUrl('user-id/photo.jpg');

    expect(url).toBe('temporary-signed-url');
    expect(createSignedUrl).toHaveBeenCalledWith('user-id/photo.jpg', 300);
    expect(getPublicUrl).not.toHaveBeenCalled();
  });
});
