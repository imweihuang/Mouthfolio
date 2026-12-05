"use client";

import { useEffect, useState } from "react";
import type { DailyClose, ExamplePrices } from "./asset-example";
import { examples, formatClose, formatDay, type Asset, type ExampleView } from "./illustrative-views";
import { DailyPricePlot } from "./daily-price-plot";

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
      <DailyPricePlot bars={bars} asset={asset}>{(x, y) => views.map(view => {
        const i = bars.findIndex(b => b.date === view.date);
        if (i === -1) return null;
        const caption = [view.name, view.stance, formatDay(view.date), bars[i].close.toLocaleString("en-US", { maximumFractionDigits: 3 }) + " " + unit].join(" · ");
        return <button key={view.date} type="button" aria-label={caption} aria-pressed={selected.date === view.date}
          className="mf-view-mark" data-bar-index={i} data-stance={view.stance} data-reveal={activeVoice === view.name || undefined}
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
      })}</DailyPricePlot>
      {asset === "SPY" && <div className="mf-stance-key">
        <span>Stated outlook</span>
        <span><StanceMarker stance="Bullish" /> Bullish</span><span><StanceMarker stance="Bearish" /> Bearish</span>
        <span className="mf-voice-key">Voices <VoiceLabel name="Maya" /><VoiceLabel name="Ellis" /></span>
      </div>}
      <div className="mf-sr-only">
        <table>
          <caption>{asset} daily closing prices · April 2025</caption>
          <thead><tr><th scope="col">Date</th><th scope="col">Close ({unit})</th></tr></thead>
          <tbody>{bars.map(bar => <tr key={bar.date}><td>{formatDay(bar.date)}</td><td>{formatClose(bar.close)}</td></tr>)}</tbody>
        </table>
      </div>
    </> : <p className="mf-price-empty">Historical {asset} prices are unavailable for this example.</p>}
  </figure>;
}

function Reading({ view, selected, onSelect }: { view: ExampleView; selected: boolean; onSelect: () => void }) {
  return <article data-selected={selected || undefined}>
    <header><span className="mf-view-byline"><strong><VoiceLabel name={view.name} /></strong> · <StanceMarker stance={view.stance} /> {view.stance}</span>
      <time dateTime={view.date}>{formatDay(view.date)}</time></header>
    <h3><button type="button" className="mf-view-heading" aria-pressed={selected} onClick={onSelect}>{view.heading}</button></h3><blockquote>“{view.quote}”</blockquote>
  </article>;
}

function AssetSection({ bars, highlight }: { bars: DailyClose[] | null; highlight: VoiceHighlight }) {
  const { views } = examples.SPY;
  const [active, setActive] = useState(views[views.length - 1]);
  return <section className="mf-asset-section" id="by-asset" aria-labelledby="asset-title" tabIndex={-1}>
    <p className="mf-chapter-label">By asset · U.S. stocks</p>
    <h2 id="asset-title">Has the S&amp;P 500 found its April low?</h2>
    <p className="mf-asset-intro">Compare two views on the same market move, including what would change each person’s mind.</p>
    <p className="mf-example-note">Prices are historical. The voices and commentary are fictional.</p>
    <div className="mf-asset-grid"><div className="mf-asset-plot">
      <DailyPlot asset="SPY" bars={bars} views={views} selected={active} onSelect={setActive} highlight={highlight} />
    </div><div className="mf-asset-reader">{views.slice().reverse().map(view =>
      <Reading key={view.date} view={view} selected={view.date === active.date} onSelect={() => setActive(view)} />
    )}</div></div>
  </section>;
}

function VoiceSection({ bars, highlight }: { bars: DailyClose[] | null; highlight: VoiceHighlight }) {
  const { views } = examples.BTC;
  const [selected, setSelected] = useState(views[views.length - 1]);
  return <section className="mf-chapter" id="by-voice" aria-labelledby="voice-title" tabIndex={-1}>
    <div className="mf-chapter-intro"><p id="by-person" className="mf-chapter-label">By voice · Fictional example</p>
      <h2 id="voice-title">Maya on Bitcoin.</h2>
      <p>Follow one voice through three Bitcoin calls. See what changed from April 8 to April 25.</p>
      <ol className="mf-post-history mf-person-history" aria-label="Maya’s Bitcoin posts">{views.map(view => <li key={view.date}>
        <button type="button" className="mf-post-row" aria-pressed={selected.date === view.date} onClick={() => setSelected(view)}>
          <time dateTime={view.date}>{formatDay(view.date)}</time><span className="mf-row-heading"><StanceMarker stance={view.stance} /><span className="mf-sr-only">{view.stance}. </span>{view.heading}</span>
        </button>
      </li>)}</ol>
    </div>
    <div className="mf-history-sample"><DailyPlot asset="BTC" bars={bars} views={views} selected={selected} onSelect={setSelected} highlight={highlight} />
      <div className="mf-person-excerpt" aria-live="polite">
        {views.map(view => {
          const close = bars?.find(bar => bar.date === view.date)?.close;
          return <div key={view.date} className="mf-excerpt-reading" aria-hidden={view.date !== selected.date || undefined}>
            <div className="mf-view-byline"><strong><VoiceLabel name={view.name} /></strong> ·
              <StanceMarker stance={view.stance} /> {view.stance} · <time dateTime={view.date}>{formatDay(view.date)}</time>
              {close !== undefined && <span className="mf-excerpt-close">· Close {formatClose(close)} {examples.BTC.unit}</span>}
            </div>
            <blockquote>“{view.quote}”</blockquote>
          </div>;
        })}
      </div>
    </div>
  </section>;
}

export function AssetComparison({ prices }: { prices: ExamplePrices }) {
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
    <VoiceSection bars={prices.BTC} highlight={highlight} />
  </>;
}
