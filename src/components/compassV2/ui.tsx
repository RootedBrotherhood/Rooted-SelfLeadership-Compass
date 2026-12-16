import { useTexts } from './texts';
import { useEffect, useRef, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ChevronRight, X, type LucideIcon } from 'lucide-react';
import { useView } from './useCompass';

export function Row({ icon: Icon, label, detail, onClick, end, art, current, zone }: {
  icon: LucideIcon; zone?: number; current?: boolean; art?: ReactNode; label: string; detail?: string; onClick: () => void; end?: ReactNode;
}) {
  return <button type="button" className="row" aria-current={current} onClick={onClick}>
    <span className="medal" data-zone={zone}>{art ?? <Icon size={20}/>}</span>
    <span>{label}{detail && <small>{detail}</small>}</span>
    {end ?? <ChevronRight size={18}/>}
  </button>;
}

export function CTA({ children, onClick }: { children: ReactNode; onClick?: () => void }) {
  return <button type={onClick ? 'button' : 'submit'} className="primary" onClick={onClick}>
    {children}<ArrowRight size={18}/>
  </button>;
}

export function Sheet({ title, label, children }: { title: string; label?: string; children: ReactNode }) {
  const { copy } = useTexts();
  const { panel, close, back, canGoBack } = useView();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const node = ref.current!;
    const prior = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    node.showModal();
    return () => { node.close(); document.body.style.overflow = prior; };
  }, []);
  return <dialog data-kind={panel.kind} ref={ref} aria-labelledby="rc2-title" onCancel={event => {
    event.preventDefault();
    close();
  }} onClick={event => { if (event.target === event.currentTarget) close(); }}>
    <div className="sheet">
      <div className="between">
        {canGoBack ? <button className="circle" aria-label={copy.back} onClick={back}><ArrowLeft/></button> : <span/>}
        <button className="circle" aria-label={copy.close} onClick={close}><X/></button>
      </div>
      <div className="over">{label}</div><h2 id="rc2-title">{title}</h2>
      {children}
    </div>
  </dialog>;
}
