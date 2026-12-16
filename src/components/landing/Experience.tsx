import { useLayoutEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, Check, ChevronRight, Pointer, RotateCcw } from 'lucide-react';
import { SkillEmblem } from '../compassV2/SkillEmblem';
import { skills } from '../compassV2/catalog';
import lake from '../compassV2/art/lake-tall.webp';
import { TreeIllustration } from './TreeIllustration';
import night from '../compassV2/night.webp';
import type { LandingCopy } from './landingCopy';

export const chapterIds = ['spiegel', 'lebensbaum', 'reise', 'fragen'];

export function jump(id: string, centerId?: string) {
  const section = document.getElementById(id);
  const target = centerId ? document.getElementById(centerId) : section;
  const still = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ||
    section?.closest('[data-paused=true]');
  section?.focus({ preventScroll: true });
  target?.scrollIntoView?.({
    behavior: still ? 'instant' : 'smooth',
    block: centerId && target.offsetHeight <= window.innerHeight ? 'center' : 'start',
  });
}

// Measure the stationary wrapper so the phone's own rotation never feeds back into the scroll position.
function usePhoneEntrance(paused: boolean) {
  const stage = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const node = stage.current;
    if (!node || paused) return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    let frame = 0;
    let lastTilt = -1;
    function align() {
      frame = 0;
      if (!node) return;
      const { top, height } = node.getBoundingClientRect();
      const viewport = window.innerHeight;
      // Settle just before the device is centred, including on tall portrait screens.
      const distance = Math.min(viewport * .66, (viewport + height) / 2 - 32);
      const remaining = Math.min(1, Math.max(0, 1 - (viewport - top) / Math.max(distance, 1)));
      const tilt = remaining * remaining * (3 - 2 * remaining);
      if (tilt !== lastTilt) node.style.setProperty('--tilt', String(tilt));
      lastTilt = tilt;
    }
    function queue() {
      if (!frame) frame = requestAnimationFrame(align);
    }
    function stop() {
      window.removeEventListener('scroll', queue);
      window.removeEventListener('resize', queue);
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      lastTilt = -1;
      node?.style.removeProperty('--tilt');
    }
    function start() {
      if (reduced?.matches) return stop();
      align();
      window.addEventListener('scroll', queue, { passive: true });
      window.addEventListener('resize', queue);
    }
    start();
    reduced?.addEventListener?.('change', start);
    return () => { stop(); reduced?.removeEventListener?.('change', start); };
  }, [paused]);
  return stage;
}

const samples = ['skill-grounding', 'skill-return', 'skill-brotherhood'].map(id =>
  skills.find(skill => skill.id === id)!);

export function Experience({ t, paused }: { t: LandingCopy; paused: boolean }) {
  const stage = usePhoneEntrance(paused);
  const screen = useRef<HTMLDivElement>(null);
  const [picked, pick] = useState<number | null>(null);
  const [zone, select] = useState(0);
  const branch = t.branches[zone];

  return <>
    <section id={chapterIds[0]} className="story-mirror" tabIndex={-1} aria-labelledby="mirror-title">
      <div className="story-pair">
        <div className="story-copy story-founder">
          <p>{t.origin}</p>
          <h2 id="mirror-title">{t.reflection[0]} <em>{t.reflection[1]}</em></h2>
          <div className="story-byline">
            <span>{t.founder}</span>
            <span>{t.author} <cite>{t.book}</cite></span>
          </div>
        </div>
        <div ref={stage} className="story-demo" role="group" id="phone-preview" aria-labelledby="demo-hint">
          <div className="story-hint" id="demo-hint">
            {picked === null ? <>
              <Pointer size={18} aria-hidden="true"/>{t.tryHere}
              <svg aria-hidden="true" viewBox="0 0 42 46" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
                <path d="M2 5Q39 0 30 42m-6-10 6 10 9-9" pathLength="1"/>
              </svg>
            </> : t.demoNote}
          </div>
          <div className="story-device">
            <img loading="lazy" src={lake} alt=""/>
            <span className="story-reflection" aria-hidden="true"><i/><i/><i/><i/><i/></span>
            <span className="story-speaker" aria-hidden="true"/>
            <div ref={screen} className="story-screen" tabIndex={-1} aria-live="polite">
              {picked === null ? <>
                <h3>{t.prompt}</h3>
                {t.choices.map((choice, i) => <button key={i} onClick={() => { pick(i); select(i); screen.current?.focus({ preventScroll: true }); }}>
                  <SkillEmblem {...samples[i]}/>{choice}<ChevronRight size={16}/>
                </button>)}
              </> : <>
                <small>{t.step}</small>
                <p>{t.branches[picked].action}</p>
                <button onClick={() => { select(picked); jump(chapterIds[1]); }}>
                  <SkillEmblem {...samples[picked]}/>{t.viewTree}<ArrowDown size={16}/>
                </button>
                <button className="story-reset" onClick={() => { pick(null); screen.current?.focus({ preventScroll: true }); }}><RotateCcw size={16}/>{t.reset}</button>
              </>}
            </div>
            <span className="story-home" aria-hidden="true"/>
          </div>
        </div>
      </div>
    </section>
    <section id={chapterIds[1]} className="story-tree" tabIndex={-1} aria-labelledby="tree-title">
      <div className="story-pair">
        <div className="story-copy">
          <div className="story-label">{t.sections[1]}</div>
          <h2 id="tree-title">{t.treeTitle}</h2>
          <p>{t.treeIntro}</p>
          <div className="story-selection" aria-live="polite" key={zone}>
            <span><SkillEmblem {...samples[zone]}/>{branch.name} · {branch.skill}</span>
            <p>{branch.routine}</p>
          </div>
          <button className="story-next" onClick={() => jump(chapterIds[2])}>{t.sections[2]}<ArrowDown size={18}/></button>
        </div>
        <TreeIllustration t={t} zone={zone}>
          {samples.map((sample, i) => <button key={sample.id} aria-pressed={i === zone}
            onClick={() => select(i)}><SkillEmblem {...sample}/>{t.branches[i].name}</button>)}
        </TreeIllustration>
      </div>
    </section>
  </>;
}

export function JourneyPreview({ t, cta, enter }: { t: LandingCopy; cta: string; enter: () => void }) {
  const [station, setStation] = useState(0);
  const item = t.previews[station];
  return <section id={chapterIds[2]} className="story-trail" tabIndex={-1} aria-labelledby="journey-title">
    <img loading="lazy" src={night} alt=""/>
    <div className="story-chapter">
      <h2 id="journey-title">{t.journeyTitle}</h2>
      <p>{t.journeyIntro}</p>
      <div className="story-stops">{t.previews.map(({ number }, i) =>
        <button key={number} aria-pressed={station === i} aria-label={t.day + ' ' + number}
          onClick={() => setStation(i)}>{station === i ? <Check size={16}/> : null}{number}</button>)}</div>
      <div aria-live="polite" className="story-question">
        <div key={item.number}><h3>{item.question}</h3><p>{item.action}</p></div>
      </div>
      <button className="story-cta" onClick={enter}>{cta}<ArrowRight size={20}/></button>
    </div>
  </section>;
}
