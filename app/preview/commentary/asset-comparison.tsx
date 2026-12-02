"use client";

import Link from "next/link";
import { useState } from "react";
import type { DailyClose, ExamplePrices } from "./asset-example";
import { examples, formatDay, type Asset, type ExampleView } from "./illustrative-views";
import { PlotLines } from "./price-chart";

function DailyPlot({ asset, bars, views, selected, onSelect }: {
  asset: Asset; bars: DailyClose[] | null; views: ExampleView[]; selected: ExampleView; onSelect: (view: ExampleView) => void;
}) {
  const { feed, unit } = examples[asset];
  return <figure className="mf-price-figure" aria-label={asset + " historical prices with fictional views"}>
    <figcaption><strong>{asset} <span className="mf-currency">/ {unit}</span></strong><span>{feed}</span></figcaption>
    {bars ? <>
      <PlotLines closes={bars.map(bar => bar.close)}>{(x, y) => views.map(view => {
        const i = bars.findIndex(b => b.date === view.date);
        if (i === -1) return null;
        const caption = view.name + " · " + formatDay(view.date) + " · " + bars[i].close.toLocaleString("en-US", { maximumFractionDigits: 3 }) + " " + unit;
        return <button key={view.date} type="button" aria-label={caption} title={caption} aria-pressed={selected.date === view.date}
          className={"mf-view-mark " + (view.name === "Maya" ? "mf-voice-primary" : "")}
          style={{ left: x(i) + "%", top: y(bars[i].close) + "%" }} onClick={() => onSelect(view)}>
          <span aria-hidden="true">{view.name === "Maya" ? "●" : "◆"}</span>
        </button>;
      })}</PlotLines>
      <div className="mf-price-range"><span>{formatDay(bars[0].date)}</span><span>{formatDay(bars[bars.length - 1].date)}</span></div>
    </> : <p className="mf-price-empty">Historical {asset} prices are unavailable for this example.</p>}
  </figure>;
}

function Reading({ view }: { view: ExampleView }) {
  return <article className={view.name === "Maya" ? "mf-voice-primary" : ""}>
    <header><strong className="mf-voice-key">{view.name}</strong><time dateTime={view.date}>{formatDay(view.date)}</time></header>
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

function AssetSection({ bars }: { bars: DailyClose[] | null }) {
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
    <h2 id="asset-title">What would make the S&amp;P 500 rebound last?</h2>
    <p className="mf-asset-intro">SPDR S&amp;P 500 ETF Trust · Historical prices with fictional voices and commentary.</p>
    <div className="mf-asset-grid"><div className="mf-asset-plot">
      <DailyPlot asset="SPY" bars={bars} views={views} selected={active} onSelect={choose} />
      <p className="mf-asset-key"><span className="mf-voice-key mf-voice-primary">Maya</span>
        <span className="mf-voice-key">Ellis</span><span>Select a marker to read a view.</span></p>
      <PriceData asset="SPY" bars={bars} />
    </div><div className="mf-asset-reader" aria-live="polite"><Reading view={maya} /><Reading view={ellis} /></div></div>
  </section>;
}

function VoiceSection({ bars, readerId }: { bars: DailyClose[] | null; readerId: string }) {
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
      <Link className="mf-sourced-example" href={{ pathname: "/preview/commentary", query: { post: readerId } }} prefetch={false}>Read DonAlt’s original Bitcoin posts <span aria-hidden="true">→</span></Link>
    </div>
    <div className="mf-history-sample"><DailyPlot asset="BTC" bars={bars} views={views} selected={selected} onSelect={setSelected} />
      <div className="mf-person-excerpt" aria-live="polite"><time dateTime={selected.date}>Maya · {formatDay(selected.date)}</time>
        <blockquote>“{selected.quote}”</blockquote></div>
      <PriceData asset="BTC" bars={bars} />
    </div>
  </section>;
}

export function AssetComparison({ prices, readerId }: { prices: ExamplePrices; readerId: string }) {
  return <><AssetSection bars={prices.SPY} /><VoiceSection bars={prices.BTC} readerId={readerId} /></>;
}
