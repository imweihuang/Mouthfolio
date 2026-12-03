const discRadius = 44;
const paperOutline = "M0.5 0.5 198 0.2 200 208 197.7 220 0.3 220.5Z";

// Both prints use the same engraved disc. The cut across it changes with the voice.
function Engraving({ side }: { side: "left" | "right" }) {
  const left = side === "left";
  const cut = left ? 47 : 91;
  const edge = left ? 43 : 66;
  const clip = `print-disc-${side}`;
  return <g transform="translate(9 26)" fill="none" stroke="currentColor">
    <defs><clipPath id={clip}><circle cx="91" cy="53" r={discRadius} /></clipPath></defs>
    <g clipPath={`url(#${clip})`}>
      {Array.from({ length: 61 }, (_, index) => {
        const line = index - 30;
        const offset = line * 1.42;
        const halfWidth = Math.sqrt(discRadius ** 2 - offset ** 2);
        const y = 53 + offset;
        const bend = Math.sin(line / 22 + (left ? 1.1 : -0.7)) * 12;
        const d = `M${91 - halfWidth} ${y} Q91 ${y + bend} ${91 + halfWidth} ${y}`;
        return <path key={line} d={d} strokeWidth={Math.max(0.45, 1.05 + 0.85 * Math.sin(line / 18 + (left ? 1 : -1)))} />;
      })}
      <path d={`M32 78 Q75 ${cut} 149 ${edge} V106 H32Z`} className="mf-print-paper" stroke="none" />
      {Array.from({ length: 18 }, (_, line) =>
        <path key={line} d={`M32 ${78 + line * 2.1} Q75 ${cut + line * 1.55} 149 ${edge + line * 2.4}`}
          strokeWidth={line % 3 === 0 ? 1.25 : 0.85} />)}
    </g>
  </g>;
}

type SheetProps = {
  side: "left" | "right";
  voice: string;
  date: string;
  title: [string, string];
  condition: [string, string];
};

function Sheet({ side, voice, date, title, condition }: SheetProps) {
  const left = side === "left";
  return <g transform={left ? "translate(156 68) rotate(-10 100 110)" : "translate(363 41) rotate(8 100 110)"}>
    <g className={`mf-print-sheet mf-print-${side}`}>
      <path d={paperOutline} transform="translate(1 4)" opacity=".14" filter="url(#print-shadow)" />
      {left && <g>
        <path d="M9 1V-17Q9-20 12-20H122L129-13V1Z" className="mf-print-paper mf-print-edge" strokeWidth=".8" />
        <text x="17" y="-5" className="mf-print-caption" fontSize="13">Example views</text>
      </g>}
      <path d={paperOutline} fill="url(#print-stock)" className="mf-print-edge" strokeWidth=".8" />
      <g className="mf-print-byline" fontSize="9">
        <text x="15" y="19">{voice}</text><text x="184" y="19" textAnchor="end">SPY / {date}</text>
      </g>
      <path d="M15 25.5H184 M15 182H184" className="mf-print-edge" strokeWidth=".7" />
      <Engraving side={side} />
      <text x="15" y="153" className="mf-print-title" fontSize="20">{title[0]}{" "}<tspan x="15" dy="22">{title[1]}</tspan></text>
      <text x="18" y="196" className="mf-print-note" fontSize="9">{condition[0]}{" "}<tspan x="18" dy="11">{condition[1]}</tspan></text>
      {left && <path className="mf-pencil-bracket" d="M13 185.5 Q8.4 186.1 8.1 187.1 L7.4 208.7 Q8.2 210 13.1 209.3"
        fill="none" strokeWidth="2.1" strokeLinecap="round" strokeLinejoin="round" pathLength="1" />}
    </g>
  </g>;
}

export function PrintedViews() {
  return <svg className="mf-hero-art mf-prints" viewBox="0 0 668 334" width="668" height="334" role="img" aria-labelledby="print-title">
    <title id="print-title">Two fictional views of SPY. Ellis thinks the April low is in. Maya expects another low. A blue bracket marks what would change Ellis’s mind.</title>
    <defs>
      <linearGradient id="print-stock" x2=".8" y2="1">
        <stop className="mf-print-white" /><stop offset=".85" className="mf-print-white" /><stop offset="1" className="mf-print-gray" />
      </linearGradient>
      <filter id="print-shadow" x="-15%" y="-15%" width="130%" height="140%"><feGaussianBlur stdDeviation="3.2" /></filter>
      <pattern id="print-hatching" width="3" height="10" patternUnits="userSpaceOnUse">
        <path d="M2 1 0 8" stroke="currentColor" strokeWidth=".7" />
      </pattern>
      <g id="print-scrap">
        <path d="M0 0 56 1 55 15 48 16 44 15 39 16 0 15Z" className="mf-print-paper mf-print-edge" strokeWidth=".7" />
        <path d="M5 4H51V12H5Z" fill="url(#print-hatching)" />
      </g>
    </defs>
    <g transform="translate(35 157) rotate(-18)"><use href="#print-scrap" className="mf-print-scrap" /></g>
    <g transform="translate(83 107) rotate(13) scale(1.18 1)"><use href="#print-scrap" className="mf-print-scrap" /></g>
    <g transform="translate(77 207) rotate(-11) scale(.86 1)"><use href="#print-scrap" className="mf-print-scrap" /></g>
    <Sheet side="left" voice="ELLIS" date="22 APR" title={["I think the April", "low is in"]} condition={["A close below $510 would", "change my mind."]} />
    <Sheet side="right" voice="MAYA" date="24 APR" title={["I expect one", "more low"]} condition={["Three closes above $550 in a row", "would change my mind."]} />
  </svg>;
}
