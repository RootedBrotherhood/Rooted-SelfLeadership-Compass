// Tiny illustrated objects for the Compass menu, all drawn on the same grid.
const icons = {
  compass: <>
    <path d="M17 7V5a3 3 0 0 1 6 0v2" fill="none"/>
    <circle cx="20" cy="21" r="16" fill="#d2a460"/>
    <circle cx="20" cy="21" r="13.5" fill="#fbf4d9"/>
    <path d="M20 9v3m0 18v3M8 21h3m18 0h3m-20-8 2 2m12 12 2 2m-17 1 2-2m14-14 2-2"/>
    <path fill="#366661" d="m27 11-3 13-7-6z"/><path fill="#bc673e" d="m13 31 4-13 7 6z"/>
    <circle cx="20.5" cy="21" r="2" fill="#f3cf86"/>
  </>,
  journal: <>
    <path fill="#bc7945" d="M8 7 28 4l4 4v25L12 36l-4-3z"/>
    <path fill="#f6e5bb" d="M9 10 29 7v23l-20 3z"/>
    <path fill="#ad6741" d="m12 12 21-4v24l-21 4z"/><path d="m16 12 1 23M9 15h6M9 27h6"/>
    <path fill="#ffda97" d="M24 25c-7-6-2-9 4-11 0 6 1 8-4 11z"/><path d="m22 28 4-9"/>
  </>,
  habits: <>
    <path fill="#d99c67" d="M6 17h27l-4 18H10z"/><path fill="#fff3cd" d="M5 10h29v19H5z"/>
    <path fill="#467657" d="M5 8h29v7H5z"/><path d="M12 5v6M27 5v6"/>
    <path stroke="#467657" strokeWidth="2.8" fill="none" d="m13 22 4 3 8-7"/>
  </>,
  trail: <>
    <path fill="#f5d399" d="m3 12 11-5 12 4 11-5v23l-11 6-12-5-11 5z"/>
    <path fill="#cad99f" d="M14 7v23l12 5V11z"/>
    <path fill="none" strokeDasharray="2 3" d="M7 28c6-11 11 4 19-8"/>
    <path fill="#bf6243" d="M32 13c0 3-6 10-6 10s-6-7-6-10a6 6 0 1 1 12 0z"/><circle fill="#fff5da" cx="26" cy="13" r="2"/>
  </>,
  values: <>
    <path fill="#68a599" d="m3 16 8-10h18l8 10-17 19z"/>
    <path fill="#b5d8bb" d="m3 16 8-10 3 10 6-10 6 10 3-10 8 10z"/>
    <path fill="#447e72" d="m14 16 6 19 6-19z"/><path d="M29 4v8m-4-4h8" stroke="#fff9dc" strokeWidth="2"/>
  </>,
  landscape: <>
    <circle cx="20" cy="20" r="16.5" fill="#f6d79a"/><circle cx="23" cy="13" r="5" fill="#fff6c2" stroke="none"/>
    <path fill="#739677" d="m4 23 10-11 8 9 6-6 8 8-2 5H6z"/>
    <path fill="#36625b" d="m5 26 12-4 10 4 8-2c-4 16-25 16-30 2z"/>
    <path fill="none" stroke="#ebcc8d" d="M13 26h11m-6 4h9m-12 3h7"/>
  </>,
  music: <>
    <path fill="#bf7743" d="M15 12 32 6v20h-3V13l-11 4v13h-3z"/>
    <ellipse cx="12" cy="30" rx="6" ry="4" fill="#467362"/><ellipse cx="26" cy="26" rx="6" ry="4" fill="#467362"/>
    <path fill="#f8c46b" d="m8 7 1 4 4 1-4 1-1 4-1-4-4-1 4-1z"/>
  </>,
};
export function Emblem({ kind }: { kind: keyof typeof icons }) {
  return <svg width="36" height="36" aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="#523c29" strokeLinejoin="round" strokeLinecap="round" className="emblem">
    {icons[kind]}
  </svg>;
}
