import type { HTMLAttributes, ReactNode } from "react";
import Link from "next/link";
import { closeIndexAtPost, hour, type BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";

const markerDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const rangeDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const price = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });
type Marker = { post: PreviewPost; date: string; left: number; top: number; close: string };

export type PlotContents = (x: (i: number) => number, y: (price: number) => number) => ReactNode;

export function PlotLines({ closes, children, plotProps, inspectedClose }: {
  closes: number[]; children: PlotContents; plotProps?: HTMLAttributes<HTMLDivElement>; inspectedClose?: number;
}) {
  const min = Math.min(...closes), max = Math.max(...closes);
  const target = Math.max((max - min) / 4, 0.01);
  const scale = 10 ** Math.floor(Math.log10(target));
  const step = ([1, 2, 2.5, 5, 10].find(n => n * scale >= target) ?? 10) * scale;
  const floor = Math.floor(min / step) * step;
  const ceiling = Math.max(floor + step, Math.ceil(max / step) * step);
  const x = (i: number) => i * 100 / (closes.length - 1);
  const y = (v: number) => (ceiling - v) * 100 / (ceiling - floor);
  const ticks = Array.from({ length: Math.round((ceiling - floor) / step) + 1 }, (_, i) => ceiling - i * step);
  const points = closes.map((v, i) => x(i).toFixed(2) + "," + y(v).toFixed(2)).join(" ");
  return <div {...plotProps} className="mf-price-plot">
      {ticks.map(v => <div key={v} className="mf-price-grid" style={{ top: y(v) + "%" }} aria-hidden="true"><span hidden={inspectedClose !== undefined && Math.abs(y(v) - y(inspectedClose)) < 15}>{price.format(v)}</span></div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <polyline points={points} vectorEffect="non-scaling-stroke" />
      </svg>
      {children(x, y)}
    </div>;
}

export function BitcoinPlot({ posts, history, label, children }: {
  posts: PreviewPost[]; history: BitcoinHistory | null; label: string; children: (marker: Marker) => ReactNode;
}) {
  if (!history) return <figure className="mf-price-figure">
    <figcaption><strong>Bitcoin price and posts</strong></figcaption>
    <p className="mf-price-empty">Hourly BTC prices are unavailable. The dated posts are still accessible.</p>
  </figure>;
  const { closes, firstClose } = history;
  return <figure className="mf-price-figure" aria-label={label}>
    <figcaption><strong>Bitcoin price and posts</strong><span>Binance spot · BTC/USDT · 1h</span></figcaption>
    <PlotLines closes={closes}>{(x, y) => posts.map(post => {
        const i = closeIndexAtPost(history, post.published);
        return i === null ? null : children({ post, date: markerDay.format(new Date(post.published)), left: x(i), top: y(closes[i]), close: price.format(closes[i]) });
      })}</PlotLines>
    <div className="mf-price-range"><span>{rangeDay.format(firstClose)}</span><span>{rangeDay.format(firstClose + (closes.length - 1) * hour)} · UTC</span></div>
  </figure>;
}

export function PriceChart({ posts, history, selectedId, annotate = false }: {
  posts: PreviewPost[]; history: BitcoinHistory | null; selectedId?: string; annotate?: boolean;
}) {
  return <BitcoinPlot history={history} posts={posts} label="Bitcoin hourly closes with DonAlt’s two posts">
    {({ post, date, left, top, close }) => <Link key={post.id} className={annotate ? "mf-price-marker mf-price-callout" : "mf-price-marker"} prefetch={false}
      href={{ pathname: "/preview/commentary", query: { post: post.id } }} scroll={false}
      style={annotate ? { left: left + "%", height: top + "%" } : { left: left + "%", top: top + "%" }}
      title={date + " · preceding close " + close + " USDT"} aria-current={selectedId === post.id ? "true" : undefined}
      aria-label={"Read DonAlt’s " + date + " Bitcoin post, preceding hourly close " + close + " USDT"}>
      <span className={left > 75 ? "mf-marker-end" : undefined}>{date}
        {annotate && post.excerpt && <small>“{post.excerpt.split(/\s+/u).slice(0, 8).join(" ").replace(/[,;:].*$/, "")}…”</small>}
      </span>
    </Link>}
  </BitcoinPlot>;
}
