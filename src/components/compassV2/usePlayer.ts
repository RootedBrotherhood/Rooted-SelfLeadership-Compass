import { useEffect, useRef, useState } from 'react';
import ufer from './audio/ufer.mp3';
import licht from './audio/licht.mp3';
import weite from './audio/weite.mp3';

export const sources = [ufer, licht, weite];
export const validTrack = (n: unknown) => typeof n === 'number' && !!sources[n] ? n : 0;
export const validLevel = (n: unknown, fallback: number) =>
  typeof n === 'number' && n >= 0 && n <= 100 ? n : fallback;

// Create the player only on a user gesture. The media source streams the chosen track.
// A gain node also allows volume changes on browsers with a read-only media volume.
export function usePlayer(level: number) {
  const ref = useRef<{ audio: HTMLAudioElement; gain?: GainNode; ctx?: AudioContext; track: number }>();
  const [active, setActive] = useState(false);
  const [failed, setFailed] = useState(false);
  const request = useRef(0);

  function setGain(value: number) {
    const p = ref.current;
    if (!p) return;
    if (p.gain && p.ctx) p.gain.gain.setTargetAtTime(value / 100, p.ctx.currentTime, .1);
    else p.audio.volume = value / 100;
  }
  useEffect(() => { setGain(level); }, [level]);
  useEffect(() => () => {
    request.current++;
    const p = ref.current;
    if (!p) return;
    p.audio.pause();
    p.audio.removeAttribute('src');
    p.audio.load();
    p.gain?.disconnect();
    void p.ctx?.close().catch(() => undefined);
    ref.current = undefined;
  }, []);
  function play(track: number) {
    const id = ++request.current;
    setFailed(false);
    try {
      if (!ref.current) {
        const audio = new Audio();
        audio.loop = true;
        ref.current = { audio, track: -1 };
        if (window.AudioContext) {
          const ctx = new AudioContext();
          const gain = ctx.createGain();
          gain.gain.value = 0;
          ctx.createMediaElementSource(audio).connect(gain).connect(ctx.destination);
          ref.current = { audio, ctx, gain, track: -1 };
        }
      }
      const player = ref.current;
      if (player.track !== track) {
        player.audio.src = sources[validTrack(track)];
        player.track = track;
        if (player.gain) player.gain.gain.value = 0;
      }
      setGain(level);
      setActive(true);
      void Promise.all([player.ctx?.resume(), player.audio.play()]).catch(() => {
        if (id !== request.current) return;
        player.audio.pause();
        setFailed(true);
        setActive(false);
      });
    } catch { setFailed(true); setActive(false); }
  }
  function stop() {
    request.current++;
    ref.current?.audio.pause();
    setActive(false);
  }
  return { play, stop, active, failed };
}
