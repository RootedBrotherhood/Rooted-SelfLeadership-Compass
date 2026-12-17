import { Mentor } from './Mentor';
import { startLake } from './lake';
import { useTexts } from './texts';
import { MessageCircle, Image, Gem, Route as RouteIcon } from 'lucide-react';
import { Avatar } from './Avatar';
import { Emblem } from './Emblem';
import { MirrorPlayer, useMusic } from './Music';
import { ArrowRight, BookOpen, Bookmark, ChevronRight, Info, NotebookPen, Repeat, Route, Settings, Shuffle, UserRound, Music2, Languages } from 'lucide-react';
import { weekOf } from './model';
import { useView } from './useCompass';
import { CTA, Row, Sheet } from './ui';

export function Mirror() {
  const { words, copy, chapters, days, dayLabel, skills } = useTexts();
  const { stage, setInsights, date, station, visit, extras, change, update, navigate, open } = useView();
  const fresh = skills.find(item => stage.fresh(item.id));
  const discovery = stage.active && ({
    1: [copy.journal, () => open({ kind: 'journal' })],
    2: [words.presence, () => open({ kind: 'presence' })],
    3: [copy.routines, () => navigate(3)],
    4: [copy.startDay, () => navigate(1)],
    7: [copy.yourFigure, () => navigate(4)],
    8: [words.insights, () => { navigate(2); setInsights(true); }],
    12: [words.values, () => open({ kind: 'values' })],
  } as Record<number, [string, () => void]>)[stage.day];
  const q = visit.question, question = days[q].question;
  const marked = extras.bookmarks.includes(q);
  const saved = extras.notes.some(n => n.date === date && n.question === q);
  const parts = question.split(' ');
  const split = q === 0 && parts.length > 4 ? 4 : parts.reduce((best, _, i) => {
    const diff = (n: number) => Math.abs(parts.slice(0, n).join(' ').length - question.length / 2);
    return i && diff(i) < diff(best) ? i : best;
  }, 1);
  return <section className="mirror">
    <div className="question">
      <div className="stamp over">{dayLabel(date)}</div>
      <h1 className={question.length > 50 ? 'longer' : question.length > 34 ? 'long' : ''}>
        {parts.slice(0, split).join(' ')} <br/><em>{parts.slice(split).join(' ')}</em>
      </h1>
      <div className="tools">
        <button className="circle glass" aria-label={copy.swap} onClick={() => change({ question: (q + 1) % days.length })}><Shuffle size={20}/></button>
        <button className="circle glass" aria-label={copy.bookmark} aria-pressed={marked} onClick={() =>
          update({ bookmarks: marked ? extras.bookmarks.filter(i => i !== q) : [...extras.bookmarks, q] })}>
          <Bookmark size={20} fill={marked ? 'currentColor' : 'none'}/>
        </button>
      </div>
    </div>
    <div className="answer">
      <button className="primary" onClick={() => open({ kind: 'note', date, question: q })}>
        <NotebookPen size={20}/>{saved ? copy.readThought : copy.writeThought}
      </button>
      <button onClick={discovery ? discovery[1] : () => fresh ? navigate(2, fresh.id) : navigate(stage.active ? 3 : 1)}>
        {discovery ? discovery[0] : fresh?.title ?? (stage.active ? copy.yourJourney : copy.startDay)} <ArrowRight size={18}/>
      </button>
    </div>
    <div className="corners between">
      <MirrorPlayer/>
      <button className="trip" onClick={() => navigate(3)}>
        <span className="circle" style={{ background: `conic-gradient(currentColor ${(station + 1) / days.length}turn, transparent 0)` }}><Route/></span>
        <span>{visit.station < 30 ? copy.dayNumber(station + 1) : copy.yourJourney}<small>{visit.station < 30 ? chapters[weekOf(station)] : words.free}</small></span><ChevronRight size={16}/>
      </button>
    </div>
  </section>;
}

export function Journal() {
  const { words, copy, t, questions, dayLabel } = useTexts();
  const music = useMusic();
  const { preview, journeyDay, stage, panel, open, onAccount, onLanguage, extras, update, back, close, navigate, visit, date, state, storageFailed } = useView();
  if (panel.kind === 'profile') return <Sheet title={copy.yourCompass} label={words.services}>
    {stage.character && <Row icon={UserRound} art={<Avatar figure={extras.figure} head/>} label={copy.yourFigure} detail={extras.figure.name || state.identity.name} onClick={() => navigate(4)}/>}
    <Row icon={Languages} label={copy.language} detail={copy.languageSwitch} onClick={() => onLanguage(state.language === 'en' ? 'de' : 'en')}/>
    {!preview && <Row icon={MessageCircle} label={copy.feedback} onClick={() => open({ kind: 'feedback' })}/>}
    <Row icon={BookOpen} art={<Emblem kind="journal"/>} label={copy.journal} onClick={() => open({ kind: 'journal' })}/>
    {stage.routines && <Row icon={Repeat} art={<Emblem kind="habits"/>} label={copy.routines} onClick={() => open({ kind: 'routines' })}/>}
    {journeyDay > 30 && <Row icon={RouteIcon} art={<Emblem kind="trail"/>} label={copy.yourJourney} onClick={() => navigate(3)}/>}
    {!preview && <Row icon={RouteIcon} label={words.startTogether} detail={extras.start && dayLabel(extras.start)} onClick={() => open({ kind: 'cohort' })}/>}
    {stage.values && <Row icon={Gem} art={<Emblem kind="values"/>} label={words.values} onClick={() => open({ kind: 'values' })}/>}
    <Row icon={Image} art={<Emblem kind="landscape"/>} label={words.landscapes} onClick={() => open({ kind: 'landscapes' })}/>
    <Row icon={Music2} art={<Emblem kind="music"/>} label={t.music}
      detail={t.tracks[music.track].title} onClick={() => open({ kind: 'music' })}/>
    {!preview && <Row icon={Settings} label={words.account} onClick={() => { close(); onAccount(); }}/>}
    <Row icon={Info} label={copy.whatShared} onClick={() => open({ kind: 'about' })}/>

  </Sheet>;
  if (panel.kind === 'about') return <Sheet title={copy.yourData}>
    <p>{copy.sharedData}</p>
    <p>{copy.localData}</p>
    <p>{copy.demoData}</p>
  </Sheet>;
  if (panel.kind === 'note' || panel.kind === 'deleteNote') {
    const { date: when, question } = panel;
    const existing = extras.notes.find(n => n.date === when && n.question === question);
    const rest = extras.notes.filter(n => n !== existing);
    if (panel.kind === 'deleteNote') return <Sheet title={copy.deletePrompt}>
      <CTA onClick={() => { update({ notes: rest }); close(); }}>{copy.deleteNote}</CTA>
      <button onClick={back}>{copy.cancel}</button>
    </Sheet>;
    return <Sheet title={questions[question]} label={dayLabel(when)}>
      <form onSubmit={event => {
        event.preventDefault();
        const text = String(new FormData(event.currentTarget).get('text')).trim();
        if (!text) return;
        update({ notes: [...rest, { date: when, question, text }],
          ...(journeyDay === 1 && date === when && !extras.lake?.completed.includes(0)
            ? { lake: { ...(extras.lake ?? startLake(date)), completed: [0] } } : {}) });
        if (journeyDay === 1 && stage.active && !existing && !extras.lake?.completed.includes(0)) navigate(3);
        else back();
      }}>
        <textarea name="text" aria-label={copy.note} rows={6} required maxLength={4000} placeholder={copy.placeholder} defaultValue={existing?.text}/>
        <small>{storageFailed || preview ? copy.sessionOnly : copy.browserOnly}</small>
        <CTA>{copy.saveNote}</CTA>
      </form>
      {existing && <button onClick={() => open({ kind: 'deleteNote', date: when, question })}>{copy.deleteNote}</button>}
    </Sheet>;
  }
  return <Sheet title={copy.journal} label={copy.localMirror}>
    <Mentor area="journal"/>
    {extras.notes.filter(n => !preview || n.date <= date).reverse().map(n => <Row key={n.date + n.question} icon={NotebookPen} label={n.text.slice(0, 90)}
      detail={dayLabel(n.date)} onClick={() => open({ kind: 'note', question: n.question, date: n.date })}/>)}
    <CTA onClick={() => open({ kind: 'note', question: visit.question, date })}>{copy.question}</CTA>
    {extras.bookmarks.map(i => <Row key={i} icon={Bookmark} label={questions[i]} onClick={() => open({ kind: 'note', date, question: i })}/>)}
  </Sheet>;
}
