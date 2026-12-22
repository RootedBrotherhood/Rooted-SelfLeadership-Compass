import { useEffect, useRef, useState } from 'react';
import { ArrowDown, ArrowRight, ArrowUp, ArrowUpRight, ChevronDown, Globe2, Menu, Pause, Play, Plus, X } from 'lucide-react';
import { detectInitialLandingLanguage, LANDING_COPY, persistLandingLanguage, type LandingLanguage } from './landing/landingCopy';
import { chapterIds, Experience, JourneyPreview, jump } from './landing/Experience';
import { usePlayer } from './compassV2/usePlayer';
import summit from './landing/summit.webp';
import portrait from './landing/summit-tall.webp';
import './landing/story.css';

export interface RootedLandingPageProps {
  initialLanguage?: LandingLanguage;
  returning?: boolean;
  onLanguageChange?: (lang: LandingLanguage) => void;
  onCreateAccount: (lang: LandingLanguage) => void;
  onSignIn: (lang: LandingLanguage) => void;
}

function Rose() {
  return <svg viewBox="0 0 48 48" width="44" height="44" fill="none" stroke="currentColor" aria-hidden="true">
    <circle cx="24" cy="24" r="18.8" strokeWidth="1.5"/>
    <circle cx="24" cy="24" r="15.5" strokeDasharray="1 3.06"/>
    <g className="story-needle">
      {[0, 90, 180, 270].map(deg => <g key={deg} transform={`rotate(${deg} 24 24)`}>
        <path d="M24 24 20.5 20.5 24 1l3.5 19.5Z"/>
        <path d="M24 24 20.5 20.5 24 1Z" fill="currentColor"/>
        <path d="m27.5 20.5 7-7-4 8Z" fill="currentColor"/>
      </g>)}
    </g>
    <circle cx="24" cy="24" r="3.5" fill="var(--brand-gold-light)"/>
  </svg>;
}

export function RootedLandingPage({ initialLanguage, onLanguageChange, onCreateAccount, onSignIn, returning }: RootedLandingPageProps) {
  const [lang, setLang] = useState(() => detectInitialLandingLanguage(initialLanguage));
  const [menu, setMenu] = useState(false);
  const [paused, pause] = useState(false);
  const [faq, answer] = useState<number | null>(null);
  const privacy = useRef<HTMLDialogElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const music = usePlayer(32);
  const t = LANDING_COPY[lang];
  const notice = t.privacyModal;
  const questions = [{ question: t.forWhom, answer: t.audience }, ...t.faqItems];

  useEffect(() => { if (initialLanguage) setLang(initialLanguage); }, [initialLanguage]);
  useEffect(() => {
    document.documentElement.lang = lang;
    document.title = t.metaTitle;
    const desc = document.querySelector('meta[name="description"]');
    desc?.setAttribute('content', t.metaDescription);
  }, [lang, t]);

  const openApp = () => { window.location.assign('/app?lang=' + lang); };
  const nav = () => { setMenu(false); jump(chapterIds[0]); };

  return <div className="story" data-paused={paused} id="anfang" tabIndex={-1}>
    <header className="story-sky" aria-label={t.ariaHeaderNav} onKeyDown={e => {
      if (e.key === 'Escape' && menu) { setMenu(false); trigger.current?.focus(); }
    }}>
      <picture aria-hidden="true">
        <source media="(max-aspect-ratio: 4/5)" srcSet={portrait}/>
        <img src={summit} alt="" decoding="async"/>
      </picture>
      <svg className="story-flock" aria-hidden="true" viewBox="0 0 120 60" fill="currentColor">
        {['translate(10 22)', 'translate(50 34) scale(.8)', 'translate(82 14) scale(.68)'].map(placement =>
          <g key={placement} transform={placement}>
            <path d="M0 0Q7-1 13 5Q18-1 27 1Q17 2 13 8Q9 2 0 0"/>
          </g>)}
      </svg>
      <div className="story-pollen" aria-hidden="true">
        {Array.from({ length: 28 }, (_, i) => <i key={i} style={{
          left: (i * 37 % 100) + '%', bottom: (i * 13 % 34) + '%',
          animationDelay: -(i * 1.7 % 13) + 's', animationDuration: (7 + i % 8) + 's',
        }}/>)}
      </div>
      <div className="story-top" onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) setMenu(false);
      }}>
        <span className="story-brand"><Rose/>{t.brand}</span>
        <button className="story-menu" ref={trigger} aria-expanded={menu} aria-controls="story-links"
          aria-label={t.menu} onClick={() => setMenu(!menu)}>{menu ? <X/> : <Menu/>}</button>
        <nav id="story-links" data-open={menu}>
          {t.sections.map((title, i) => <button key={i} onClick={() => { setMenu(false); jump(chapterIds[i]); }}>{title}</button>)}
          <label>
            <Globe2 size={17}/>{lang === 'de' ? t.languageToggleDe : t.languageToggleEn}<ChevronDown size={14}/>
            <select value={lang} aria-label={t.ariaChooseLanguage} onChange={event => {
              const next = event.target.value as LandingLanguage;
              persistLandingLanguage(next);
              setLang(next);
              onLanguageChange?.(next);
            }}>
              <option value="de" lang="de">{LANDING_COPY.de.ariaCurrentLanguage}</option>
              <option value="en" lang="en">{LANDING_COPY.en.ariaCurrentLanguage}</option>
            </select>
          </label>
        </nav>
        <div className="story-tools">
          <button className="story-login" onClick={returning ? openApp : () => onSignIn(lang)}>
            {returning ? t.openApp : t.signInLink}<ArrowUpRight size={17}/>
          </button>
        </div>
      </div>
      <div className="story-intro">
        <h1>{t.headline[0]}<br/><em>{t.headline[1]}</em></h1>
        <p>{t.lead}</p>
        {lang === 'de' && !returning && <button className="story-cta" onClick={()=>{
          const samePage=location.pathname==='/app' && location.search==='?lang=de';
          location.assign('/app?lang=de#anfang');
          if(samePage)location.reload();
        }}>Ohne Konto ausprobieren<ArrowRight size={20}/></button>}
        {(lang!=='de'||returning) && <button className="story-cta" onClick={() => { setMenu(false); jump(chapterIds[0], 'phone-preview'); }}>{t.primaryCta}<ArrowRight size={20}/></button>}
      </div>
      <div className="story-bottom">
        <button className="story-sound" aria-pressed={music.active} onClick={() => music.active ? music.stop() : music.play(0)}>
          <span aria-hidden="true">{Array.from({length: 5}, (_, i) => <i key={i}/>)}</span>
          {music.failed ? t.soundError : music.active ? t.silence : t.listen}
        </button>
        <button className="story-down" aria-label={lang==='de' && !returning?'Vorschau ansehen':t.explore} onClick={lang==='de' && !returning?()=>jump(chapterIds[0],'phone-preview'):nav}><ArrowDown strokeWidth={1.4} size={24}/></button>
        <button className="story-motion" aria-label={t.motion[Number(paused)]} title={t.motion[Number(paused)]}
          onClick={() => pause(!paused)}>{paused ? <Play size={16}/> : <Pause size={16}/>}</button>
      </div>
    </header>
    <main>
      <Experience t={t} paused={paused}/>
      <JourneyPreview t={t} cta={returning ? t.openApp : t.begin} enter={returning ? openApp : () => onCreateAccount(lang)}/>
      <section className="story-faq" id={chapterIds[3]} tabIndex={-1} aria-labelledby="questions-title">
        <h2 id="questions-title">{t.faqTitle}</h2>
        <div>{questions.map(({ question, answer: text }, i) => <div key={i}>
          <button aria-expanded={faq === i} aria-controls={'answer-' + i}
            onClick={() => answer(faq === i ? null : i)}>{question}<Plus size={20}/></button>
          <p hidden={faq !== i} id={'answer-' + i}>{text}</p>
        </div>)}</div>
      </section>
    </main>
    <footer aria-label={t.ariaFooterNav}>
      <span className="story-brand"><Rose/>{t.brand}</span>
      <button onClick={() => privacy.current?.showModal()}>{t.footerPrivacyLink}</button>
      <button onClick={() => jump('anfang')} aria-label={t.goUp}><ArrowUp size={20}/></button>
    </footer>
    <dialog ref={privacy} aria-labelledby="privacy-title" aria-describedby="privacy-intro">
      <form method="dialog"><button aria-label={notice.ariaClose}><X/></button></form>
      <h2 id="privacy-title">{notice.title}</h2><p id="privacy-intro">{notice.intro}</p>
      {notice.items.map(({ heading, body }) => <div key={heading}><h3>{heading}</h3><p>{body}</p></div>)}
      <button className="story-cta" onClick={() => privacy.current?.close()}>{notice.closeLabel}</button>
    </dialog>
  </div>;
}
