import type { ReactNode } from 'react';

// Shared 40-unit drawing grid with Emblem. Earth, amber wood and leafy greens.
const motifs: Record<string, ReactNode> = {
  lotus: <>
    <path fill="#d99c67" d="M3 25Q20 14 37 25q-16 20-34 0Z"/>
    <path fill="#467657" d="M19 18Q6 20 5 7q14 0 14 11Z"/>
    <path fill="#83ab74" d="M20 15Q19 3 35 3q-1 14-15 12Z"/>
    <path d="M11 12q10 6 9 10 0-9 9-14M20 20v13m0-11-6 6-4-1m4 1-1 4m7-8 5 6 4-2m-4 2v3"/>
  </>,
  heart: <>
    <path fill="#c15f46" d="M20 24 9 14C2 4 15 0 20 9c5-9 18-5 11 5Z"/>
    <path stroke="#ffda97" strokeWidth="2" d="M11 11q0-3 3-3"/>
    {[false,true].map(flip => <path key={String(flip)} transform={flip?'translate(40 0) scale(-1 1)':undefined}
      fill="#f3bf83" d="M19 36q1-8-3-11l-7-6q-3-1-2 2L5 14q-1-3-3 0l1 11 10 11ZM7 21l5 6"/>)}
  </>,
  return: <>
    <path fill="#c98a4b" d="M6 22Q3 10 17 7q15-2 16 12t-14 16Q6 34 6 22Z"/>
    <path fill="#f5d399" d="M7 20Q5 8 18 5q14-2 15 12T19 31Q7 30 7 20Z"/>
    <path d="M12 19c-2-11 13-14 16-3s-11 15-12 4q-1-8 7-5"/>
    <path fill="#fff3cd" d="M10 15C3 33 31 39 34 17c6 23-35 28-29-3l-4 1 9-10 5 12Z"/>
  </>,
  pulse: <>
    <path fill="#ffefc3" d="M9 7h22c0 8-6 11-9 13q9 5 9 13H9q0-8 9-13Q9 15 9 7Z"/>
    <path fill="#d28b43" stroke="none" d="M13 13h14l-7 7Zm-2 19 9-6 9 6Z"/>
    <path d="M20 21v3M7 7v26M33 7v26"/>
    <rect x="4" y="3" width="32" height="5" rx="2" fill="#ce9451"/>
    <rect x="4" y="32" width="32" height="5" rx="2" fill="#ce9451"/>
  </>,
  moon: <>
    <circle cx="20" cy="20" r="16" fill="#385356"/>
    <path fill="#ffda97" d="M20 7C-2 13 10 41 30 27Q11 28 20 7Z"/>
    <path fill="#fbf4d9" d="m27 6 2 6 6 2-6 2-2 6-2-6-5-2 5-2Z"/>
    <path stroke="#ffda97" d="M10 26q6 8 15 5M33 20v4m-2-2h4"/>
  </>,
  sunrise: <>
    <circle cx="20" cy="20" r="10" fill="#f8c46b"/>
    <path d="M20 2v5M9 6l3 4m-10 5 5 1M31 6l-3 4m10 5-5 1"/>
    <path fill="#e1ae6d" d="m4 27 10-10 10 12Z"/>
    <path fill="#ad6741" d="M10 30 27 16l10 14Z"/>
    <path d="M7 34h17m3 0h4M16 37h6"/>
  </>,
  gem: <>
    <path fill="#68a599" d="M4 16 12 6h16l8 10-16 20Z"/>
    <path fill="#c5e1ba" d="M4 16 12 6l3 10 5-10 5 10 3-10 8 10Z"/>
    <path fill="#447e72" d="m15 16 5 20 5-20Z"/>
    <path fill="#ffda97" d="m32 2 2 5 4 1-4 2-2 4-1-4-5-2 5-1Z"/>
  </>,
  target: <>
    <circle cx="17" cy="22" r="15" fill="#467362"/><circle cx="17" cy="22" r="11" fill="#fff3cd"/>
    <circle cx="17" cy="22" r="6.5" fill="#68a599"/><circle cx="17" cy="22" r="2.5" fill="#f8c46b"/>
    <path fill="#b5d8bb" d="m28 11 1-6 6-3-1 5 5-1-5 6-6 1Z"/>
    <path strokeWidth="2" d="M17 22 34 7"/>
  </>,
  pen: <>
    <path fill="#e7bc78" d="M6 22h12v8h14q4 6-2 6H5Z"/>
    <path fill="#fff3cd" d="M4 29q-5-8 4-8h22q-5 3-3 10t6 3H8q-8 1-4-8h5q2 5-2 5Z"/>
    <path fill="#68a599" d="M14 27Q13 7 37 3l-3 10-6 2 4 1-6 6Z"/>
    <path d="M11 31 30 10M17 23l1-8"/>
  </>,
  people: <>
    <path fill="#739677" d="M19 13Q9 16 6 5q11-1 13 8Zm2 0Q31 14 34 3q-11 0-13 10Z"/>
    <circle cx="14" cy="24" r="10" strokeWidth="6" stroke="#523c29"/>
    <circle cx="14" cy="24" r="10" strokeWidth="3" stroke="#f8c46b"/>
    <circle cx="26" cy="24" r="10" strokeWidth="6" stroke="#523c29"/>
    <circle cx="26" cy="24" r="10" strokeWidth="3" stroke="#68a599"/>
    <path strokeWidth="6" d="M15 14q7 1 9 9"/><path stroke="#f8c46b" strokeWidth="3" d="M14 14q8 0 10 10"/>
  </>,
  mic: <>
    <rect x="10" y="4" width="15" height="21" rx="7.5" fill="#75a991"/>
    <path strokeWidth="3" d="M6 18a11.5 11.5 0 0 0 23 0M17.5 30v5m-6 1h12"/>
    <path d="M10 11h5m5 0h5m-15 4h5m5 0h5m-14 4h13"/>
    <path fill="#f8c46b" d="M32 13V4l6-2v4l-4 1v6a3 2 0 1 1-2-2Z"/>
  </>,
};
const personal = [
  <g key="seed"><path fill="#ce8950" d="M9 13h22q2 10-11 19Q7 23 9 13Z"/><path fill="#926745" d="M6 14q14-18 28 0v3H6Z"/><path d="M20 8q0-5 5-6M20 32v5m-5-2 5-3 5 3"/></g>,
  <g key="wood"><circle cx="20" cy="20" r="16" fill="#d99c67"/><circle cx="20" cy="20" r="12" fill="#ffda97"/><path d="M32 11l-8 6c-7-8-16 4-6 9q8 2 8-6m-5 0h-2"/></g>,
  <g key="leaf"><path fill="#68a599" d="M9 29Q0 10 35 4q-1 32-26 25Z"/><path d="M5 35 28 12m-9 9v-8m-4 12 10-1"/></g>,
];

export function SkillEmblem({ icon, zone }: { icon?: string; zone: number }) {
  return <svg className="emblem skillEmblem" viewBox="0 0 40 40" width="36" height="36" aria-hidden="true"
    fill="none" stroke="#523c29" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    {icon && motifs[icon] || personal[zone]}
  </svg>;
}
