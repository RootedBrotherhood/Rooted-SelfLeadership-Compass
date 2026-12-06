import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import type { SupabaseSettings } from '../types';
import { START_HERE_LESSONS } from '../utils/resetCourse';
import { useRootedVideos, videosForSlot, type RootedVideo } from '../utils/rootedVideos';
import { RootedSheet } from './RootedSheet';
import { YouTubeEmbed, extractYouTubeId, isYouTubeUrl } from './YouTubeEmbed';

function Sheet({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const sheetRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => {
      const sheets = document.querySelectorAll('[data-rooted-video-sheet]');
      if (event.key === 'Escape' && sheets[sheets.length - 1] === sheetRef.current) onClose();
    };
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  return (
    <div ref={sheetRef} data-rooted-video-sheet className="fixed inset-0 z-[60] flex items-end sm:items-center justify-center bg-[var(--border-strong)] p-4">
      <div role="dialog" aria-modal="true" aria-label={title} className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl bg-[var(--bg-card)] border border-[var(--border-subtle)] p-5 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h2 className="font-semibold text-[var(--text-main)]">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Schließen" className="p-2 rounded-lg hover:bg-[var(--bg-muted)]">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function VideoContent({ video }: { video: RootedVideo }) {
  if (!isPlayable(video)) return null;
  if (isYouTubeUrl(video.url)) return <YouTubeEmbed url={video.url} title={video.title} />;
  return <video controls playsInline preload="metadata" src={video.url} title={video.title} className="aspect-video w-full rounded-xl bg-[var(--bg-muted)]" />;
}

export function isPlayable(video: RootedVideo): boolean {
  try {
    if (new URL(video.url).protocol !== 'https:') return false;
    return !isYouTubeUrl(video.url) || !!extractYouTubeId(video.url);
  } catch {
    return false;
  }
}

function StartHereVideos({
  videos,
  fullSheet = false,
  subtitle,
  emptyHint,
  showHeading = true,
}: {
  videos: RootedVideo[];
  fullSheet?: boolean;
  subtitle?: string;
  emptyHint?: string;
  showHeading?: boolean;
}) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const selected = videos.find((video) => video.id === selectedId);
  useEffect(() => {
    if (selectedId && !selected) setSelectedId(null);
  }, [selectedId, selected]);
  if (!videos.length) {
    if (!fullSheet) return null;
    return (
      <section className="space-y-2">
        {showHeading && <h2 className="t-body-l text-[var(--text-main)]">Start hier</h2>}
        {subtitle && <p className="t-meta">{subtitle}</p>}
        <ul className="space-y-2">
          {START_HERE_LESSONS.map((title) => (
            <li key={title} className="t-body flex min-h-11 items-center text-[var(--text-main)]">{title}</li>
          ))}
        </ul>
        {emptyHint && <p className="t-meta">{emptyHint}</p>}
      </section>
    );
  }
  const player = selected ? <VideoContent video={selected} /> : null;
  return (
    <section className={fullSheet ? 'space-y-2' : 'rooted-card p-4 space-y-3'}>
      {showHeading && (
        <h2 className={fullSheet ? 't-body-l text-[var(--text-main)]' : 'font-semibold text-[var(--text-main)]'}>Start hier</h2>
      )}
      {fullSheet && subtitle && <p className="t-meta">{subtitle}</p>}
      <div className="space-y-1">
        {videos.map((video) => (
          <button
            key={video.id}
            type="button"
            onClick={() => setSelectedId(video.id)}
            className={`block w-full rounded-lg text-left text-[var(--text-main)] hover:bg-[var(--bg-muted)] ${fullSheet ? 't-body min-h-11 px-3 py-2' : 'p-2 text-sm'}`}
          >
            {video.title}
          </button>
        ))}
      </div>
      {selected && player && (
        fullSheet ? (
          <RootedSheet title={selected.title} ariaLabel={selected.title} onClose={() => setSelectedId(null)}>
            <div className="h-full overflow-y-auto p-4">{player}</div>
          </RootedSheet>
        ) : (
          <Sheet title={selected.title} onClose={() => setSelectedId(null)}>{player}</Sheet>
        )
      )}
    </section>
  );
}

export function StartHereList({
  settings,
  fullSheet = false,
  subtitle,
  emptyHint,
  showHeading = true,
}: {
  settings?: SupabaseSettings;
  fullSheet?: boolean;
  subtitle?: string;
  emptyHint?: string;
  showHeading?: boolean;
}) {
  const videos = videosForSlot(useRootedVideos(settings), 'start').filter(isPlayable);
  return (
    <StartHereVideos
      videos={videos}
      fullSheet={fullSheet}
      subtitle={subtitle}
      emptyHint={emptyHint}
      showHeading={showHeading}
    />
  );
}

export function PracticeEntry({ settings }: { settings?: SupabaseSettings }) {
  const videos = useRootedVideos(settings).filter(isPlayable);
  const [sheet, setSheet] = useState<'morning' | 'evening' | null>(null);
  const evening = videosForSlot(videos, 'evening-bodyscan');
  const morning = videosForSlot(videos, 'morning-meditation').length > 0 || videosForSlot(videos, 'morning-movement').length > 0;
  useEffect(() => {
    if ((sheet === 'morning' && !morning) || (sheet === 'evening' && !evening.length)) setSheet(null);
  }, [sheet, morning, evening.length]);
  if (!morning && !evening.length) return null;
  return (
    <>
      <div className="flex flex-wrap gap-3 text-xs">
        {morning && <button type="button" onClick={() => setSheet('morning')} className="font-semibold text-[var(--accent)]">Morgen-Stack →</button>}
        {evening.length > 0 && <button type="button" onClick={() => setSheet('evening')} className="font-semibold text-[var(--accent)]">Body-Scan →</button>}
      </div>
      {sheet === 'morning' && (
        <Sheet title="Morgen-Stack" onClose={() => setSheet(null)}>
          <PracticeSteps videos={videos} />
        </Sheet>
      )}
      {sheet === 'evening' && (
        <Sheet title="Body-Scan" onClose={() => setSheet(null)}>
          {evening.map((video) => <div key={video.id} className="space-y-2"><h3 className="text-sm font-semibold">{video.title}</h3><VideoContent video={video} /></div>)}
        </Sheet>
      )}
    </>
  );
}

export function PracticeSteps({ videos }: { videos: RootedVideo[] }) {
  return (
    <ol className="space-y-4 text-sm text-[var(--text-main)]">
      {([['Meditation', 'morning-meditation'], ['Bewegung', 'morning-movement']] as const).map(([label, slot]) => (
        <li key={slot} className="space-y-2">
          <h3 className="font-semibold">{label}</h3>
          {videosForSlot(videos, slot).filter(isPlayable).map((video) => <div key={video.id} className="space-y-2"><p>{video.title}</p><VideoContent video={video} /></div>)}
        </li>
      ))}
      <li><h3 className="font-semibold">Morning Pages</h3><p className="text-[var(--text-muted)]">Schreibe frei.</p></li>
    </ol>
  );
}

export function DayPracticeVideos({ videos, day }: { videos: RootedVideo[]; day: number }) {
  return (
    <>
      {videosForSlot(videos, 'day', day).filter(isPlayable).map((video) => (
        <section key={video.id} className="space-y-2 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-3.5">
          <h3 className="text-sm font-semibold text-[var(--text-main)]">{video.title}</h3>
          <VideoContent video={video} />
        </section>
      ))}
    </>
  );
}
