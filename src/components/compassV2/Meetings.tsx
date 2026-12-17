import { useTexts } from './texts';
import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Moon, RefreshCw, Sunrise } from 'lucide-react';
import { getSupabaseClient } from '../../utils/supabaseClient';
import { parseLocalDate, shiftDateString } from '../../utils/date';
import { Sheet, CTA } from './ui';
import { useView } from './useCompass';
import { berlin, calendar, conflicts, dailyTimes, duration, instantAt, localBooking, seats, weekFrom, type Slot } from './schedule';

export function Meetings() {
  const { t, words, locale } = useTexts();
  const { preview, extras, state, update, userId, open, onAccount, close } = useView();
  const [now, setNow] = useState(Date.now);
  const today = berlin(new Date(now)).slice(0, 10);
  const [day, select] = useState(today);
  const [offset, setOffset] = useState(0);
  const [remote, setRemote] = useState<Slot[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [problem, error] = useState('');
  const [busy, setBusy] = useState(false);
  const [revision, refresh] = useState(0);
  const production = window.location.origin === 'https://rooted-self-leadership-compass.vercel.app';
  const calendarEnabled = !preview && (import.meta.env.VITE_ROOTED_CIRCLES ?? String(production)) === 'true';
  const shared = !!userId && calendarEnabled;
  const guest = !userId && calendarEnabled;
  const audioEnabled = shared && (import.meta.env.VITE_ROOTED_VOICE ?? String(production)) === 'true';
  const [voice, setVoice] = useState<boolean | null>(null);
  const client = shared ? getSupabaseClient(state.supabaseSettings) : null;
  const local = (extras.meetings?.booked || []).map(starts => ({ starts, mine: true, taken: 1 }));
  const available = !shared || remote !== null;
  const slots = shared ? remote || [] : guest ? [] : local;
  const items = available ? calendar(day, slots, now, true) : [];
  const dates = weekFrom(shiftDateString(today, offset));
  useEffect(() => {
    const timer = window.setInterval(() => { setNow(Date.now()); refresh(n => n + 1); }, 30000);
    return () => clearInterval(timer);
  }, []);
  useEffect(() => {
    if (day < today) select(today);
  }, [day, today]);
  useEffect(() => {
    if (!shared) return;
    if (!client) { error(words.failure); return; }
    let ignore = false;
    setLoading(true);
    void client.rpc('rooted_fire_list').then(({ data, error: issue }) => {
      if (ignore) return;
      if (issue) {
        setRemote(null);
        error(words.failure);
      }
      else {
        setRemote(data || []);
        error('');
      }
      setLoading(false);
    });
    return () => { ignore = true; };
  }, [client, revision, shared]);

  useEffect(() => {
    if (!client || !audioEnabled) return;
    let active = true;
    void client.functions.invoke('rooted-fire', { body: { action: 'status' } })
      .then(({ data, error }) => { if (active) setVoice(!error && data?.ready === true); })
      .catch(() => { if (active) setVoice(false); });
    return () => { active = false; };
  }, [client, audioEnabled, revision]);

  async function reserve(starts: string, book: boolean) {
    if (busy || loading || !available || guest) return;
    if (!starts || Date.parse(starts) + (shared && book ? duration : 0) <= Date.now()) { error(words.invalidTime); return; }
    error('');
    if (book && conflicts(starts, slots)) { error(words.overlap); return; }
    if (!shared) {
      update({ meetings: localBooking(extras.meetings, starts, book) });
      return;
    }
    if (!client) { error(words.failure); return; }
    setBusy(true);
    try {
      const response = await client.rpc('rooted_fire_reserve', { slot_time: starts, reserve: book });
      if (response.error) throw response.error;
      refresh(n => n + 1);
      const start = Date.parse(starts);
      if (voice && book && start <= Date.now() && Date.now() < start + duration) open({ kind: 'voice', starts });
    } catch { error(words.failure); }
    finally { setBusy(false); }
  }
  function move(delta: number) {
    error('');
    setOffset(offset + delta);
    select(shiftDateString(today, offset + delta));
  }
  return <Sheet title={words.meetings} label={calendarEnabled ? words.connected : words.local}>
    <p>{guest ? t.guestInfo : !shared ? words.bookInfo : voice ? t.calls : audioEnabled && voice === null ? words.wait : t.voiceUnavailable}</p>
    {guest && <CTA onClick={() => { close(); onAccount(); }}>{t.signIn}</CTA>}
    <div className="between">
      <button disabled={!offset} aria-label={words.previous} onClick={() => move(-7)}><ChevronLeft/></button>
      <span>{parseLocalDate(day).toLocaleDateString(locale,{ day: 'numeric', month: 'long' })} · Berlin</span>
      <button disabled={offset >= 21} aria-label={words.following} onClick={() => move(7)}><ChevronRight/></button>
    </div>
    <div className="fireDates">{dates.map(d => {
      const stamp = parseLocalDate(d);
      const mine = calendar(d, slots, now).some(entry => entry.mine);
      return <button key={d} aria-pressed={day === d} onClick={() => { select(d); error(''); }}>
        <small>{words.weekdays[(stamp.getDay()+6)%7]}</small>{stamp.getDate()}{mine && <Check size={14}/>}
      </button>;
    })}</div>
    {loading && <small role="status">{words.wait}</small>}
    {items.map(slot => {
      const start = Date.parse(slot.starts);
      const time = berlin(new Date(start)).slice(11);
      const round = dailyTimes.indexOf(time);
      const end = berlin(new Date(start + duration)).slice(11);
      const started = start <= now;
      const ended = start + duration <= now;
      return <div key={slot.starts} className="line fireRound">
        <span>
          {round >= 0 && <span className="roundName">
            {round === 0 ? <Sunrise size={18}/> : <Moon size={18}/>}{words.dailyRounds[round]}
          </span>}
          {time}–{end}
          {!ended && !guest && <small>{slot.taken} / {seats} {words.seats}</small>}
        </span>
        {ended ? <small>{words.roundEnded}</small> : guest ? null : started && voice && slot.mine ? <button onClick={() => open({ kind: 'voice', starts: slot.starts })}>{t.joinLive}</button> :
          started && voice ? <button disabled={busy || loading || slot.taken >= seats} onClick={() => reserve(slot.starts, true)}>
            {slot.taken >= seats ? words.fullSlot : t.joinNow}</button> :
          started && shared ? <small>{t.inProgress}</small> :
          started ? <button onClick={() => open({ kind: 'room', index: 0 })}>{words.voice}</button> :
          <button className="slot" aria-pressed={slot.mine} disabled={loading || busy || (!slot.mine && slot.taken >= seats)}
            onClick={() => reserve(slot.starts, !slot.mine)}>{slot.mine ? <><Check size={16}/>{words.cancel}</> :
              slot.taken >= seats ? words.fullSlot : words.book}</button>}
      </div>;
    })}
    {available && items.every(slot => Date.parse(slot.starts) + duration <= now) && <small>{words.noRounds}</small>}
    {problem && <p role="alert">{problem}</p>}
    {!calendarEnabled && <form onSubmit={e => {
      e.preventDefault();
      const time = String(new FormData(e.currentTarget).get('time'));
      void reserve(instantAt(day, time), true);
    }}>
      <label>{words.newSlot}<input name="time" type="time" step="300" required/></label>
      <CTA>{words.host}</CTA>
    </form>}
    {shared && <button onClick={() => refresh(n => n + 1)}><RefreshCw size={16}/>{words.retry}</button>}
  </Sheet>;
}
