import Link from "next/link";
import { closeIndexAtPost, type BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";

const markerDay = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const price = new Intl.NumberFormat("en-US", { maximumFractionDigits: 0 });

export function PriceChart({ posts, history, selectedId, annotate = false }: {
  posts: PreviewPost[]; history: BitcoinHistory | null; selectedId?: string; annotate?: boolean;
}) {
  if (!history) return <figure className="mf-price-figure">
    <figcaption><strong>Bitcoin price and posts</strong></figcaption>
    <p className="mf-price-empty">Hourly BTC prices are unavailable. You can still read both dated posts.</p>
  </figure>;
  const { closes } = history;
  const step = 5000;
  const floor = Math.floor(Math.min(...closes) / step) * step;
  const ceiling = Math.max(floor + step, Math.ceil(Math.max(...closes) / step) * step);
  const x = (i: number) => i * 100 / (closes.length - 1);
  const y = (value: number) => (ceiling - value) * 100 / (ceiling - floor);
  const ticks = Array.from({ length: (ceiling - floor) / step + 1 }, (_, i) => ceiling - i * step);
  const points = closes.map((value, index) => x(index).toFixed(2) + "," + y(value).toFixed(2)).join(" ");

  return <figure className="mf-price-figure" aria-label="Bitcoin hourly closes with DonAlt’s two posts">
    <figcaption><strong>Bitcoin price and posts</strong><span>Binance spot · BTC/USDT · 1h</span></figcaption>
    <div className="mf-price-plot">
      {ticks.map(value => <div key={value} className="mf-price-grid" style={{ top: y(value) + "%" }} aria-hidden="true">
        <span>{price.format(value)}</span>
      </div>)}
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
        <polyline points={points} vectorEffect="non-scaling-stroke" />
      </svg>
      {posts.map(post => {
        const i = closeIndexAtPost(history, post.published);
        if (i === null) return null;
        const date = markerDay.format(new Date(post.published));
        return <Link key={post.id} className={annotate ? "mf-price-marker mf-price-callout" : "mf-price-marker"} prefetch={false}
          href={{ pathname: "/preview/commentary", query: { post: post.id } }} scroll={false}
          style={annotate ? { left: x(i) + "%", height: y(closes[i]) + "%" } : { left: x(i) + "%", top: y(closes[i]) + "%" }}
          title={`${date} · preceding close ${price.format(closes[i])} USDT`}
          aria-current={selectedId === post.id ? "true" : undefined}
          aria-label={`Read DonAlt’s ${date} Bitcoin post, preceding hourly close ${price.format(closes[i])} USDT`}>
          <span className={x(i) > 75 ? "mf-marker-end" : undefined}>{date}
            {annotate && post.excerpt && <small>“{post.excerpt.split(/\s+/u).slice(0, 8).join(" ").replace(/[,;:].*$/, "")}…”</small>}
          </span>
        </Link>;
      })}
    </div>
    <div className="mf-price-range"><span>27 Apr 2026</span><span>3 Jun 2026 · UTC</span></div>
  </figure>;
}
