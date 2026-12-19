import type { Post } from "./illustrative-views";
import type { PriceSeries } from "./asset-example";

// Fictional posts for the local historical replay. Use only information available by each timestamp.
const condition = {
  date: "2026-12-09",
  quote: "If we close below $50K two days in a row, I’ll turn bearish.",
};

export const bitcoinPosts: Post[] = [
  { asset: "BTC", name: "Maya", date: "2026-11-22", hour: 0, minute: 14, stance: "Bullish",
    quote: "Bitcoin fell to $55K and still closed above $60K. I’m bullish.",
    after: "I think buyers will step in again if we get another dip." },
  { asset: "BTC", name: "Maya", date: "2026-11-26", hour: 15, minute: 23, stance: "Mention", also: "ETH",
    quote: "I’m comparing Bitcoin and Ether (ETH) trading volumes over Thanksgiving." },
  { asset: "BTC", name: "Maya", date: "2026-12-03", hour: 18, minute: 9, stance: "Mention", also: "ETH",
    quote: "I’ve put Bitcoin and Ether (ETH) on the same chart to see when today’s selling started." },
  { asset: "BTC", name: "Maya", date: "2026-12-06", hour: 18, minute: 5, stance: "Bullish",
    before: "Bitcoin went from under $41K on Saturday to over $46K today.",
    quote: "I was early at $60K. I’m still bullish, but I want to see ETF buyers come back.",
    after: "Monday will tell us more than a weekend bounce can." },
  { asset: "BTC", name: "Maya", ...condition, hour: 18, minute: 5, stance: "Conditional bearish", etfReport: "Dec 9",
    before: "U.S. spot Bitcoin ETFs took in $632M on Monday and Tuesday. Bitcoin’s back above $50K.",
    after: "I’m using the daily close at midnight UTC." },
  { asset: "BTC", name: "Maya", date: "2026-12-12", hour: 0, minute: 5, stance: "Bearish", turningPoint: true,
    priorCondition: condition, etfReport: "Dec 10",
    before: "U.S. spot Bitcoin ETFs took in $809M from Monday to Wednesday.",
    quote: "I thought ETF buyers would defend $50K. Two closes below it changed my mind.",
    after: "I’m bearish now." },
];

// The review server supplies only the timestamp and price of each completed spot hour.
export function bitcoinSeries(raw: string): PriceSeries {
  const { symbol, interval, rows } = JSON.parse(raw);
  const start = Date.UTC(2026, 10, 19);
  const end = Date.UTC(2026, 11, 17);
  const hour = 3_600_000;
  if (symbol !== "BTCUSDT" || interval !== "1h" || !Array.isArray(rows) || rows.length !== (end - start) / hour) {
    throw Error("Expected BTC/USDT spot hours for Nov 19–Dec 16 UTC");
  }
  const bars = rows.map((row: unknown, i: number) => {
    if (!Array.isArray(row) || row.length !== 2 || row[0] !== start + (i + 1) * hour ||
        !Number.isFinite(row[1]) || row[1] <= 0) throw Error("Invalid BTC/USDT close");
    const time = new Date(row[0]);
    return { date: time.toISOString().slice(0, 10), hour: time.getUTCHours(), close: row[1] };
  });
  return { unit: "USDT", source: "Binance", bars };
}
