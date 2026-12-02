import { readFile } from "node:fs/promises";
import { hour, readBitcoinHistory } from "./bitcoin-history";

export type DailyClose = { date: string; close: number };
export type ExamplePrices = Record<"SPY" | "BTC", DailyClose[] | null>;

async function readSpyHistory(): Promise<DailyClose[] | null> {
  const file = process.env.MOUTHFOLIO_SPY_BARS;
  if (process.env.NODE_ENV !== "development" || !file) return null;
  try {
    const source = JSON.parse(await readFile(file, "utf8"));
    if (source.symbol !== "SPY" || source.source !== "Alpaca" || source.feed !== "iex"
        || source.timeframe !== "1Day" || source.currency !== "USD" || !Array.isArray(source.bars)) return null;
    // All April 2025 US equity sessions, excluding weekends and Good Friday.
    const sessions = Array.from({ length: 30 }, (_, i) => new Date(Date.UTC(2025, 3, i + 1)))
      .filter(d => d.getUTCDay() !== 0 && d.getUTCDay() !== 6 && d.getUTCDate() !== 18)
      .map(d => d.toISOString().slice(0, 10));
    if (source.bars.length !== sessions.length || !source.bars.every((b: DailyClose, i: number) =>
      b && b.date === sessions[i] && Number.isFinite(b.close) && b.close > 0)) return null;
    return source.bars.map(({ date, close }: DailyClose) => ({ date, close }));
  } catch { return null; }
}

export async function readExamplePrices(): Promise<ExamplePrices> {
  const start = Date.UTC(2025, 3, 1), end = Date.UTC(2025, 4, 1);
  const [SPY, bitcoin] = await Promise.all([readSpyHistory(), readBitcoinHistory(start, end)]);
  const BTC = bitcoin?.closes.flatMap((close, i) => (i + 1) % 24 === 0
    ? [{ date: new Date(bitcoin.firstClose + i * hour).toISOString().slice(0, 10), close }] : []) ?? null;
  return { SPY, BTC };
}

export async function readPilotDashboard(): Promise<string | null> {
  const file = process.env.MOUTHFOLIO_PILOT_EXAMPLE;
  if (process.env.NODE_ENV !== "development" || !file) return null;
  try {
    const config = JSON.parse(await readFile(file, "utf8"));
    const url = new URL(config.dashboard);
    const post = url.searchParams.get("post");
    if (url.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(url.hostname)
        || url.username || url.password || url.searchParams.get("asset") !== "BTC" || !post
        || !Array.isArray(config.posts) || !config.posts.some((p: { id: string }) => p?.id === post)) return null;
    return url.href;
  } catch { return null; }
}
