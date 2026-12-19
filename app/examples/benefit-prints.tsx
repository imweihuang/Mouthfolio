// Small ink drawings for the landing page. The adjacent headings supply their meaning.
export function DivergingLines() {
  return <g fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round">
    <path d="M5 40 17 36 26 39 38 30 50 34 62 31 73 19 83 22 101 10" />
    <path d="M50 34 63 39 75 53 87 50 101 60" />
    <circle cx="50" cy="34" r="4" className="mf-print-paper" />
    <path d="M94 10 102 9 99 17M94 61 102 61 99 54" />
    <path d="M5 45 17 41 26 44 38 35 43 37" strokeWidth=".75" />
  </g>;
}

export function WatchPoint() {
  return <g stroke="currentColor" strokeLinejoin="round">
    <path d="M3 41 20 36 33 39 49 29 63 36 81 25 107 23" fill="none" strokeWidth="1.3" />
    <g transform="rotate(38 61 29)">
      <path d="M59 49H63V56H59Z" className="mf-print-paper" />
      <path d="M57.8 55H64.2V75Q61 78 57.8 75Z" fill="currentColor" />
      <path d="M59.6 58V73" fill="none" stroke="var(--v2-light-bg0)" strokeWidth=".8" />
    </g>
    <circle cx="61" cy="29" r="23" className="mf-print-paper" strokeWidth="1.6" />
    <circle cx="61" cy="29" r="20.5" fill="none" strokeWidth=".7" />
    <path d="M43 31 54 24 63 31 78 20" fill="none" strokeWidth="2.1" />
    <circle cx="63" cy="31" r="2.5" fill="currentColor" stroke="none" />
    <path d="M46 22Q48 16 55 14 M47 24Q50 17 55 16" fill="none" strokeWidth=".7" />
  </g>;
}

export function EarlierPages() {
  return <g stroke="currentColor" strokeLinejoin="round" transform="translate(4 1)">
    <g className="mf-print-paper">
      <path d="M4 28 49 14 65 52 20 66Z" />
      <path d="M16 18 61 10 69 53 24 61Z" />
      <path d="M31 9 77 7 80 52 34 55Z" />
    </g>
    <g transform="rotate(7 70 29)">
      <path d="M45 5H94V50H45Z" className="mf-print-paper" />
      <path d="M51 12H68 M51 15H61 M51 42H88" fill="none" strokeWidth=".9" />
      <path d="M51 34 59 30 65 32 72 24 79 27 87 20" fill="none" strokeWidth="1.5" />
      <circle cx="87" cy="20" r="1.8" fill="currentColor" />
    </g>
  </g>;
}
