import { useTexts } from './texts';
import { createContext, useContext, useEffect, useRef, type ReactNode } from 'react';
import { Check, Music2, Pause, Play, Volume1, Volume2, VolumeX } from 'lucide-react';
import { useView } from './useCompass';
import { Sheet } from './ui';
import { usePlayer, validLevel, validTrack } from './usePlayer';

const scene = [0, 1, 3];

function useBackground() {
  const { extras, update, panel, room } = useView();
  const track = validTrack(extras.music?.track);
  const level = validLevel(extras.music?.level, 38);
  const player = usePlayer(level);
  const { play, stop } = player;
  const blocked = panel?.kind === 'presence' || panel?.kind === 'voice' || room != null;
  const resume = useRef(false);
  useEffect(() => {
    if (blocked) {
      resume.current = player.active;
      if (resume.current) stop();
    } else if (resume.current) {
      resume.current = false;
      play(track);
    }
  }, [blocked]);
  return { ...player, track, level,
    toggle: () => player.active ? stop() : play(track),
    choose: (next: number) => {
      update({ music: { track: next, level } });
      if (blocked || (track === next && player.active)) stop();
      else play(next);
    },
    volume: (next: number) => update({ music: { track, level: next } }),
  };
}
const Background = createContext<ReturnType<typeof useBackground> | null>(null);
export function SoundProvider({ children }: { children: ReactNode }) {
  const player = useBackground();
  return <Background.Provider value={player}>{children}</Background.Provider>;
}
export function useMusic() { return useContext(Background)!; }

export function MirrorPlayer() {
  const { t } = useTexts();
  const { open } = useView();
  const music = useMusic();
  return <div className="mirrorMusic">
    <button className="circle glass" aria-label={music.active ? t.stop : t.play} aria-pressed={music.active} onClick={music.toggle}>
      {music.active ? <Pause size={18}/> : <Music2 size={20}/>}
    </button>
    <button className="desktop" aria-label={t.track} onClick={() => open({ kind: 'music' })}>{t.tracks[music.track].title}</button>
    {music.failed && <small role="alert">{t.unavailable}</small>}
  </div>;
}

export function Volume({ level, set }: { level: number; set: (value: number) => void }) {
  const { t } = useTexts();
  return <div className="musicVolume">
    {level ? <Volume1 size={20}/> : <VolumeX size={20}/>}
    <input type="range" min="0" max="100" step="1" value={level} aria-label={t.volume}
      onChange={event => set(Number(event.target.value))}/>
    <Volume2 size={20}/>
  </div>;
}

export function TrackPicker({ selected, playing, choose, quiet = false }: {
  selected: number; playing: boolean; choose: (index: number) => void; quiet?: boolean;
}) {
  const { t } = useTexts();
  return <div className="trackRows">
    {quiet && <button aria-pressed={selected === -1} onClick={() => choose(-1)}>
      <span className="album"><VolumeX size={20}/></span>{t.quiet}{selected === -1 && <Check size={18}/>}
    </button>}
    {t.tracks.map((option, i) =>
      <button key={i} aria-pressed={selected === i} onClick={() => choose(i)}>
        <span className="album" data-land={scene[i]}>
          {selected === i && playing ? <Pause size={18}/> : <Play size={18}/>}
        </span>
        <span>{option.title}<small>{option.sound}</small></span>
        {selected === i && <Check size={18}/>}
      </button>)}
  </div>;
}

export function MusicPanel() {
  const { t } = useTexts();
  const player = useMusic();
  return <Sheet title={t.music}>
    <TrackPicker selected={player.track} playing={player.active} choose={player.choose}/>
    <Volume level={player.level} set={player.volume}/>
    <small>{t.musicHint}</small>
    {player.failed && <p role="alert">{t.unavailable}</p>}
  </Sheet>;
}
