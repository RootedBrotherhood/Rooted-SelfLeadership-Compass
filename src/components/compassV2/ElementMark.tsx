// A single gesture when the chapter changes. The resting shape also works without motion.
export function ElementMark({ phase }: { phase: number }) {
  return <svg key={phase} className="elementMark" viewBox="0 0 56 56" width="56" height="56"
    fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <circle cx="28" cy="28" r="26" fill="var(--mist)" stroke="var(--line)"/>
    {phase === 0 && <>
      <g className="ripple" stroke="var(--gold)">
        <ellipse cx="28" cy="37" rx="17" ry="5"/>
        <ellipse cx="28" cy="37" rx="9" ry="2.5"/>
      </g>
      <path className="drop" d="M28 11C27 16 20 21 20 26a8 8 0 0 0 16 0c0-5-7-10-8-15ZM24 26q0 3 3 4" fill="var(--paper)"/>
    </>}
    {phase === 1 && <>
      <path d="M10 31c9 4 16 3 22-4s14-5 12 0q-1 3-5 2M21 39q6 1 11-2" stroke="var(--gold)"/>
      <path className="drift" d="M16 26C17 16 26 19 32 12C33 21 30 28 16 26ZM13 29l13-9" fill="var(--paper)"/>
    </>}
    {phase === 2 && <>
      <path d="M12 28h32M28 28V18m0 4q-9 0-10-8q8-1 10 8Zm0-4q2-8 9-7q-1 7-9 7Z"/>
      <g className="roots" stroke="var(--gold)">
        <path pathLength="1" d="M28 28q1 5-2 9t-1 8M28 28q5 7 11 8l3 3M28 28q-4 5-10 6l-4 3M28 28l5 8v5M28 28l-6 6-2 6"/>
      </g>
    </>}
    {phase === 3 && <>
      <path d="M27 43C15 42 13 30 19 24q1 5 4 6c-2-9 7-12 5-19 9 6 8 14 7 17l4-4c5 9 0 19-12 19Z"/>
      <path fill="var(--gold)" stroke="none" className="ember" d="M28 42c-8-2 0-11 1-15 2 6 9 12-1 15Z"/>
      <g className="sparks" fill="var(--gold)" stroke="none"><circle cx="20" cy="17" r="1.5"/><circle cx="37" cy="13" r="1"/></g>
    </>}
    {phase === 4 && <>
      {[0, 90, 180, 270].map(angle => <g key={angle} transform={`rotate(${angle} 28 28)`}>
        <ellipse className="settle" cx="28" cy="20" rx="7" ry="10"/>
      </g>)}
      <circle cx="28" cy="28" r="4" fill="var(--gold)" stroke="var(--paper)"/>
    </>}
  </svg>;
}
