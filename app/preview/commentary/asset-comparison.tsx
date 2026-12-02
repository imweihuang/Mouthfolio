"use client";

import { useEffect, useState } from "react";
import type { DailyClose, ExamplePrices } from "./asset-example";
import { examples, formatDay, type Asset, type ExampleView } from "./illustrative-views";
import { PlotLines } from "./price-chart";

const triangle = "M8 2.5 14.5 13.5h-13Z";

function StanceMarker({ stance }: { stance: ExampleView["stance"] }) {
  return <svg className="mf-stance-symbol" data-stance={stance} width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" focusable="false">
    <g transform={stance === "Bearish" ? "rotate(180 8 8)" : undefined}>
      <path className="mf-marker-halo" d={triangle} />
      <path d={triangle} />
    </g>
  </svg>;
}

function VoiceLabel({ name }: { name: ExampleView["name"] }) {
  return <span className="mf-voice-label" data-voice={name}>{name}</span>;
}

type Voice = ExampleView["name"];
type VoiceHighlight = {
  activeVoice: Voice | null;
  setHovered: (voice: Voice | null) => void;
  setFocused: (voice: Voice | null) => void;
};

function DailyPlot({ asset, bars, views, selected, onSelect, highlight }: {
  highlight: VoiceHighlight;
  asset: Asset; bars: DailyClose[] | null; views: ExampleView[]; selected: ExampleView; onSelect: (view: ExampleView) => void;
}) {
  const { feed, unit } = examples[asset];
  const { activeVoice, setHovered, setFocused } = highlight;
  return <figure className="mf-price-figure" aria-label={asset + " historical prices with fictional views"}>
    <figcaption><strong>{asset} <span className="mf-currency">/ {unit}</span></strong><span>{feed}</span></figcaption>
    {bars ? <>
      <PlotLines closes={bars.map(bar => bar.close)}>{(x, y) => views.map(view => {
        const i = bars.findIndex(b => b.date === view.date);
        if (i === -1) return null;
        const caption = [view.name, view.stance, formatDay(view.date), bars[i].close.toLocaleString("en-US", { maximumFractionDigits: 3 }) + " " + unit].join(" · ");
        return <button key={view.date} type="button" aria-label={caption} aria-pressed={selected.date === view.date}
          className="mf-view-mark" data-stance={view.stance} data-reveal={activeVoice === view.name || undefined}
          onPointerEnter={event => { if (event.pointerType !== "touch") setHovered(view.name); }}
          onPointerLeave={() => setHovered(null)}
          onPointerDown={event => {
            if (event.pointerType === "mouse") { setFocused(null); return; }
            event.currentTarget.focus({ preventScroll: true });
            setFocused(view.name);
          }}
          onFocus={event => { if (event.currentTarget.matches(":focus-visible")) { setHovered(null); setFocused(view.name); } }}
          onBlur={() => setFocused(null)}
          style={{ left: x(i) + "%", top: y(bars[i].close) + "%" }} onClick={() => onSelect(view)}>
          <StanceMarker stance={view.stance} />
          <span className="mf-mark-label" data-voice={view.name} aria-hidden="true"><span>{view.name}</span></span>
        </button>;
      })}</PlotLines>
      <div className="mf-price-range"><span>{formatDay(bars[0].date)}</span><span>{formatDay(bars[bars.length - 1].date)}</span></div>
      {asset === "SPY" && <div className="mf-stance-key">
        <span>Stated outlook</span>
        <span><StanceMarker stance="Bullish" /> Bullish</span><span><StanceMarker stance="Bearish" /> Bearish</span>
        <span className="mf-voice-key">Voices <VoiceLabel name="Maya" /><VoiceLabel name="Ellis" /></span>
      </div>}
    </> : <p className="mf-price-empty">Historical {asset} prices are unavailable for this example.</p>}
  </figure>;
}

function Reading({ view }: { view: ExampleView }) {
  return <article>
    <header><span className="mf-view-byline"><strong><VoiceLabel name={view.name} /></strong> · <StanceMarker stance={view.stance} /> {view.stance}</span>
      <time dateTime={view.date}>{formatDay(view.date)}</time></header>
    <h3>{view.heading}</h3><blockquote>“{view.quote}”</blockquote>
  </article>;
}

function PriceData({ asset, bars }: { asset: Asset; bars: DailyClose[] | null }) {
  if (!bars) return null;
  return <details className="mf-data-note"><summary>Price data</summary>
    <p>{asset === "SPY" ? "Daily closing trades on IEX, in U.S. dollars." : "Last hourly close of each UTC day on Binance, in USDT."} Fictional views are placed at the close of the date shown.</p>
    <table><caption>{asset} · April 2025</caption><thead><tr><th scope="col">Date</th><th scope="col">Close ({examples[asset].unit})</th></tr></thead>
      <tbody>{bars.map(bar => <tr key={bar.date}><td>{formatDay(bar.date)}</td><td>{bar.close.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 3})}</td></tr>)}</tbody>
    </table>
  </details>;
}

function AssetSection({ bars, highlight }: { bars: DailyClose[] | null; highlight: VoiceHighlight }) {
  const { views } = examples.SPY;
  const ellis = views.find(view => view.name === "Ellis")!;
  const latest = views[views.length - 1];
  const [active, setActive] = useState(latest);
  const [maya, setMaya] = useState(latest);
  function choose(view: ExampleView) {
    setActive(view);
    if (view.name === "Maya") setMaya(view);
  }
  return <section className="mf-asset-section" id="by-asset" aria-labelledby="asset-title" tabIndex={-1}>
    <p className="mf-chapter-label">By asset · U.S. stocks</p>
    <h2 id="asset-title">Has the S&amp;P 500 found its April low?</h2>
    <p className="mf-asset-intro">SPDR S&amp;P 500 ETF Trust · Historical prices with fictional voices and commentary.</p>
    <div className="mf-asset-grid"><div className="mf-asset-plot">
      <DailyPlot asset="SPY" bars={bars} views={views} selected={active} onSelect={choose} highlight={highlight} />
      <PriceData asset="SPY" bars={bars} />
    </div><div className="mf-asset-reader" aria-live="polite"><Reading view={maya} /><Reading view={ellis} /></div></div>
  </section>;
}

function VoiceSection({ bars, dashboard, highlight }: { bars: DailyClose[] | null; dashboard: string | null; highlight: VoiceHighlight }) {
  const { views } = examples.BTC;
  const [selected, setSelected] = useState(views[views.length - 1]);
  return <section className="mf-chapter" id="by-voice" aria-labelledby="voice-title">
    <div className="mf-chapter-intro"><p id="by-person" className="mf-chapter-label">By voice · Fictional example</p>
      <h2 id="voice-title">Maya on Bitcoin.</h2>
      <p>What changed between her first take and her follow-up? Read each view alongside Bitcoin’s price that day.</p>
      <ol className="mf-post-history mf-person-history" aria-label="Maya’s Bitcoin posts">{views.map(view => <li key={view.date}>
        <button type="button" className="mf-post-row" aria-pressed={selected.date === view.date} onClick={() => setSelected(view)}>
          <time dateTime={view.date}>{formatDay(view.date)}</time><span>{view.heading}</span>
        </button>
      </li>)}</ol>
      {dashboard && <a className="mf-dashboard-link" href={dashboard}>Open the Bitcoin dashboard <span aria-hidden="true">→</span></a>}
    </div>
    <div className="mf-history-sample"><DailyPlot asset="BTC" bars={bars} views={views} selected={selected} onSelect={setSelected} highlight={highlight} />
      <div className="mf-person-excerpt" aria-live="polite"><div className="mf-view-byline"><strong><VoiceLabel name={selected.name} /></strong> ·
        <StanceMarker stance={selected.stance} /> {selected.stance} · <time dateTime={selected.date}>{formatDay(selected.date)}</time></div>
        <blockquote>“{selected.quote}”</blockquote></div>
      <PriceData asset="BTC" bars={bars} />
    </div>
  </section>;
}

export function AssetComparison({ prices, dashboard }: { prices: ExamplePrices; dashboard: string | null }) {
  const [hovered, setHovered] = useState<Voice | null>(null);
  const [focused, setFocused] = useState<Voice | null>(null);
  const activeVoice = hovered ?? focused;
  useEffect(() => {
    if (!activeVoice) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setHovered(null);
        setFocused(null);
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [activeVoice]);

  const highlight = { activeVoice, setHovered, setFocused };
  return <>
    <AssetSection bars={prices.SPY} highlight={highlight} />
    <VoiceSection bars={prices.BTC} dashboard={dashboard} highlight={highlight} />
  </>;
}
