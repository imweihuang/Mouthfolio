// Small ink drawings for the landing page. The adjacent headings supply their meaning.
export function DivergingLines() {
  return <g fill="none" stroke="currentColor" strokeLinecap="round">
    {Array.from({ length: 11 }, (_, i) => {
      const start = 38 + i * 1.05;
      const upper = 12 + i * 1.08;
      const lower = 53 + i * 1.03;
      return <g key={i} strokeWidth={i % 4 === 0 ? 1.05 : .68}>
        <path d={`M3 ${start} C28 ${start - 10} 39 ${start + 3} 54 ${start - 5} S81 ${upper - 8} 109 ${upper}`} />
        <path d={`M48 ${start - 2} C62 ${start - 6} 76 ${lower + 4} 108 ${lower}`} />
      </g>;
    })}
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
