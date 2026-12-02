"use client";

import { useState } from "react";
import { BitcoinPlot } from "./price-chart";
import type { BitcoinHistory } from "./bitcoin-history";
import type { AssetReading, ReadingKind } from "./asset-example";

const symbols: Record<ReadingKind, string> = {
  up: "▲", down: "▼", "conditional-up": "△", "conditional-down": "▽", view: "◆", condition: "◇",
};
const directions: Record<ReadingKind, string> = {
  up: "Bullish", down: "Bearish", "conditional-up": "Conditionally bullish", "conditional-down": "Conditionally bearish",
  view: "Price view", condition: "Condition",
};
const dateline = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" });

export function AssetComparison({ readings, history, initialId }: {
  readings: AssetReading[]; history: BitcoinHistory | null; initialId: string | null;
}) {
  const voices = [...new Set(readings.map(r => r.name))];
  const ordered = [...readings].sort((a, b) => a.post.published.localeCompare(b.post.published));
  const initial = readings.find(r => r.post.id === initialId) ?? ordered[ordered.length - 1];
  const [selected, setSelected] = useState({
    active: initial.post.id,
    byVoice: { ...Object.fromEntries(ordered.map(r => [r.name, r.post.id])), [initial.name]: initial.post.id },
  });
  const visible = voices.map(name => readings.find(r => r.post.id === selected.byVoice[name])!);
  const tone = (name: string) => voices.indexOf(name) === 0 ? "mf-voice-primary" : "mf-voice-secondary";
  const plotted = ordered.filter(r => r.post.excerpt);
  return <div className="mf-asset-grid">
    <div className="mf-asset-plot">
      <BitcoinPlot history={history} posts={plotted.map(r => r.post)} label="Bitcoin hourly closes and views from both commentators">
        {({ post, left, top, date, close }) => {
          const r = plotted.find(item => item.post.id === post.id)!;
          const description = r.name + " · " + date + " · " + directions[r.kind] + " · " + r.reading + " · " + close + " USDT";
          return <button type="button" key={post.id} className={"mf-view-mark " + tone(r.name)}
            style={{ left: left + "%", top: top + "%" }} title={description} aria-label={description}
            aria-controls={"asset-reading-" + voices.indexOf(r.name)} aria-pressed={post.id === selected.active}
            onClick={() => setSelected(prev => ({ active: post.id, byVoice: { ...prev.byVoice, [r.name]: post.id } }))}>
            <span aria-hidden="true">{symbols[r.kind]}</span>
          </button>;
        }}
      </BitcoinPlot>
      <div className="mf-asset-key">
        {voices.map(name => <span key={name} className={"mf-voice-key " + tone(name)}>{name}</span>)}
        {[...new Set(plotted.map(r => r.kind))].map(kind => <span key={kind}><b aria-hidden="true">{symbols[kind]}</b> {directions[kind]}</span>)}
      </div>
    </div>
    <div className="mf-asset-reader" aria-live="polite">
      {visible.map((r, index) => <article key={r.name} className={tone(r.name)} id={"asset-reading-" + index}>
        <header><strong className="mf-voice-key">{r.name}</strong><time dateTime={r.post.published}>{dateline.format(new Date(r.post.published))} UTC</time></header>
        {r.post.excerpt ? <><h3>{r.reading}</h3><blockquote>“{r.post.excerpt}”</blockquote></> : <p>The excerpt is unavailable.</p>}
        <a href={r.post.url} target="_blank" rel="noreferrer" aria-label={"Read " + r.name + "’s original post on X"}>Original post <span aria-hidden="true">↗</span></a>
      </article>)}
    </div>
  </div>;
}
