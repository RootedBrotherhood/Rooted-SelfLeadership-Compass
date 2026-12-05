export function YouTubeEmbed({ url, title }: { url: string; title: string }) {
  try {
    if (new URL(url).protocol !== 'https:') return null;
  } catch {
    return null;
  }
  return (
    <video
      controls
      playsInline
      preload="metadata"
      src={url}
      title={title}
      className="aspect-video w-full rounded-xl bg-[var(--bg-muted)]"
    />
  );
}
