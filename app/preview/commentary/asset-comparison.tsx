"use client";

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

function ExampleSections({ asset, setAsset, prices }: { asset: Asset; setAsset: (asset: Asset) => void; prices: ExamplePrices }) {
  const example = examples[asset];
  const [first, second, latest] = example.views;
  const [active, setActive] = useState(latest);
  const [maya, setMaya] = useState(latest);
  const [person, setPerson] = useState(latest);
  const choose = (view: ExampleView) => { setActive(view); if (view.name === "Maya") setMaya(view); };
  return <>
    <section className="mf-asset-section" id="by-asset" aria-labelledby="asset-title" tabIndex={-1}>
      <div className="mf-example-top"><p className="mf-chapter-label">By asset</p>
        <div className="mf-switch" role="group" aria-label="Market to compare">
          {(["SPY", "BTC"] as const).map(symbol => <button key={symbol} type="button"
            aria-pressed={symbol === asset} onClick={() => {
              if (symbol === asset) return;
              const next = examples[symbol].views[2];
              setActive(next); setMaya(next); setPerson(next); setAsset(symbol);
            }}>{symbol === "SPY" ? "U.S. stocks" : "Bitcoin"} <small>{symbol}</small></button>)}
        </div>
      </div>
      <h2 id="asset-title">{example.title}</h2>
      <p className="mf-asset-intro">{example.instrument} · Historical prices with fictional voices and commentary.</p>
      <div className="mf-asset-grid"><div className="mf-asset-plot">
        <DailyPlot asset={asset} bars={prices[asset]} views={example.views} selected={active} onSelect={choose} />
        <p className="mf-asset-key"><span className="mf-voice-key mf-voice-primary">Maya</span><span className="mf-voice-key">Ellis</span>
          <span>Select a marker to read a view.</span></p>
        {prices[asset] && <details className="mf-data-note"><summary>Price data</summary>
          <p>{asset === "SPY" ? "Daily closing trades on IEX, in U.S. dollars." : "Last hourly close of each UTC day on Binance, in USDT."} Fictional views are placed at the close of the date shown.</p>
          <table><caption>{asset} · April 2025</caption><thead><tr><th scope="col">Date</th><th scope="col">Close ({example.unit})</th></tr></thead>
            <tbody>{prices[asset].map(bar => <tr key={bar.date}><td>{formatDay(bar.date)}</td><td>{bar.close.toLocaleString("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 3})}</td></tr>)}</tbody></table></details>}
      </div><div className="mf-asset-reader" aria-live="polite"><Reading view={maya} /><Reading view={second} /></div></div>
    </section>
    <section className="mf-chapter mf-person-chapter" id="by-person" aria-labelledby="person-title">
      <div className="mf-chapter-intro"><p className="mf-chapter-label">By person · Fictional example</p>
        <h2 id="person-title">Did Maya change her mind?</h2>
        <p>Follow one person’s reasoning on {asset}. Step between her earlier view and the one that followed.</p>
        <div className="mf-person-history">
          {[first, latest].map(view => <button type="button" key={view.date} aria-pressed={view.date === person.date}
            onClick={() => setPerson(view)}><time dateTime={view.date}>{formatDay(view.date)}</time><span>{view.heading}</span></button>)}
        </div>
      </div>
      <div className="mf-history-sample"><DailyPlot asset={asset} bars={prices[asset]} views={[first, latest]} selected={person} onSelect={setPerson} />
        <div className="mf-person-excerpt" aria-live="polite"><time dateTime={person.date}>Maya · {formatDay(person.date)}</time>
          <blockquote>“{person.quote}”</blockquote></div>
      </div>
    </section>
  </>;
}

export function AssetComparison({ prices }: { prices: ExamplePrices }) {
  const [asset, setAsset] = useState<Asset>("SPY");
  return <ExampleSections asset={asset} setAsset={setAsset} prices={prices} />;
}
