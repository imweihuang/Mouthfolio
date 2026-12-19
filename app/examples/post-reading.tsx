"use client";

import { closedDay, postPrice, type PriceSeries, type ExamplePrices } from "./asset-example";
import { useRef, type ReactNode } from "react";
import { formatClose, formatHour, postKey, postTime, shortDate, stanceLabel, type Asset, type Post, type Voice } from "./illustrative-views";

export function VoiceLabel({ name }: { name: Voice }) {
  return <strong className="mf-name"><i data-voice={name} aria-hidden="true" />{name}</strong>;
}

export function Outlook({ post }: { post: Post }) {
  const conditional = post.stance.startsWith("Conditional");
  const label = stanceLabel(post);
  return <span className="mf-outlook" data-kind={label}>
    <i className="mf-symbol" aria-hidden="true" />
    {conditional ? <>Conditional<span className="mf-sr-only"> {label.split(" ")[1]}</span></> : label}
  </span>;
}

export function PostTime({ post }: { post: Post }) {
  return <time dateTime={post.date}>{shortDate(post.date)}</time>;
}

function ReadingDialog({ title, label, trigger, children, onOpen, className }: {
  title: string;
  label?: string;
  trigger: ReactNode;
  children: ReactNode;
  onOpen?: () => void;
  className: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  return <>
    <button type="button" aria-haspopup="dialog" aria-label={label} className={className}
      onClick={() => {
        onOpen?.();
        dialog.current?.showModal();
      }}>{trigger}</button>
    <dialog ref={dialog} className="mf-original" aria-label={title}
      onClick={event => { if (event.target === event.currentTarget) dialog.current?.close(); }}>
      <div>
        <header>
          <h4>{title}</h4>
          <button type="button" aria-label="Close" onClick={() => dialog.current?.close()}>
            <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden="true">
              <path d="m3 3 12 12M15 3 3 15" fill="none" stroke="currentColor" strokeWidth="1.5" />
            </svg>
          </button>
        </header>
        {children}
      </div>
    </dialog>
  </>;
}

export function PriceSource({ source }: { source: NonNullable<PriceSeries["source"]> }) {
  const bitcoin = source === "Binance";
  const href = bitcoin ? "https://data.binance.vision/?prefix=data/spot/daily/klines/BTCUSDT/1h/" : "https://stockanalysis.com/stocks/ant/history/";
  return <a className="mf-history" href={href} target="_blank" rel="noopener noreferrer">{bitcoin ? "Binance spot" : source}</a>;
}

function FullPost({ post, series, onSelect }: Pick<QuoteProps, "post" | "series" | "onSelect">) {
  const closeTime = formatHour(post.hour);
  const posted = postTime(post);
  const price = postPrice(series, post);
  const prior = post.priorCondition;
  const dailyCloses = post.turningPoint ? series.bars
    .filter(bar => bar.hour === 0 && bar.date <= post.date)
    .slice(prior ? -3 : -2) : [];
  return <ReadingDialog title="Full post · Fictional example" onOpen={onSelect}
    label={"Full post by " + post.name + " on " + shortDate(post.date)}
    className="mf-source" trigger={<>Full post <span aria-hidden="true">→</span></>}>
    <p className="mf-byline"><VoiceLabel name={post.name} /><Outlook post={post} /></p>
    <blockquote>“{post.before && post.before + " "}<mark>{post.quote}</mark>{post.after && " " + post.after}”</blockquote>
    {post.turningPoint && <div className="mf-check">
      {prior ? <>
        <strong>Maya’s condition on {shortDate(prior.date)}</strong>
        <p className="mf-prior">“{prior.quote}”</p>
      </> : <strong>The two daily closes</strong>}
      {dailyCloses.map(candle =>
        <div className="mf-stamp" key={candle.date}>
          <span>{shortDate(closedDay(candle.date))} close · UTC</span>
          <b>{formatClose(candle.close)} {series.unit}</b>
        </div>)}
    </div>}
    <div className="mf-stamp"><span>Posted</span>
      <time dateTime={post.date + "T" + posted + ":00Z"}>{shortDate(post.date)}, 2026 · {posted} UTC</time>
    </div>
    <div className="mf-stamp"><span>{post.asset} close</span>
      <span><b>{price ?? "Unavailable"}</b>{" · "}<time dateTime={post.date + "T" + closeTime + ":00Z"}>{closeTime} UTC</time></span>
    </div>
    <p className="mf-muted">{series.source ? <>{post.asset === "BTC" ? "Hourly" : "Daily"} price history · <PriceSource source={series.source} /></> : "The investor, post and price are fictional."}</p>
    {post.etfReport && <p className="mf-context-links">ETF flows
      <a className="mf-history" href="https://farside.co.uk/bitcoin-etf-flow-all-data/" target="_blank" rel="noopener noreferrer">Farside Investors</a>
      <a className="mf-history" href={post.etfReport === "Dec 9" ? "https://www.theblock.co/news/markets/2026-12-09-spot-bitcoin-etfs-418-million-inflow-452566" :
        "https://invezz.com/ca/news/2026/12/10/bitcoin-price-today-etfs-add-dollar809m-in-three-days-as-btc-slides-after-fed/"}
        target="_blank" rel="noopener noreferrer">{post.etfReport} report</a>
    </p>}
    {post.featured && <p className="mf-context-links">Background
      <a className="mf-history" href="https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm" target="_blank" rel="noopener noreferrer">IPO prospectus</a>
      {post.name === "Maya" && <a className="mf-history" href="https://www.investing.com/news/stock-market-news/anthropics-quarterly-loss-shrinks-revenue-jumps-ahead-of-blockbuster-ipo-4992139" target="_blank" rel="noopener noreferrer">Reuters</a>}
    </p>}
  </ReadingDialog>;
}

type QuoteProps = {
  post: Post;
  series: PriceSeries;
  selected: boolean;
  onSelect?: () => void;
  onHighlight?: (show: boolean) => void;
};

export function Quote({ post, series, selected, onSelect, onHighlight }: QuoteProps) {
  const price = postPrice(series, post);
  const content = <>
    <span className="mf-byline">
      <VoiceLabel name={post.name} /><Outlook post={post} />
      {onSelect ? <time dateTime={post.date + "T" + postTime(post) + ":00Z"}>{shortDate(post.date)}</time> : <PostTime post={post} />}
    </span>
    <span className="mf-quote">“{post.quote}”</span>
  </>;
  return <div className="mf-reading-post" data-selected={selected || undefined}
    onPointerEnter={e => { if (e.pointerType !== "touch") onHighlight?.(true); }}
    onPointerLeave={() => onHighlight?.(false)}>
    {onSelect ? <button className="mf-comparison" data-post={postKey(post)} data-day={Number(post.date.slice(-2))} aria-pressed={selected} onClick={onSelect}
      onFocus={e => { if (e.currentTarget.matches(":focus-visible")) onHighlight?.(true); }}
      onBlur={() => onHighlight?.(false)}>{content}</button> : content}
    <div className="mf-source-row">
      <span>{post.asset} <b>{price ?? "Unavailable"}</b></span>
      <FullPost post={post} series={series} onSelect={onSelect} />
    </div>
  </div>;
}

export type Topic = Asset | NonNullable<Post["also"]>;

function mayaPosts(posts: Post[]) {
  return posts.filter(p => p.name === "Maya").sort((a, b) =>
    b.date.localeCompare(a.date) || b.hour - a.hour || b.minute - a.minute);
}

function forTopic(records: Post[], symbol: Topic) {
  return records.filter(p => p.asset === symbol || p.also === symbol);
}

const sized = (counts: number[]) => counts.map(n => n + "fr").join(" ");

export function Treemap({ current, choose, posts }: { current: Topic; choose: (symbol: Topic) => void; posts: Post[] }) {
  const records = mayaPosts(posts);
  const symbols = new Set(records.flatMap(p => p.also ? [p.asset, p.also] : [p.asset]));
  const tiles = Array.from(symbols, symbol => {
    const matches = forTopic(records, symbol);
    const latest = matches.find(p => p.asset === symbol && (p.stance === "Bullish" || p.stance === "Bearish"));
    return { symbol, count: matches.length, latest, label: latest?.stance ?? "Mention only" };
  }).sort((a, b) => b.count - a.count);

  // An equal area per post, including the two smaller assets in the last column.
  const stack = tiles.slice(2).map(t => t.count);
  const columns = [...tiles.slice(0, 2).map(t => t.count), stack.reduce((a, b) => a + b, 0)];

  return <div className="mf-map" id="mouthfolio">
    <h3 className="mf-map-title">Maya’s Mouthfolio</h3>
    <p className="mf-muted">Nov 19 – Dec 16, 2026 · Views, not holdings</p>
    <div className="mf-tiles" role="group" aria-label="Choose an asset Maya mentioned"
      style={{ gridTemplateColumns: sized(columns), gridTemplateRows: sized(stack) }}>
      {tiles.map(({ symbol, count, latest, label }) =>
        <div className="mf-tile" key={symbol}>
          <button type="button" className="mf-tile-button" data-view={label} aria-pressed={current === symbol}
            aria-controls="voice-detail" onClick={() => choose(symbol)}>
            <strong>{symbol}</strong>
            <span className="mf-count">{count} posts</span>
            {latest && <span className="mf-recent"><span>Latest</span><PostTime post={latest} /></span>}
            <span className="mf-tile-status" data-kind={label}>
              <i className="mf-symbol" aria-hidden="true" />
              {label === "Mention only" ? <>Mention<span className="mf-sr-only"> only</span></> : label}
            </span>
          </button>
        </div>)}
    </div>
    <p className="mf-size">Bigger tiles mean more posts. Color shows her latest view. Pick one to read.</p>
  </div>;
}

function PostList({ symbol, prices }: { symbol: Topic; prices: ExamplePrices }) {
  return <div className="mf-map-posts">{forTopic(mayaPosts(prices.posts), symbol).map(p =>
    <article key={postKey(p)}>
      <div className="mf-list-facts">
        <PostTime post={p} />
        {symbol === p.asset ? <>
          <Outlook post={p} />
          <b>{postPrice(prices[p.asset], p) ?? "Price unavailable"}</b>
        </> : <span className="mf-outlook" data-kind="Mention only"><i className="mf-symbol" aria-hidden="true" />Mention only</span>}
      </div>
      <blockquote>“{p.before && p.before + " "}{p.quote}{p.after && " " + p.after}”</blockquote>
    </article>)}
  </div>;
}

export function AllPosts({ symbol, prices }: { symbol: Asset; prices: ExamplePrices }) {
  return <ReadingDialog title={"Posts mentioning " + symbol} className="mf-archive"
    label={"All " + symbol + " posts by Maya"} trigger={<>All {symbol} posts</>}>
    <p className="mf-byline"><VoiceLabel name="Maya" /><span>{symbol === "ANT" || prices[symbol].source ? "Nov–Dec" : "Dec"} 2026 · Fictional posts</span></p>
    <p className="mf-muted">{prices[symbol].source ?? "Simulated prices"} · Last {symbol === "ANT" ? "daily" : "hourly"} close before each post</p>
    <PostList symbol={symbol} prices={prices} />
  </ReadingDialog>;
}

export function Mentions({ symbol, prices }: { symbol: "ETH" | "QQQ"; prices: ExamplePrices }) {
  return <>
    <h3>Where did Maya mention {symbol}?</h3>
    <p className="mf-muted">Maya named {symbol === "ETH" ? "Ether" : "QQQ"} without taking a side. This example has no {symbol} prices.</p>
    <PostList symbol={symbol} prices={prices} />
  </>;
}
