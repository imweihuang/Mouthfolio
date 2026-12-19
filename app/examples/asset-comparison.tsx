"use client";

import { useEffect, useMemo, useState } from "react";
import { closedDay, postIndex, postPrice, timeScale, type PriceSeries, type ExamplePrices } from "./asset-example";
import { direct, formatClose, formatDay, postKey, postTime, shortDate, stanceLabel, type Asset, type Post } from "./illustrative-views";
import { PricePlot } from "./hourly-price-plot";
import { AllPosts, Mentions, Outlook, PostTime, PriceSource, Quote, Treemap, VoiceLabel, type Topic } from "./post-reading";
import "./examples.css";

type Selection = {
  selected: Post;
  showSelection: boolean;
  history: Post[];
  select: (post: Post) => void;
  highlight: (post?: Post) => void;
  highlighted?: Post;
};

function revealQuote(control: Element) {
  // On narrow screens the quote sits underneath the plot. Move only if it is out of view.
  if (!matchMedia("(max-width: 850px)").matches) return;
  control.closest(".mf-dashboard")?.querySelector(".mf-reading")?.scrollIntoView({ block: "nearest", behavior: "instant" });
}

function Chart({ comparing, postCount, selected, showSelection, select, history, series, highlighted, highlight }: Selection & { series: PriceSeries; comparing: boolean; postCount: number }) {
  const { asset } = selected;
  // Scrolling to a keyboard target can move another marker under a stationary pointer.
  const [hovered, setHovered] = useState<Post>();
  const [focused, setFocused] = useState<Post>();
  const over = focused ?? hovered;
  const { bars, unit, source } = series;
  const daily = asset === "ANT";
  const bitcoinReplay = source === "Binance";
  const scale = useMemo(() => timeScale(bars, daily), [bars, daily]);
  const indexOf = (post: Post) => postIndex(series, post);
  const active = over ?? highlighted;
  useEffect(() => {
    if (!active) return;
    function dismiss(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setHovered(undefined);
        setFocused(undefined);
        highlight(undefined);
      }
    }
    document.addEventListener("keydown", dismiss);
    return () => document.removeEventListener("keydown", dismiss);
  }, [active, highlight]);

  function marker(post: Post, left: number, top?: number) {
    const i = indexOf(post);
    const price = formatClose(bars[i].close) + " " + unit;
    const when = shortDate(post.date) + ", 2026 " + postTime(post) + " UTC";
    const label = [post.name, stanceLabel(post), when, price].join(" · ");
    return <button key={postKey(post)} data-post={postKey(post)} data-day={Number(post.date.slice(-2))}
      aria-label={label} aria-pressed={showSelection && selected === post}
      className="mf-view-mark" data-kind={stanceLabel(post)} data-bar-index={i}
      data-highlight={active ? active === post : undefined}
      onPointerEnter={e => { if (e.pointerType !== "touch") setHovered(post); }}
      onPointerLeave={() => setHovered(undefined)}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) setFocused(post); }}
      onBlur={() => setFocused(undefined)}
      style={{ left: left + "%", top: top === undefined ? undefined : top + "%" }}
      onClick={event => {
        setHovered(undefined);
        select(post);
        revealQuote(event.currentTarget);
      }}>
      <span className="mf-symbol-frame"><i className="mf-symbol" /></span>
      {comparing
        ? <span className="mf-mark-voice"><i data-voice={post.name} />{post.name}</span>
        : direct(post) ? <i data-voice={post.name} aria-hidden="true" />
        : <span className="mf-mark-day"><PostTime post={post} /></span>}
    </button>;
  }

  const directViews = history.filter(direct);
  return <figure className="mf-price-figure" aria-label={asset + (source ? " market prices" : " simulated prices") + " with fictional views"}>
    <figcaption data-reading={over ? "true" : undefined}>
      <span><strong>{asset === "ANT" ? "Anthropic" : "Bitcoin"}</strong> {asset}</span>
      <span>{daily ? <>
        <span className="mf-interval">Daily close</span><span className="mf-compact-interval">Daily close</span>
      </> : "Hourly close"} · {unit}</span>
      {over && <span className="mf-tooltip" aria-hidden="true">
        <VoiceLabel name={over.name} />
        <Outlook post={over} />
        <PostTime post={over} />
        <span className="mf-close">{postPrice(series, over)}</span>
      </span>}
    </figcaption>
    <PricePlot bars={bars} asset={asset} unit={unit} scale={scale}>{(x, y) => <>
      {(showSelection || active) && <span className="mf-guide" style={{ left: x(indexOf(active ?? selected)) + "%" }} />}
      {directViews.map(post => {
        const i = indexOf(post);
        return marker(post, x(i), y(bars[i].close));
      })}
    </>}</PricePlot>
    {comparing ? <div className="mf-chart-help">
      {source ? <span className="mf-milestones">
        <span className="mf-debut">Debut ${formatClose(bars[0].debut!)}</span>
        <span className="mf-trough">Low ${formatClose(Math.min(...bars.map(b => b.low!)))}</span>
        <span className="mf-record">Record ${formatClose(Math.max(...bars.map(b => b.high!)))}</span>
      </span> : <span className="mf-map-key">
        {history.map(p => <Outlook key={postKey(p)} post={p} />)}
      </span>}
      <span className="mf-pick">
        {source ? <PriceSource source={source} /> : "Opposing views"}
        <span><span className="mf-pick-separator"> · </span>{history.length} of {postCount} posts</span>
      </span>
    </div> : <>
      <div className="mf-lane" data-asset={asset} role="group" aria-label="Other posts">
        <div>{history.filter(p => !direct(p)).map(post =>
          marker(post, scale.x(indexOf(post))))}</div>
        <VoiceLabel name="Maya" />
      </div>
      <div className="mf-voice-key mf-map-key">
        {["Bullish", "Bearish", "Conditional bearish", "Mixed", "Mention only"].filter(label => history.some(p => stanceLabel(p) === label)).map(label => <span key={label} data-kind={label}>
          <i className="mf-symbol" aria-hidden="true" />
          {label.startsWith("Conditional") ? "Conditional" : label}
        </span>)}
      </div>
    </>}
    {source && !comparing && <p className="mf-provenance">
      {bitcoinReplay ? "Hourly closes · Nov 19–Dec 16 UTC" : "Daily closes through Dec 16, 2026"} · <PriceSource source={source} />
    </p>}
    {daily && source && <p className="mf-sr-only">IPO offer $83. First trade ${formatClose(bars[0].debut!)} on November 19.
      The line connects daily closing prices. Inspect a date for its intraday low and high. Only trading days have closing prices.</p>}
    <div className="mf-sr-only"><table><caption>{asset} {daily ? "daily closes · Nov 19–Dec 16, 2026" :
      "last hourly close of each day (UTC) · " + (bitcoinReplay ? "Nov 19–Dec 16, 2026" : "December 2026")}</caption>
      <thead><tr><th scope="col">Date</th><th scope="col">Close ({unit})</th>{source && daily && <><th scope="col">Day low</th><th scope="col">Day high</th></>}</tr></thead>
      <tbody>{bars.filter(bar => daily || bar.hour === 0).map(bar =>
        <tr key={bar.date}><td>{formatDay(daily ? bar.date : closedDay(bar.date))}</td><td>{formatClose(bar.close)}</td>
          {source && daily && <><td>{formatClose(bar.low!)}</td><td>{formatClose(bar.high!)}</td></>}</tr>)}</tbody>
    </table></div>
  </figure>;
}

export function Example({ asset, prices }: { asset: Asset; prices: ExamplePrices }) {
  const { posts } = prices;
  const comparing = asset === "ANT";
  const id = comparing ? "by-asset" : "by-voice";
  const [topic, setTopic] = useState<Topic>(asset);
  const [choice, select] = useState<Post>();
  const [highlighted, highlight] = useState<Post>();
  const history = posts.filter(p => p.asset === topic && (comparing ? p.featured : p.name === "Maya"));
  const selected = choice ?? history.find(p => p.turningPoint) ?? history[history.length - 1];
  const stepFrom = (from: Post, delta: number) => history[(history.indexOf(from) + delta + history.length) % history.length];
  const series = topic === "ETH" || topic === "QQQ" ? undefined : prices[topic];
  const ready = series && series.bars.length > 1 && history.every(post => postIndex(series, post) >= 0);

  function choose(next: Topic) {
    if (next !== topic) {
      select(undefined);
      highlight(undefined);
      setTopic(next);
    }
    if (matchMedia("(max-width: 850px)").matches) {
      requestAnimationFrame(() => document.getElementById("voice-detail")?.scrollIntoView({ block: "nearest", behavior: "instant" }));
    }
  }

  const chart = ready && selected
    ? <Chart key={topic} postCount={posts.filter(p => p.asset === topic).length} comparing={comparing} selected={selected} showSelection={!comparing || !!choice} select={select} history={history}
        series={series} highlighted={highlighted} highlight={highlight} />
    : <p>Prices for this example are unavailable.</p>;

  return <section className="mf-asset-section" id={id} aria-labelledby={id + "-title"}>
    <div className="mf-chapter">
      <h2 className="mf-chapter-label" id={id + "-title"}>
        {comparing ? <><span>By asset</span> Has Anthropic hit bottom?</> :
          <><span id="by-person">By voice</span> What does Maya talk about?</>}
      </h2>
      {comparing && <p className="mf-example-note">{series?.source ? "Historical prices" : series ? "Simulated prices" : "Example"} · Fictional investors and posts</p>}
    </div>
    <div className="mf-dashboard"
      onPointerDown={event => { event.currentTarget.dataset.interacted = "true"; }}
      onFocus={event => { event.currentTarget.dataset.interacted = "true"; }}
      onKeyDown={event => {
        const step = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
        if (!step || !(event.target instanceof Element) || !event.target.matches(".mf-view-mark, .mf-comparison")) return;
        event.preventDefault();
        const id = event.target.getAttribute("data-post");
        const from = history.find(post => postKey(post) === id);
        if (!from) return;
        const next = stepFrom(from, step);
        select(next);
        const selector = event.target.matches(".mf-comparison") ? ".mf-comparison" : ".mf-view-mark";
        const control = event.currentTarget.querySelector<HTMLButtonElement>(selector + '[data-post="' + postKey(next) + '"]');
        control?.focus();
        if (control) revealQuote(control);
      }}>
      {comparing ? chart : <>
        <Treemap current={topic} choose={choose} posts={posts} />
        <div className="mf-voice-story" id="voice-detail">
          {topic === "ETH" || topic === "QQQ" ? <Mentions symbol={topic} prices={prices} /> : <>
            <h3>{topic === "BTC" ? "What changed Maya’s mind?" : "Why did Maya turn bullish on Anthropic?"}</h3>
            {chart}
          </>}
        </div>
      </>}
      {ready && selected && <div className="mf-reading">
        {comparing ? history.map(post =>
          <Quote key={postKey(post)} post={post} selected={choice === post} series={series}
            onSelect={() => select(post)} onHighlight={show => highlight(show ? post : undefined)} />
        ) : <>
          <div className="mf-sequence" role="group" aria-label={"Maya’s " + selected.asset + " posts"}>
            <button type="button" aria-label="Previous post" onClick={() => select(stepFrom(selected, -1))}>←</button>
            <span>Post {history.indexOf(selected) + 1} of {history.length}</span>
            <AllPosts symbol={selected.asset} prices={prices} />
            <button type="button" aria-label="Next post" onClick={() => select(stepFrom(selected, 1))}>→</button>
          </div>
          <div className="mf-change" aria-live="polite" aria-atomic="true">
            {history.map(post => <Quote key={postKey(post)} post={post} selected={post === selected} series={series} />)}
          </div>
        </>}
      </div>}
    </div>
  </section>;
}
