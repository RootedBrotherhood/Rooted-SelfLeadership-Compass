import { useTexts } from './texts';
import { useEffect, useRef, useState } from 'react';
import { Hand, LogOut, Mic, MicOff, Volume2, VolumeX } from 'lucide-react';
import type { DailyCall, DailyParticipant } from '@daily-co/daily-js';
import { useView } from './useCompass';
import { CTA, Sheet } from './ui';
import { Avatar, Guide } from './Avatar';
import { getSupabaseClient } from '../../utils/supabaseClient';
import { berlin, duration } from './schedule';

function RemoteSound({ track, muted }: { track: MediaStreamTrack; muted: boolean }) {
  const { t } = useTexts();
  const ref = useRef<HTMLAudioElement>(null);
  const [blocked, block] = useState(false);
  useEffect(() => {
    const node = ref.current;
    if (!node) return;
    let active = true;
    node.srcObject = new MediaStream([track]);
    void node.play().then(() => active && block(false)).catch(() => active && block(true));
    return () => { active = false; node.pause(); node.srcObject = null; };
  }, [track]);
  return <>
    <audio muted={muted} ref={ref}/>
    {blocked && !muted && <button onClick={() => {
      void ref.current?.play().then(() => block(false)).catch(() => block(true));
    }}>{t.enable}</button>}
  </>;
}

type Phase = 'ready' | 'joining' | 'in' | 'failed' | 'ended';
export function Voice({ starts }: { starts: string }) {
  const { t, copy } = useTexts();
  const { close, extras, state, userId } = useView();
  const [phase, setPhase] = useState<Phase>('ready');
  const current = useRef<DailyCall | null>(null);
  const attempt = useRef(0);
  const [people, list] = useState<DailyParticipant[]>([]);
  const [speaker, speaking] = useState('');
  const [muted, mute] = useState<string[]>([]);
  const [alias, name] = useState(extras.figure.name || t.guest);
  const [micError, report] = useState(false);
  const [hand, raise] = useState(false);
  const end = Date.parse(starts) + duration;
  const mine = people.find(p => p.local);

  function release() {
    attempt.current++;
    const call = current.current;
    current.current = null;
    if (!call) return;
    // Destroy even if the microphone has already been disconnected externally.
    try {
      if (call.meetingState() === 'joined-meeting') call.setLocalAudio(false, { forceDiscardTrack: true });
    } finally { void call.destroy().catch(() => undefined); }
  }

  useEffect(() => {
    const timeout = window.setTimeout(() => { release(); setPhase('ended'); }, Math.max(0, end - Date.now()));
    function leave() { release(); setPhase('ended'); }
    window.addEventListener('pagehide', leave);
    return () => { clearTimeout(timeout); window.removeEventListener('pagehide', leave); release(); };
  }, [end]);

  async function join() {
    if (Date.now() >= end || !alias.trim() || !userId || current.current) return;
    const id = ++attempt.current;
    setPhase('joining');
    list([]);
    raise(false);
    report(false);
    try {
      const client = getSupabaseClient(state.supabaseSettings);
      if (!client) throw new Error();
      const { data, error } = await client.functions.invoke('rooted-fire', { body: { starts, alias: alias.trim() } });
      if (id !== attempt.current) return;
      if (error || !data?.token || !data.url) throw new Error();
      const Daily = (await import('@daily-co/daily-js')).default;
      if (id !== attempt.current) return;
      const call = Daily.createCallObject({
        videoSource: false, startVideoOff: true, startAudioOff: true,
        dailyConfig: { alwaysIncludeMicInPermissionPrompt: false, alwaysIncludeCamInPermissionPrompt: false },
      });
      current.current = call;
      const refresh = () => {
        if (current.current === call) list(Object.values(call.participants()).map(person => ({ ...person })));
      };
      function finish(result: Phase) {
        if (current.current !== call) return;
        release();
        setPhase(result);
      }
      call.on('participant-joined', refresh).on('participant-updated', refresh).on('participant-left', refresh)
        .on('track-started', refresh).on('track-stopped', refresh)
        .on('active-speaker-change', event => { if (current.current === call) speaking(event?.activeSpeaker.peerId || ''); })
        .on('camera-error', () => { if (current.current === call) report(true); })
        .on('left-meeting', () => finish('ended')).on('error', () => finish('failed'));
      await call.join({ url: data.url, token: data.token });
      if (current.current !== call) return;
      refresh();
      setPhase('in');
    } catch {
      if (id !== attempt.current) return;
      release();
      setPhase('failed');
    }
  }

  return <Sheet title={t.live} label={berlin(new Date(starts)).slice(11) + ' · ' + copy.campFire}>
    {phase === 'ready' && <form onSubmit={e => { e.preventDefault(); void join(); }}>
      <p>{t.consent}</p>
      <label>{t.alias}<input required maxLength={28} value={alias} onChange={e => name(e.target.value)}/></label>
      <small>{t.noRecording}</small>
      <CTA>{t.join}</CTA>
    </form>}
    {phase === 'joining' && <p role="status">{t.connecting}</p>}
    {phase === 'failed' && <><p role="alert">{t.error}</p><CTA onClick={() => void join()}>{t.retry}</CTA></>}
    {phase === 'ended' && <><p>{t.ended}</p><CTA onClick={close}>{copy.close}</CTA></>}
    {phase === 'in' && <>
      {people.length === 1 && <p>{t.alone}</p>}
      <div className="attendees">
        {people.map((p, index) => {
          const id = p.session_id;
          const silent = muted.includes(id);
          const track = p.tracks.audio.persistentTrack;
          const raised = p.local ? hand : (p.userData as { hand?: unknown } | null)?.hand === true;
          return <div key={id} className="line">
            {p.local ? <Avatar figure={extras.figure} head/> : <Guide index={index % 4} small/>}
            <span>{p.local ? copy.you : p.user_name || t.guest}
              <small>{silent ? t.quietHere : !p.audio ? t.present : speaker === id ? t.speaking : t.micOn}</small></span>
            {raised && <Hand aria-label={t.hand} size={20}/>}
            {!p.local && <>
              {track && <RemoteSound track={track} muted={silent}/>}
              <button aria-pressed={silent} aria-label={(silent ? t.listen : t.mute) + ' · ' + p.user_name}
                onClick={() => mute(old => silent ? old.filter(x => x !== id) : [...old, id])}>
                {silent ? <VolumeX/> : <Volume2/>}
              </button>
            </>}
          </div>;
        })}
      </div>
      {micError && <p role="alert">{t.micDenied}</p>}
      <div className="liveTools">
        <button aria-pressed={!!mine?.audio} onClick={() => {
          report(false);
          try { current.current?.setLocalAudio(!mine?.audio, { forceDiscardTrack: true }); }
          catch { report(true); }
        }}>{mine?.audio ? <Mic/> : <MicOff/>}{mine?.audio ? copy.micOn : copy.micOff}</button>
        <button aria-pressed={hand} onClick={() => {
          const call = current.current;
          if (!call) return;
          void call.setUserData({ hand: !hand }).then(() => {
            if (current.current === call) raise(!hand);
          }).catch(() => undefined);
        }}><Hand/>{hand ? copy.lower : copy.raise}</button>
        <button onClick={close}><LogOut/>{copy.leave}</button>
      </div>
    </>}
  </Sheet>;
}
