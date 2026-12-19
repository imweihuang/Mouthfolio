import { dateOf, formatClose, posts, shortDate, type Asset, type Post } from "./illustrative-views";

export type PriceBar = { date: string; hour: number; close: number; low?: number; high?: number; debut?: number };
export type PriceSeries = { bars: PriceBar[]; unit: "USD" | "USDT"; source?: "Stock Analysis" | "Binance" };
export type ExamplePrices = Record<Asset, PriceSeries> & { posts: Post[] };

const calendarTicks = ["2026-11-19", "2026-11-25", "2026-11-30", "2026-12-04", "2026-12-08", "2026-12-11", "2026-12-16"];

// A midnight UTC close belongs to the just-completed trading day.
export function closedDay(date: string) {
  return new Date(Date.parse(date + "T00:00:00Z") - 86_400_000).toISOString().slice(0, 10);
}

// Plot elapsed UTC time even across overnight and weekend gaps.
// A scrub always selects a recorded close, never a made-up point between bars.
export function timeScale(bars: PriceBar[], daily = false) {
  const hours = bars.map(bar => Date.parse(bar.date + "T00:00:00Z") / 3_600_000 + bar.hour);
  const first = hours[0];
  const span = hours[hours.length - 1] - first;
  const offset = (hour: number) => (hour - first) * 100 / span;
  const x = (i: number) => offset(hours[i]);
  const dates = bars[0].date === calendarTicks[0] ? calendarTicks : [3, 5, 7, 9, 11, 13, 15].map(dateOf);
  const ticks = dates.map(date => ({
    date, label: shortDate(date), left: Math.max(0, offset(Date.parse(date + "T00:00:00Z") / 3_600_000 + (daily ? 21 : 0))),
  }));
  function nearest(fraction: number) {
    const cursor = first + span * fraction;
    const after = hours.findIndex(hour => hour >= cursor);
    if (after < 0) return hours.length - 1;
    if (!after || hours[after] - cursor < cursor - hours[after - 1]) return after;
    return after - 1;
  }
  return { x, ticks, nearest };
}

export function postIndex(series: PriceSeries, post: Post) {
  return series.bars.findIndex(bar => bar.date === post.date && bar.hour === post.hour);
}

export function postPrice(series: PriceSeries, post: Post) {
  const price = series.bars[postIndex(series, post)]?.close;
  return price === undefined ? undefined : series.unit === "USD" ? "$" + formatClose(price) : formatClose(price) + " USDT";
}

// Standalone fictional example, one close per trading session. Nov 27 was a half day.
export const tradingDays = [
  ...[19, 20, 23, 24, 25, 27, 30].map(day => "2026-11-" + day),
  ...[1, 2, 3, 4, 7, 8, 9, 10, 11, 14, 15, 16].map(dateOf),
];
const closes = [102, 93, 89, 80, 81, 91, 98, 106, 108, 114, 121, 113, 117, 116, 114, 119, 124, 126, 130];
export const sessionHour = (date: string) => date === "2026-11-27" ? 18 : 21;
const ant = tradingDays.map((date, i) => ({ date, hour: sessionHour(date), close: closes[i] }));

// BTC trades continuously. Midnight UTC ends the preceding day.
function simulateBitcoin(values: number[]): PriceBar[] {
  let seed = 781;
  return values.flatMap((close, i) => {
    const open = values[i - 1] ?? close * .994;
    let noise = 0;
    return Array.from({ length: 24 }, (_, j) => {
      seed = (seed * 16807) % 2147483647;
      noise = .75 * noise + (seed / 2147483647 - .5) * close * .012;
      const t = (j + 1) / 24;
      const value = open + t * (close - open) + noise * Math.sin(Math.PI * t);
      const hour = (j + 1) % 24;
      const day = i + (hour === 0 ? 2 : 1);
      return { date: dateOf(day), hour, close: t === 1 ? close : Math.round(value * 100) / 100 };
    });
  });
}

export const prices: ExamplePrices = {
  posts,
  ANT: { unit: "USD", bars: ant },
  BTC: { unit: "USDT", bars: simulateBitcoin([50900, 52100, 50800, 48500, 46600, 47200, 50900, 51900,
    53300, 49850, 49700, 45900, 44700, 45300, 46600, 47800]) },
};
