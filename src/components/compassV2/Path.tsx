import { Mentor } from './Mentor';
import { GuidedWeek } from './LakeWeek';
import { startLake } from './lake';
import { guidedDays } from './dialogue';
import { useTexts } from './texts';
import { ElementMark } from './ElementMark';
import { SkillEmblem } from './SkillEmblem';
import { Guide } from './Avatar';
import { Insights } from './Insights';
import { useEffect, useState } from 'react';
import { Activity, BookOpen, Check, ChevronLeft, ChevronRight, Crown, Gem, Heart, History, List, Mic, Moon, Mountain, Pen, RotateCcw, Sparkles, Sprout, Sunrise, Target, TreeDeciduous, Users } from 'lucide-react';
import { related, weekOf } from './model';
import { CTA, Row, Sheet } from './ui';
import { useView } from './useCompass';

const symbols = [Sprout, Heart, Gem, RotateCcw, Activity, Moon, Target, Pen, Users, Mic, Sunrise];
export const archetypes = [Heart, Sparkles, Crown, Mountain];

export function Tree() {
  const { words, copy, guides, skills, zones, skillDisplay } = useTexts();
  const { journeyDay, guideIndex, stage, tree, selected, select, state, extras, choose, open, companions, insights, setInsights } = useView();
  const [list, setList] = useState(false);
  const index = skills.findIndex(s => s.id === selected);
  const s = skills[index];
  const node = tree.find(n => n.id === selected);
  const entries = tree.map(skillDisplay);
  const fresh = entries.find(entry => stage.fresh(entry.id));
  const groups = list ? zones.map((_, i) => entries.filter(entry => entry.zone === i)) : [];
  const routines = state.habits.filter(h => related(h, selected));
  const count = Object.values(extras.visits).flatMap(d => d.logs).filter(l => l.skillId === selected).length
    + routines.reduce((sum, h) => sum + new Set([...h.completedDates, ...(h.miniCompletedDates || [])]).size, 0);
  function pick(id: string) {
    select(id);
    if (window.innerWidth > 840) return;
    setList(false);
    requestAnimationFrame(() =>
      document.getElementById('rc2-detail')?.scrollIntoView?.({ block: 'nearest' }));
  }
  const tabs = stage.insights && <div className="segments mapTabs">{[words.map, words.insights].map((label, i) =>
    <button key={i} aria-pressed={insights === !!i} onClick={() => setInsights(!!i)}>{label}</button>)}</div>;
  if (insights) return <div className="mapShell">{tabs}<Insights key={stage.day}/></div>;
  return <div className="mapShell">{tabs}<section className="layout treePage">
    <div>
      <div className="between">
        <h1>{copy.your} <em>{copy.compass}</em></h1>
        <button className="circle glass" aria-label={list ? copy.showTree : copy.allSkills} onClick={() => setList(!list)}>
          {list ? <TreeDeciduous/> : <List/>}
        </button>
      </div>
      {fresh && <button className="sprouting" onClick={() => pick(fresh.id)}><i/>{copy.dayNumber(stage.day)} · {fresh.title}</button>}
      {list ? <div className="skillList">{groups.map((group, i) => group.length > 0 &&
        <section key={i} data-zone={i} aria-label={zones[i]}>
          <h3>{zones[i]}</h3>
          {group.map(skill => <Row key={skill.id} icon={TreeDeciduous} art={<SkillEmblem {...skill}/>}
            label={skill.title} detail={skill.detail} current={selected === skill.id} onClick={() => pick(skill.id)}/>)}
        </section>)}</div> :
        <div className="oak">{skills.filter(item => stage.skill(item.id)).map(item =>
          <button key={item.id} className="bud" data-new={stage.fresh(item.id)} style={{ left: item.x + '%', top: item.y + '%' }}
            data-zone={item.zone} aria-pressed={selected === item.id} onClick={() => pick(item.id)}
            aria-label={entries.find(n => n.id === item.id)?.title || item.title}>
            <SkillEmblem {...item}/>
          </button>)}</div>}
      {!list && <div className="zones">{zones.map((zone, i) => {
        const choices = skills.filter(entry => entry.zone === i && stage.skill(entry.id));
        if (!choices.length) return null;
        return <button key={zone} data-zone={i} aria-pressed={s?.zone === i} onClick={() =>
          pick(choices[(choices.indexOf(s) + 1) % choices.length].id)}>{zone}</button>;
      })}</div>}
    </div>
    <div className="reading" id="rc2-detail" aria-live="polite">
    <Mentor area="tree"/>
      <div className="over">{s ? zones[s.zone] + ' · ' + s.value : node?.category}</div>
      <h2>{entries.find(entry => entry.id === selected)?.title || s?.title}</h2>
      <p className="quote">{s?.question || node?.reflectionPrompt}</p>
      <p>{s?.action || node?.description}</p>
      {s && stage.today && <div className="tools">
        <CTA onClick={() => choose({ kind: 'skill', index }, false)}>{copy.choose}</CTA>
        <button onClick={() => choose({ kind: 'skill', index }, true)}>{copy.mini}</button>
      </div>}
      <Row icon={History} label={count ? count + ' ' + copy.practiced : copy.practice} detail={copy.history}
        onClick={() => open({ kind: 'history', id: selected })}/>
      {s && (journeyDay > 30 || s.guide === guideIndex) && <Row icon={archetypes[s.guide]} art={<Guide index={s.guide} stage={companions[s.guide].stage} small/>} label={guides[s.guide].title} detail={copy.perspective}
        onClick={() => open({ kind: 'guide', index: s.guide })}/>}
    </div>
  </section></div>;
}

export function Journey() {
  const { journeyDay, extras, date } = useView();
  if (journeyDay <= guidedDays) return <GuidedWeek lake={extras.lake ?? startLake(date)}/>;
  return <LaterJourney/>;
}

function LaterJourney() {
  const { words, copy, chapters, days, skills, dayLabel } = useTexts();
  const { station, extras, date, choose, open, visit, companions, journeyDay } = useView();
  const archive = journeyDay > days.length;
  const [browsing, pick] = useState(station);
  const picked = archive ? browsing : station;
  useEffect(() => pick(station), [station]);
  const week = weekOf(picked);
  const tried = new Set([...(extras.lake?.completed ?? []), ...Object.values(extras.visits).flatMap(v =>
    v.logs.flatMap(item => item.task.kind === 'day' ? [item.task.index] : []))]);
  const day = days[picked], skill = skills[day.skill];
  const guide = companions[week];
  const finale = week === chapters.length - 1;
  const turn = (step: number) => pick(((week + step + chapters.length) % chapters.length) * 7);
  return <section className="layout journey">
    <div className="artwork trail"><div className="caption">
      <div className="over">{copy.thirtyDays}</div><h1>{visit.station >= 30 ? words.free : <>{copy.back} <em>{copy.toYou}</em></>}</h1>
      <p>{tried.size ? copy.traveled(tried.size) : copy.pace}</p>
      <progress value={tried.size} max={30} aria-label={copy.tried}/>
      {archive && <button className="meetStory" onClick={() => open({ kind: 'prologue' })}>
        <span>{companions.map((g, i) => <Guide key={g.icon} index={i} stage={g.stage} small/>)}</span>
        {copy.meetGuides}<ChevronRight size={16}/>
      </button>}
    </div></div>
    <div className="reading">
      <div className="between"><div className="over">{finale ? copy.finale : <>{copy.week} {week + 1} {copy.outOf} · {guide.verb}</>}</div>{archive && <div className="tools">
        <button className="circle glass" aria-label={copy.prevWeek} onClick={() => turn(-1)}><ChevronLeft/></button>
        <button className="circle glass" aria-label={finale ? copy.returnFirst : week === 3 ? copy.lastDays : copy.nextWeek} onClick={() => turn(1)}><ChevronRight/></button>
      </div>}</div>
      <div className="chapterTitle"><ElementMark phase={week}/><h2 aria-live="polite">{chapters[week]}</h2></div>
      <div className="stations">{days.map((d, i) => weekOf(i) === week &&
        <button disabled={!archive} key={d.question} aria-label={copy.day + ' ' + (i + 1)} aria-pressed={picked === i} onClick={() => pick(i)}>
          {i + 1}{tried.has(i) && <Check size={16}/>}
        </button>)}</div>
      {visit.station >= 30 && <p>{words.freeHint}</p>}
      <div className="over">{finale ? copy.combine : <>{copy.day} {picked + 1} · {skill.value}</>}</div><h2>{day.question}</h2><p>{day.action}</p>
      <div className="tools">
        <CTA onClick={() => choose({ kind: 'day', index: picked })}>{picked === station ? copy.tryToday : copy.selectDay}</CTA>
        <button onClick={() => open({ kind: 'note', date, question: picked })}>{copy.write}</button>
      </div>
      {finale ? <Row icon={Sparkles} label={words.presenceStart} detail={words.presence} onClick={() => open({ kind: 'presence' })}/> :
        <Row icon={archetypes[week]} art={<Guide index={week} stage={guide.stage} small/>} label={guide.title} detail={guide.question}
          onClick={() => open({ kind: 'guide', index: week })}/>}
      {picked === 29 && <Row icon={Sprout} label={copy.nextWeekTitle} onClick={() => open({ kind: 'week' })}/>}
      {archive && <Row icon={Users} label={words.startTogether} detail={extras.start && dayLabel(extras.start)} onClick={() => open({ kind: 'cohort' })}/>}
      <button onClick={() => open({ kind: 'story' })}><BookOpen size={16}/>{copy.saturday}</button>
    </div>
  </section>;
}

export function StoryPanel() {
  const { words, copy, branches, guides, dayLabel } = useTexts();
  const { journeyDay, stage: progress, panel, state, choose, open, replace, visit, extras, action, log, change, describe, companions } = useView();
  if (panel.kind === 'week') return <Sheet title={copy.keepWhat} label={copy.after30}>
    <p>{copy.planHint}</p>
    <CTA onClick={() => open({ kind: 'all' })}>{copy.yourRoutines}</CTA>
  </Sheet>;
  if (panel.kind === 'history') {
    const habits = state.habits.filter(h => related(h, panel.id));
    const entries = [
      ...habits.flatMap(h => [...new Set([...h.completedDates, ...(h.miniCompletedDates || [])])]
        .map(date => ({ date, title: h.title + (h.miniCompletedDates?.includes(date) ? ' ' + copy.miniSuffix : '') }))),
      ...Object.entries(extras.visits).flatMap(([date, v]) => v.logs.filter(l => l.skillId === panel.id)
        .map(l => ({ date, title: (l.mini ? describe(l.task).mini : describe(l.task).title) || '' }))),
    ].sort((a, b) => b.date.localeCompare(a.date));
    return <Sheet title={copy.practice}>
      {habits.map(h => <Row icon={Activity} key={h.id} label={h.title} onClick={() => open({ kind: 'habit', id: h.id })}/>)}
      {!entries.length && <p>{copy.noPractice}</p>}
      {entries.map((item, i) => <p key={i}>{item.title}<small>{dayLabel(item.date)}</small></p>)}
    </Sheet>;
  }
  if (panel.kind === 'guide') {
    const g = companions[panel.index];
    const { count, stage } = g;
    return <Sheet title={panel.index === 0 ? copy.lover : copy.article + ' ' + g.title} label={copy.forces + ' · ' + g.element}>
      {journeyDay > 30 && <div className="segments">{companions.map((guide, index) =>
        <button key={index} aria-pressed={panel.index === index} onClick={() => replace({ kind: 'guide', index })}><Guide index={index} stage={guide.stage} small/>{guide.verb}</button>)}</div>}
      <div className="encounter"><div className="companion"><Guide index={panel.index} stage={stage}/></div>
      <div><small>{words.guideLevel[stage]} · {words.weekdayCount(count)}</small>
      <blockquote>{g.question}</blockquote><p>{g.action}</p>
      {progress.today && <CTA onClick={() => choose({ kind: 'guide', index: panel.index })}>{copy.selectTask}</CTA>}<small>{words.growth}</small>
        {journeyDay > 30 && <button className="meetStory" onClick={() => open({ kind: 'prologue' })}>
          <BookOpen size={18}/>{copy.meetGuides}
        </button>}
      </div></div>
    </Sheet>;
  }
  if (panel.kind === 'story') return <Sheet title={copy.saturday} label={copy.story}>
    <p>{copy.setting}</p>
    <blockquote>{copy.request}</blockquote>
    <p>{copy.response}</p>
    {branches.map((b, index) => <Row key={index} icon={symbols[b.skill]} label={b.title} onClick={() => open({ kind: 'branch', index })}/>)}
  </Sheet>;
  if (panel.kind === 'branch') {
    const b = branches[panel.index];
    return <Sheet title={b.title} label={copy.saturdayPrefix + ' ' + guides[b.guide].title}>
      <p>{b.action}</p>
      <CTA onClick={() => choose({ kind: 'story', index: panel.index })}>{copy.experiment}</CTA>
      <small>{copy.branchHint}</small>
    </Sheet>;
  }
  return <Sheet title={copy.outcome} label={copy.saturday}>
    <p>{action.prompt}</p>
    {[copy.unexpected, copy.solution, copy.declined, copy.undecided].map((label, outcome) =>
      <Row key={outcome} label={label} icon={[Sparkles, Users, Heart, Moon][outcome]} onClick={() => {
        change({ logs: visit.logs.map(l => l === log ? { ...l, outcome } : l) });
        replace({ kind: 'done' });
      }}/>)}
  </Sheet>;
}
