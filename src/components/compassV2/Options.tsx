import { Mentor } from './Mentor';
import { useTexts } from './texts';
import { Check, Compass, Image, Leaf, Sparkles } from 'lucide-react';
import { CTA, Row, Sheet } from './ui';
import { useView } from './useCompass';
import { shiftDateString } from '../../utils/date';

export function Options() {
  const { words, dayLabel } = useTexts();
  const { extras, state, onValues, update, close, panel, navigate, date, change, open } = useView();
  if (panel.kind === 'landscapes') return <Sheet title={words.landscapes}>
    <Row icon={Image} label={words.auto} detail={words.every}
      end={extras.landscape == null ? <Check/> : undefined}
      onClick={() => { update({ landscape: undefined }); navigate(0); }}/>
    <div className="scenes">
      {words.worlds.map((title, i) => <button key={i} data-land={i} aria-pressed={i === extras.landscape}
        onClick={() => { update({ landscape: i }); navigate(0); }}><span>{title}</span></button>)}
    </div>
    <small>{words.worldHint}</small>
  </Sheet>;
  if (panel.kind === 'values') return <Sheet title={words.values}>
    <Mentor area="values"/>
    <p>{words.valueHint}</p>
    <div className="valueNames">{state.identity.values.map(v => <span key={v}><Leaf size={16}/>{v}</span>)}</div>
    <form onSubmit={event => {
      event.preventDefault();
      const value = String(new FormData(event.currentTarget).get('value')).trim();
      if (value) onValues([value]);
      event.currentTarget.reset();
    }}>
      <label>{words.addValue}<input required maxLength={70} name="value" placeholder={words.example}/></label>
      <CTA>{words.create}</CTA>
    </form>
  </Sheet>;
  if (panel.kind === 'cohort') return <Sheet title={words.startTogether} label={words.together}>
    <p>{words.scheduleInfo}</p>
    <form onSubmit={event => {
      event.preventDefault();
      const start = String(new FormData(event.currentTarget).get('start'));
      const offset = Math.round((Date.parse(date) - Date.parse(start)) / 86400000);
      if (!Number.isFinite(offset)) return;
      update({ start });
      if (offset >= 0) change({ station: offset, question: offset % 30 });
      close();
    }}>
      <label>{words.startDay}<input required type="date" name="start" min={shiftDateString(date,-29)}
        defaultValue={extras.start || date}/></label>
      <CTA>{words.start}</CTA>
    </form>
    {extras.start && <><p>{dayLabel(extras.start)}</p><button onClick={() => { update({ start: undefined }); close(); }}>{words.solo}</button></>}
  </Sheet>;
  return <Sheet title={words.game} label={words.how}>
    <div className="sequence">{[Leaf, Compass, Sparkles].map((Icon, i) =>
      <span key={i}><Icon/>{[words.habit, words.level, words.value][i]}</span>)}</div>
    {words.explanation.map(line => <p key={line}>{line}</p>)}
    <CTA onClick={() => open({ kind: 'all' })}>{words.connections}</CTA>
  </Sheet>;
}
