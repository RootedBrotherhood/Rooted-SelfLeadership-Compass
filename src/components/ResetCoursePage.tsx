import { useEffect, useMemo, useState } from 'react';
import { getChapterWorldById, getResetVideoByDay } from '../data/lernweltCatalog';
import { getResetCurriculum } from '../data/resetCurriculum';
import type { ChapterWorld, Language, LernweltLesson, SupabaseSettings } from '../types';
import { formatShortDate, getLocalDateString } from '../utils/date';
import {
  RESET_DAY_MODULES,
  courseDayFromRequest,
  dayListTitle,
  soloResetDay,
  videosByDay,
  type LiveResetVideo,
} from '../utils/resetCourse';
import { useResetVideos, type ResetVideoLoad } from '../utils/resetVideos';
import { RootedSheet } from './RootedSheet';
import { StartHereList } from './RootedVideoSections';
import { YouTubeEmbed, extractYouTubeId, isYouTubeUrl } from './YouTubeEmbed';

type OpenTarget = number | 'brotherhood' | null;

const primaryButton =
  'inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--accent)] px-4 text-[var(--accent-text)] t-label';

function pick(language: Language, de: string, en: string, lv: string): string {
  if (language === 'en') return en;
  if (language === 'lv') return lv;
  return de;
}

export function resetVideoKind(video: LiveResetVideo | undefined): 'youtube' | 'file' | 'missing' {
  if (!video) return 'missing';
  if (!isYouTubeUrl(video.url)) return 'file';
  return extractYouTubeId(video.url) ? 'youtube' : 'missing';
}

function dayName(language: Language, day: number): string {
  if (language === 'en') return `Day ${day}`;
  if (language === 'lv') return `${day}. diena`;
  return `Tag ${day}`;
}

export function ResetDayPanel({
  day,
  language,
  video,
  status,
  onOpenLesson,
}: {
  day: number;
  language: Language;
  video?: LiveResetVideo;
  status: ResetVideoLoad['status'];
  onOpenLesson?: () => void;
}) {
  const kind = status === 'ready' ? resetVideoKind(video) : 'missing';
  const frame = getResetCurriculum(language).find((entry) => entry.dayNumber === day);
  const title = video?.title || getResetVideoByDay(day)?.title || dayName(language, day);
  const note =
    status === 'loading'
      ? pick(language, 'Einen Moment.', 'One moment.', 'Mirklīti.')
      : status === 'signed-out'
        ? pick(language, 'Melde dich an, um das Video zu sehen.', 'Sign in to watch the video.', 'Piesakies, lai skatītos video.')
        : status === 'error' || status === 'unavailable'
          ? pick(language, 'Das Video lässt sich gerade nicht laden.', 'The video cannot be loaded right now.', 'Video šobrīd nevar ielādēt.')
          : kind === 'missing'
            ? pick(language, 'Für diesen Tag liegt noch kein Video bereit.', 'No video is ready for this day yet.', 'Šai dienai video vēl nav.')
            : null;

  return (
    <div className="space-y-6">
      {frame && <p className="t-body-l text-[var(--text-main)]">{frame.compassCompanion.impulse}</p>}
      {kind === 'youtube' && video && <YouTubeEmbed url={video.url} title={title} />}
      {kind === 'file' && video && (
        <video
          controls
          playsInline
          preload="metadata"
          src={video.url}
          title={title}
          className="aspect-video w-full rounded-xl bg-[var(--bg-muted)]"
        />
      )}
      {kind === 'youtube' && (
        <p className="t-meta">{pick(language, 'Wiedergabe über YouTube.', 'Playback via YouTube.', 'Atskaņošana caur YouTube.')}</p>
      )}
      {kind === 'file' && (
        <p className="t-meta">
          {pick(language, 'Wiedergabe über den hinterlegten Link.', 'Playback via the provided link.', 'Atskaņošana caur norādīto saiti.')}
        </p>
      )}
      {note && <p className="t-body text-[var(--text-main)]">{note}</p>}
      {frame && <p className="t-body text-[var(--text-main)]">{frame.compassCompanion.microAction}</p>}
      {onOpenLesson && (
        <button type="button" onClick={onOpenLesson} className={`${primaryButton} w-full`}>
          {pick(language, 'Lektion öffnen', 'Open the lesson', 'Atvērt nodarbību')}
        </button>
      )}
    </div>
  );
}

export function ResetCoursePage({
  language,
  settings,
  currentDay,
  resetStartDate,
  requestedDay = null,
  videoLoad,
  onOpenLesson,
  onRequestHandled,
  onStartSoloReset,
}: {
  language: Language;
  settings?: SupabaseSettings;
  currentDay?: number;
  resetStartDate?: string;
  requestedDay?: number | null;
  videoLoad?: ResetVideoLoad;
  onOpenLesson: (lesson: LernweltLesson, world?: ChapterWorld) => void;
  onRequestHandled?: () => void;
  onStartSoloReset?: (start: { startDate: string; currentDay: number }) => void;
}) {
  const fetched = useResetVideos(settings);
  const load = videoLoad ?? fetched;
  const byDay = useMemo(
    () => (load.status === 'ready' ? videosByDay(load.videos) : new Map<number, LiveResetVideo>()),
    [load]
  );
  const [open, setOpen] = useState<OpenTarget>(() => courseDayFromRequest(requestedDay));
  const [startOpen, setStartOpen] = useState(false);
  const [startDate, setStartDate] = useState(() => getLocalDateString());

  useEffect(() => {
    const day = courseDayFromRequest(requestedDay);
    if (day) setOpen(day);
  }, [requestedDay]);

  const close = () => {
    setOpen(null);
    onRequestHandled?.();
  };

  const openLesson = (day: number) => {
    const lesson = getResetVideoByDay(day);
    const world = lesson?.linkedWorldId ? getChapterWorldById(lesson.linkedWorldId) : undefined;
    const basics = world?.lessons[0];
    if (!lesson || !world || !basics) return;
    onOpenLesson(basics, world);
    close();
  };

  const beginSolo = () => {
    const day = soloResetDay(startDate, getLocalDateString());
    if (day === null || !onStartSoloReset) return;
    onStartSoloReset({ startDate, currentDay: day });
    setStartOpen(false);
    if (day >= 1) setOpen(day);
  };

  const activeDay = typeof currentDay === 'number' && currentDay >= 1 && currentDay <= 10 ? currentDay : null;
  const preparing = typeof currentDay === 'number' && currentDay < 1;
  const moduleCopy = {
    physiology: {
      title: 'Physiology — State',
      line: pick(language, 'Zustand. Tage 1–3.', 'State. Days 1–3.', 'Stāvoklis. 1.–3. diena.'),
    },
    psychology: {
      title: 'Psychology — Pattern',
      line: pick(language, 'Muster. Tage 4–7.', 'Pattern. Days 4–7.', 'Paraugi. 4.–7. diena.'),
    },
    philosophy: {
      title: 'Philosophy — Direction',
      line: pick(language, 'Richtung. Tage 8–10.', 'Direction. Days 8–10.', 'Virziens. 8.–10. diena.'),
    },
  } as const;

  const openDay = typeof open === 'number' ? open : null;
  const openVideo = openDay ? byDay.get(openDay) : undefined;
  const openTitle = openDay
    ? openVideo?.title || getResetVideoByDay(openDay)?.title || dayName(language, openDay)
    : '';

  return (
    <div className="mx-auto max-w-3xl space-y-8" aria-label={pick(language, 'Reset-Kurs', 'Reset course', 'Reset kurss')}>
      <header className="space-y-3">
        <h1 className="t-title text-[var(--text-main)]">Reset</h1>
        <p className="t-body text-[var(--text-main)]">
          {pick(language, 'Zehn Tage, jederzeit offen.', 'Ten days, open any time.', 'Desmit dienas, vienmēr atvērtas.')}
        </p>
        {activeDay && (
          <button type="button" className={primaryButton} onClick={() => setOpen(activeDay)}>
            {pick(language, `Tag ${activeDay} öffnen`, `Open day ${activeDay}`, `Atvērt ${activeDay}. dienu`)}
          </button>
        )}
        {!activeDay && !preparing && (
          <button type="button" className={primaryButton} onClick={() => setStartOpen(true)}>
            {pick(language, 'Allein starten', 'Start on your own', 'Sākt vienatnē')}
          </button>
        )}
        {preparing && (
          <p className="t-body text-[var(--text-main)]">
            {resetStartDate
              ? pick(
                  language,
                  `Start am ${formatShortDate(resetStartDate, language)}.`,
                  `Starts on ${formatShortDate(resetStartDate, language)}.`,
                  `Sākas ${formatShortDate(resetStartDate, language)}.`
                )
              : pick(language, 'Dein Reset ist vorbereitet.', 'Your reset is prepared.', 'Tavs resets ir sagatavots.')}
          </p>
        )}
      </header>

      <section data-reset-module="start" className="space-y-2">
        <StartHereList
          settings={settings}
          fullSheet
          subtitle={pick(language, 'Sieben Schritte vor Tag 1.', 'Seven steps before day 1.', 'Septiņi soļi pirms 1. dienas.')}
          emptyHint={pick(
            language,
            'Nach der Anmeldung kannst du sie abspielen.',
            'After you sign in, you can play them.',
            'Pēc pieteikšanās vari tās skatīties.'
          )}
        />
      </section>

      {RESET_DAY_MODULES.map((module) => (
        <section key={module.id} data-reset-module={module.id} className="space-y-3">
          <div className="space-y-1">
            <h2 className="t-body-l text-[var(--text-main)]">{moduleCopy[module.id].title}</h2>
            <p className="t-meta">{moduleCopy[module.id].line}</p>
          </div>
          <div className="space-y-2">
            {module.days.map((day) => {
              const lesson = getResetVideoByDay(day);
              const current = day === activeDay;
              return (
                <button
                  key={day}
                  type="button"
                  data-reset-day={day}
                  aria-current={current ? 'true' : undefined}
                  onClick={() => {
                    const next = courseDayFromRequest(day);
                    if (next) setOpen(next);
                  }}
                  className={`flex min-h-11 w-full items-center gap-4 rounded-xl border px-4 py-3 text-left ${
                    current
                      ? 'border-[var(--accent)] bg-[var(--bg-accent-soft)]'
                      : 'border-[var(--border-subtle)] bg-[var(--bg-card)]'
                  }`}
                >
                  <span className="t-label shrink-0 text-[var(--text-main)]">{dayName(language, day)}</span>
                  <span className="t-body text-[var(--text-main)]">{lesson ? dayListTitle(lesson.title, day) : dayName(language, day)}</span>
                  {current && (
                    <span className="t-meta ml-auto">{pick(language, 'Dein Tag', 'Your day', 'Tava diena')}</span>
                  )}
                </button>
              );
            })}
          </div>
        </section>
      ))}

      <section data-reset-module="brotherhood" className="space-y-3">
        <div className="space-y-1">
          <h2 className="t-body-l text-[var(--text-main)]">Brotherhood</h2>
          <p className="t-meta">{pick(language, 'Abschluss nach Tag 10.', 'After day 10.', 'Pēc 10. dienas.')}</p>
        </div>
        <button
          type="button"
          onClick={() => setOpen('brotherhood')}
          className="t-body flex min-h-11 w-full items-center rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 text-left text-[var(--text-main)]"
        >
          {pick(language, 'Abschlusskreis öffnen', 'Open the closing circle', 'Atvērt noslēguma apli')}
        </button>
      </section>

      {openDay && (
        <RootedSheet title={openTitle} ariaLabel={openTitle} closeLabel={pick(language, 'Schließen', 'Close', 'Aizvērt')} onClose={close}>
          <div className="h-full overflow-y-auto px-4 pb-8">
            <div className="mx-auto max-w-3xl py-4">
              <ResetDayPanel
                day={openDay}
                language={language}
                video={openVideo}
                status={load.status}
                onOpenLesson={getResetVideoByDay(openDay)?.linkedWorldId ? () => openLesson(openDay) : undefined}
              />
            </div>
          </div>
        </RootedSheet>
      )}

      {open === 'brotherhood' && (
        <RootedSheet
          title="Brotherhood"
          ariaLabel="Brotherhood"
          closeLabel={pick(language, 'Schließen', 'Close', 'Aizvērt')}
          onClose={close}
        >
          <div className="flex h-full items-center px-6">
            <p className="t-body-l text-[var(--text-main)]">
              {pick(
                language,
                'Abschlusskreis und ein Satz, den du teilen magst. Der Brief bleibt bei dir.',
                'A closing circle and one sentence you may share. The letter stays with you.',
                'Noslēguma aplis un viens teikums, ar ko vari dalīties. Vēstule paliek pie tevis.'
              )}
            </p>
          </div>
        </RootedSheet>
      )}

      {startOpen && (
        <RootedSheet
          title={pick(language, 'Allein starten', 'Start on your own', 'Sākt vienatnē')}
          ariaLabel={pick(language, 'Allein starten', 'Start on your own', 'Sākt vienatnē')}
          closeLabel={pick(language, 'Schließen', 'Close', 'Aizvērt')}
          onClose={() => setStartOpen(false)}
          footer={
            <button type="button" className={`${primaryButton} w-full`} onClick={beginSolo}>
              {pick(language, 'Reset beginnen', 'Begin the reset', 'Sākt resetu')}
            </button>
          }
        >
          <div className="flex h-full flex-col justify-center gap-6 px-6">
            <p className="t-body-l text-[var(--text-main)]">
              {pick(
                language,
                'Du startest allein, an dem Tag, den du wählst.',
                'You start on your own, on the day you choose.',
                'Tu sāc vienatnē, dienā, kuru izvēlies.'
              )}
            </p>
            <label className="flex flex-col gap-2" htmlFor="solo-reset-date">
              <span className="t-label text-[var(--text-main)]">{pick(language, 'Startdatum', 'Start date', 'Sākuma datums')}</span>
              <input
                id="solo-reset-date"
                type="date"
                value={startDate}
                onChange={(event) => setStartDate(event.target.value)}
                className="t-body min-h-11 rounded-lg border border-[var(--border-subtle)] bg-[var(--input-bg)] px-3 text-[var(--text-main)]"
              />
            </label>
          </div>
        </RootedSheet>
      )}
    </div>
  );
}
