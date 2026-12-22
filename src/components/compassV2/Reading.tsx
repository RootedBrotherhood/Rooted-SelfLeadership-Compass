import { useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight } from 'lucide-react';
import { readings } from './book';
import { CTA, Sheet } from './ui';
import { useView } from './useCompass';
import { moments } from './moments';
import cover from './band-1.jpg';

export function Reading({initial}: {initial: number}) {
  const [index, select] = useState(initial);
  const {open} = useView();
  const item = readings[index];
  return <Sheet label="Aus dem Buch" title="Die vergessene Beziehung">
    <div className="seedReader">
      <div className="seedPager">
        <button type="button" aria-label="Voriger Abschnitt" disabled={!index} onClick={()=>select(index-1)}><ChevronLeft/></button>
        <span>{index+1} von {readings.length}</span>
        <button type="button" aria-label="Nächster Abschnitt" disabled={index===readings.length-1} onClick={()=>select(index+1)}><ChevronRight/></button>
      </div>
      <div aria-live="polite" aria-atomic="true">
        <div className="seedQuotation">
          <img src={cover} width="800" height="1280" alt=""/>
          <div><small>{item.part}</small><blockquote>„{item.quote}“</blockquote></div>
        </div>
        <p>{item.bridge}</p>
      </div>
      <CTA onClick={()=>open({kind:'lesson',index:item.lesson},{kind:'reading',index})}>
        {moments[item.lesson].title}
      </CTA>
      <a className="seedOutside" href="https://lasselaube.com/buecher.html#lesungen" target="_blank" rel="noopener noreferrer">
        Lesungen auf lasselaube.com <ArrowUpRight size={16}/>
      </a>
    </div>
  </Sheet>;
}

export function Accompaniment() {
  const links = [
    ['philosophie.html#manifest','Meine Philosophie','Mein persönlicher Entwurf'],
    ['mentoring.html','1:1-Mentoring','Unter vier Augen'],
    ['retreats.html#reisen','Männerretreats','Ideen für die nächsten Treffen'],
    ['brotherhood.html','Rooted Brotherhood','Ein Gespräch im Männerkreis'],
  ];
  return <Sheet title="Lasse Laube" label="Außerhalb der App">
    <p>Diese Seiten öffnen sich auf lasselaube.com. Deine Antworten im Spiegel werden dabei nicht mitgeschickt.</p>
    {links.map(([href,title,detail])=><a key={href} className="seedOutside seedPortal" href={'https://lasselaube.com/'+href} target="_blank" rel="noopener noreferrer">
      <span>{title}<small>{detail}</small></span><ArrowUpRight size={18}/></a>)}
  </Sheet>;
}
