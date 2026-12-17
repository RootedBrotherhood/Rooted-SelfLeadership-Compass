import { Mentor } from './Mentor';
import { useTexts } from './texts';
import { useEffect, useRef, useState } from 'react';
import { Check, Minus, Music2, Pause, Play, Plus, VolumeX } from 'lucide-react';
import { useView } from './useCompass';
import { Sheet, CTA } from './ui';
import { Particles } from './Particles';
import { usePlayer, validLevel, validTrack } from './usePlayer';
import { TrackPicker, Volume } from './Music';

const presets = [1, 3, 5, 10, 15, 20, 30, 45, 60];
export const validMinutes = (n: number) => Number.isInteger(n) && n >= 1 && n <= 180;

export function Presence() {
  const { words, t } = useTexts();
  const { extras, date, close, update } = useView();
  const pref = extras.meditation;
  const [input, edit] = useState(String(pref?.minutes ?? 3));
  const minutes = Number(input);
  const [remaining, setRemaining] = useState<number | null>(null);
  const [paused, pause] = useState(false);
  const [guided, guide] = useState(pref?.guided ?? true);
  const [music, showMusic] = useState(false);
  const [track, select] = useState(pref && pref.track !== -1 ? validTrack(pref.track) : -1);
  const [level, volume] = useState(validLevel(pref?.level, 30));
  const player = usePlayer(level);
  const running = remaining != null && remaining > 0 && !paused;
  const counted = useRef(false);
  const duration = useRef(0);
  const end = useRef(0);
  const active = remaining !== null && remaining > 0;
  const valid = validMinutes(minutes) && /^\d+$/.test(input);
  const defaultMinutes = valid ? minutes : pref?.minutes ?? 3;
  const save = () => update({ meditation: { track, level, minutes: defaultMinutes, guided } });
  useEffect(() => {
    if (!running) return;
    const tick = () => setRemaining(Math.max(0, Math.ceil((end.current - Date.now()) / 1000)));
    const id = window.setInterval(tick, 250);
    document.addEventListener('visibilitychange', tick);
    return () => { clearInterval(id); document.removeEventListener('visibilitychange', tick); };
  }, [running]);
  useEffect(() => {
    if (remaining !== 0 || counted.current) return;
    counted.current = true;
    player.stop();
    showMusic(false);
    update({ presence: { ...extras.presence, [date]: (extras.presence?.[date] || 0) + duration.current } });
  }, [remaining, date, extras.presence, update]);

  function begin() {
    if (!valid) return;
    save();
    duration.current = minutes;
    end.current = Date.now() + minutes * 60000;
    setRemaining(minutes * 60);
    if (track !== -1) player.play(track);
  }
  function toggle() {
    if (!remaining) return;
    if (paused) {
      end.current = Date.now() + remaining * 1000;
      if (track !== -1) player.play(track);
    } else {
      player.stop();
      setRemaining(Math.max(0, Math.ceil((end.current - Date.now()) / 1000)));
    }
    pause(!paused);
  }
  function adjust(delta: number) {
    edit(String(Math.min(180, Math.max(1, defaultMinutes + delta))));
  }
  const elapsed = duration.current * 60 - (remaining || 0);
  const cue = Math.min(words.prompts.length - 1, Math.floor(elapsed / (duration.current * 60) * words.prompts.length));
  return <Sheet title={words.presence}>
    {remaining === null && <Mentor area="presence"/>}
    <div className="stillness">
      {music ? <div className="soundChoice">
        <h3>{t.track}</h3>
        <TrackPicker quiet selected={track} playing={player.active} choose={next => {
          select(next);
          if (next === -1 || (next === track && player.active)) player.stop();
          else player.play(next);
        }}/>
        <Volume level={level} set={volume}/>
        <button className="primary" onClick={() => {
          save();
          if (!running || track === -1) player.stop();
          else if (!player.active) player.play(track);
          showMusic(false);
        }}>{t.choose}<Check size={18}/></button>
      </div> : <>
        <div className="nebula">
          <Particles paused={paused || remaining === 0}/>
          {remaining === null ? <div className="duration">
            <div className="minutes">
              <button aria-label={t.shorter} disabled={valid && minutes === 1} onClick={() => adjust(-1)}><Minus/></button>
              <input aria-label={t.time} type="number" inputMode="numeric" min="1" max="180" step="1"
                value={input} onFocus={e => e.currentTarget.select()} onChange={e => edit(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') begin(); }}/>
              <button aria-label={t.longer} disabled={valid && minutes === 180} onClick={() => adjust(1)}><Plus/></button>
            </div>
            <span>{minutes === 1 ? t.minute : t.minutes}</span>
          </div> : remaining === 0 ? <div className="arrived"><Check size={36}/><p>{words.ended}</p></div> :
          <div className="timer" role="timer" aria-label={t.timer}>
            {Math.floor(remaining / 60)}:{String(remaining % 60).padStart(2, '0')}
          </div>}
        </div>
        {remaining === null ? <>
          {!valid && <small role="alert">{t.valid}</small>}
          <div className="durations" aria-label={t.time}>
            {presets.map(m => <button key={m} aria-label={m + ' ' + words.min} aria-pressed={minutes === m}
              onClick={() => edit(String(m))}>{m}</button>)}
          </div>
          <div className="guidance">
            {[words.still, t.silent].map((label, index) => <button key={label} aria-pressed={guided === !index}
              onClick={() => guide(!index)}>{label}</button>)}
          </div>
        </> : active && guided && <blockquote aria-live="polite">{words.prompts[cue]}</blockquote>}
        {remaining !== 0 && <button className="soundButton" aria-label={t.open} onClick={() => showMusic(true)}>
          {track === -1 ? <VolumeX size={18}/> : <Music2 size={18}/>}
          {track === -1 ? t.quiet : t.tracks[track].title}
          <span>{t.music}</span>
        </button>}
        {remaining === null ? <button className="primary" disabled={!valid} onClick={begin}>
          <Play size={18}/>{words.presenceStart}</button> :
          remaining === 0 ? <CTA onClick={close}>{t.done}</CTA> : <div className="stillTools">
            <button className="primary" onClick={toggle}>{paused ? <Play/> : <Pause/>}{paused ? words.play : words.pause}</button>
            <button onClick={close}>{words.leave}</button>
          </div>}
      </>}
      {player.failed && <small role="alert">{t.unavailable}</small>}
    </div>
  </Sheet>;
}
