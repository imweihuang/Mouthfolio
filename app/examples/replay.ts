import { bitcoinPosts, bitcoinSeries } from "./bitcoin-replay";
import { prices, sessionHour, tradingDays, type ExamplePrices, type PriceSeries } from "./asset-example";

// Local review only. The standalone demo needs neither this input nor any network access.
export function landingPrices(): ExamplePrices {
  if (process.env.MOUTHFOLIO_WAITLIST_PREVIEW !== "1") return prices;
  const ant = process.env.MOUTHFOLIO_ANT_SNAPSHOT;
  const btc = process.env.MOUTHFOLIO_BTC_SNAPSHOT;
  return {
    ANT: ant ? anthropicSeries(ant) : prices.ANT,
    BTC: btc ? bitcoinSeries(btc) : prices.BTC,
    posts: btc ? [...prices.posts.filter(p => p.asset !== "BTC"), ...bitcoinPosts] : prices.posts,
  };
}

function anthropicSeries(raw: string): PriceSeries {
  const { rows, debut } = JSON.parse(raw);
  if (!Array.isArray(rows) || rows.length !== tradingDays.length) throw Error("Incomplete review period");
  const bars = rows.map((row: unknown, i: number) => {
    if (!Array.isArray(row) || row.length !== 4) throw Error("Invalid review entry");
    const [date, close, low, high] = row;
    if (tradingDays[i] !== date || ![close, low, high].every(Number.isFinite) || low <= 0 || low > close || high < close) {
      throw Error("Invalid review session");
    }
    if (i === 0 && (!Number.isFinite(debut) || debut < low || debut > high)) throw Error("Invalid opening price");
    return { date, close, low, high, hour: sessionHour(date), debut: i === 0 ? debut : undefined };
  });
  return { unit: "USD", source: "Stock Analysis", bars };
}
