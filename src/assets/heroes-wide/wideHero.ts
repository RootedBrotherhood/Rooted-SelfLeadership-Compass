/**
 * Drop-in wide heroes. Add a 2560×1080 WebP next to this file and the next build picks it up:
 * heute-wide.webp, routinen-wide.webp, lernwelt-wide.webp, kompass-wide.webp.
 * Until a file exists, pages keep the current image at object-fit: cover.
 */
const files = import.meta.glob('./*-wide.webp', {
  eager: true,
  query: '?url',
  import: 'default',
}) as Record<string, string>;

export type WideHeroName = 'heute' | 'routinen' | 'lernwelt' | 'kompass';

export function wideHeroUrl(name: WideHeroName): string | undefined {
  const match = Object.entries(files).find(([path]) => path.endsWith(`/${name}-wide.webp`));
  return match?.[1];
}
