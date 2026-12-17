import { Mentor } from './Mentor';
import { useTexts } from './texts';
import { useState } from 'react';
import { BookOpen, Check, ChevronLeft, ChevronRight, Flame, Hand, LogOut, Mic, MicOff, Pencil, Volume2, VolumeX } from 'lucide-react';
import { Avatar, Guide } from './Avatar';
import { colors, visitors, type Figure } from './catalog';
import { archetypes } from './Path';
import { Row, Sheet, CTA } from './ui';
import { useView } from './useCompass';

// The ring and logs stay on the ground while the flame moves in small steps.
export function Campfire() {
  return <svg className="fire" aria-hidden="true" viewBox="0 0 42 38" shapeRendering="crispEdges">
    <ellipse cx="21" cy="33" rx="20" ry="3" fill="#231218" opacity=".8"/>
    <path fill="#35202a" d="M2 32v-3h4v-3h6v-2h18v2h6v3h4v4h-5v2h-6v2H13v-2H7v-2H2z"/>
    <path fill="#f88532" d="M6 30v-2h5v-2h19v2h5v3h-5v2H11v-2z"/>
    <g className="blaze">
      <path fill="#e9501e" d="M12 30v-2H9v-5H7v-6h2v3h3v-6h2V9h2v4h2V8h3V4h2V1h2v6h-1v5h3v6h2v-3h2v-4h2v9h-1v4h2v3h-3v3z"/>
      <path fill="#ffae26" d="M13 30v-3h-2v-5h3v-5h3v2h2v-6h2v-3h2v5h2v6h3v-2h2v7h-3v4z"/>
      <path fill="#ffec6e" d="M15 30v-3h-2v-3h4v-3h3v-4h2v5h2v3h3v3h-2v2z"/>
      <path fill="#fffada" d="M17 30v-3h2v-3h2v2h2v4z"/>
    </g>
    <path fill="#4b2723" d="M8 28h7v1h6v1h8v-2h6v4h-6v2h-8v-1h-7v-1H8z"/>
    <path fill="#bc6736" d="M10 28h5v1h6v1h5v1h-7v-1h-5v-1h-4zm16 1h4v-1h4v1h-3v1h-5z"/>
    <path fill="#8b7372" d="M3 30h5v2H3zm5 2h5v2H8zm6 2h6v2h-6zm8-1h6v2h-6zm8-1h5v2h-5zm5-3h4v3h-4z"/>
    <path fill="#ffc48b" d="M4 29h4v1H4zm5 2h4v1H9zm6 2h5v1h-5zm8-1h4v1h-4zm8-1h3v1h-3zm4-3h3v1h-3z"/>
    <path className="sparks" fill="#ffcc5e" d="M12 6h1v2h-1zm18-3h1v2h-1zM8 13h1v1H8zm19-3h1v1h-1z"/>
  </svg>;
}

const features = ['skin', 'hair', 'coat', 'scarf'] as const;

export function Character() {
  const { copy, words, colourNames, guides } = useTexts();
  const tabs = [copy.appearance, copy.clothing, copy.keepsakes, copy.companions];
  const labels = [copy.skin, copy.hair, copy.coat, copy.scarf];
  const styles = words.looks;
  const { journeyDay, guideIndex, extras, state, update, open, navigate, companions, figureTab: tab, setFigureTab } = useView();
  const figure = extras.figure;
  function edit(changes: Partial<Figure>) { update({ figure: { ...figure, ...changes } }); }
  return <section className="layout">
    <div className="artwork portrait">
      <div className="actor"><Avatar figure={figure}/></div>
      <span className="token">{guides[figure.prop].gift}</span>
      <button className="nameplate" onClick={() => open({ kind: 'name' })}>
        {figure.name || state.identity.name || copy.yourName}<Pencil size={20}/>
      </button>
    </div>
    <div className="reading">
      <div className="over">{copy.yourCharacter}</div><h1>{copy.yourFeminine} <em>{copy.figure}</em></h1>
    <Mentor area="figure"/>
      <div className="segments">
        {tabs.map((name, i) => <button key={i} aria-pressed={i === tab} onClick={() => setFigureTab(i)}>{name}</button>)}
      </div>
      {features.map((key, i) => Math.floor(i / 2) === tab && <div key={key} className="palette">
        <p>{labels[i]} · {colourNames[i][figure[key]]}</p>
        <div className="tools">{colors[i].map((c, n) =>
          <button key={c} className="circle" aria-pressed={figure[key] === n} aria-label={labels[i] + ' · ' + colourNames[i][n]}
            style={{ backgroundColor: c }} onClick={() => edit({ [key]: n })}>
            {figure[key] === n && <Check size={20}/>}</button>)}</div>
      </div>)}
      {tab === 0 && <>
        <div className="between">
          <button className="circle glass" aria-label={copy.prevHair} onClick={() => edit({ style: (figure.style + 3) % 4 })}><ChevronLeft/></button>
          {styles[figure.style]}
          <button className="circle glass" aria-label={copy.nextHair} onClick={() => edit({ style: (figure.style + 1) % 4 })}><ChevronRight/></button>
        </div>
        <div className="segments">
          <button aria-pressed={figure.glasses} onClick={() => edit({ glasses: !figure.glasses })}>{copy.glasses}</button>
        </div>
      </>}
      {tab === 3 && journeyDay > 30 && <button className="meetStory" onClick={() => open({ kind: 'prologue' })}>
        <BookOpen size={18}/>{copy.meetGuides}
      </button>}
      {tab >= 2 && companions.map((g, index) => {
        const available = extras.gifts.includes(index), item = tab === 2;
        if (journeyDay <= 30 && index !== guideIndex && !(item && available)) return null;
        return <Row key={index} icon={archetypes[index]} art={<Guide index={index} stage={g.stage} small/>} label={item ? g.gift : g.title}
          detail={item ? available ? g.meaning : copy.toTask + ' ' + g.title : g.question}
          onClick={() => item && available ? edit({ prop: index }) : open({ kind: 'guide', index })}
          end={item && figure.prop === index ? <Check/> : undefined}/>;
      })}
      <CTA onClick={() => navigate(5)}>{copy.toCamp}</CTA>
    </div>
  </section>;
}

export function Circle() {
  const { copy, t, words, rooms } = useTexts();
  const { extras, room, setRoom, open, muted, setMuted } = useView();
  const [mic, setMic] = useState(false);
  const [hand, setHand] = useState(false);
  const inside = room !== null, selected = rooms[room ?? 0];
  return <section className="night">
    <div className="sky">
      <div className="over">{inside ? copy.roomDemo : t.daily}</div>
      <h1>{inside ? selected.name : <>{copy.at} <em>{copy.campFire}</em></>}</h1>
      <p>{inside ? selected.question : t.hint}</p>
      {inside && <button className="switchRoom" onClick={() => open({ kind: 'room', index: room })}>
        {t.switch}<ChevronRight size={16}/>
      </button>}
    </div>
    <div className="clearing">
      <Campfire/>
      {[...visitors.slice(0, selected.visitors), extras.figure].map((f, index) => {
        const me = index === selected.visitors;
        return <button key={index} className={'visitor seat' + (me ? 3 : index)}
          aria-label={(me ? copy.you : f.name) + ' · ' + t.show}
          onClick={() => open({ kind: 'person', index })}>
          {me ? <Avatar figure={f} seat/> : <Guide index={[3, 1, 0][index]} sit/>}
          <span>{me ? copy.you : f.name}
            {me ? hand ? <Hand size={14}/> : mic ? <Mic size={14}/> : <MicOff size={14}/> :
              inside && (muted.includes(index) ? <VolumeX size={14}/> : <Volume2 size={14}/>)}
            <ChevronRight size={14}/></span>
        </button>;
      })}
    </div>
    <div className="chat">
      {inside ? <div className="voice glass">
        <button aria-pressed={mic} onClick={() => { setMic(!mic); setHand(false); }}>{mic ? <Mic/> : <MicOff/>}{mic ? copy.micOn : copy.micOff}</button>
        <button aria-pressed={hand} onClick={() => setHand(!hand)}><Hand/>{hand ? copy.lower : copy.raise}</button>
        <button onClick={() => { setRoom(null); setMic(false); setHand(false); setMuted([]); }}><LogOut/>{copy.leave}</button>
      </div> : <div className="tools"><CTA onClick={() => open({ kind: 'meetings' })}>{words.meetings}</CTA><button className="glass" onClick={() => open({ kind: 'room', index: 0 })}>{copy.pickRoom} · {words.voice}</button></div>}
    </div>
  </section>;
}

export function CommunityPanel() {
  const { copy, t, rooms } = useTexts();
  const { stage, panel, state, extras, update, room, setRoom, replace, close, navigate, muted, setMuted } = useView();
  if (panel.kind === 'name') return <Sheet title={copy.displayName}>
    <form onSubmit={event => {
      event.preventDefault();
      const name = String(new FormData(event.currentTarget).get('name')).trim();
      update({ figure: { ...extras.figure, name } });
      close();
    }}>
      <label>{copy.nameLabel}<input name="name" maxLength={28} defaultValue={extras.figure.name || state.identity.name}/></label>
      <CTA>{copy.apply}</CTA>
    </form>
  </Sheet>;
  if (panel.kind === 'person') {
    const index = panel.index;
    const me = index === rooms[room ?? 0].visitors;
    const silent = muted.includes(index);
    return <Sheet title={me ? copy.yourFigure : visitors[index].name} label={copy.demoVoice}>
      <div className="firePortrait">
        {me ? <Avatar figure={extras.figure} seat/> : <Guide index={[3, 1, 0][index]} sit/>}
      </div>
      {!me && <blockquote>{t.voices[index]}</blockquote>}
      {me ? stage.character && <CTA onClick={() => navigate(4)}>{room == null ? copy.edit : copy.leaveAndEdit}</CTA> : <>
        <p>{copy.simulated}</p>
        {room == null ? <CTA onClick={() => replace({ kind: 'room', index: 0 })}>{copy.pickRoom}</CTA> :
          <CTA onClick={() => {
            setMuted(old => silent ? old.filter(i => i !== index) : [...old, index]);
            close();
          }}>{silent ? t.listen : t.mute}</CTA>}
      </>}
    </Sheet>;
  }
  if (panel.kind !== 'room') return null;
  const r = rooms[panel.index];
  return <Sheet title={t.chooseRoom} label={copy.demoVoice}>
    {rooms.map((other, index) =>
      <Row key={index} icon={Flame} label={other.name} detail={other.about}
        end={panel.index === index ? <Check/> : undefined} onClick={() => replace({ kind: 'room', index })}/>)}
    <p>{copy.simulated}</p>
    <CTA onClick={() => { setMuted([]); setRoom(panel.index); close(); }}>{copy.join} · {r.name}</CTA>
  </Sheet>;
}
