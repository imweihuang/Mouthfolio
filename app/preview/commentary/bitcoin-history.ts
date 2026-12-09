// Fixed historical window around the two selected public posts, in UTC.
const personStart = Date.parse("2026-04-27T00:00:00Z");
const personEnd = Date.parse("2026-06-04T00:00:00Z");
export const hour = 3_600_000;

export type BitcoinHistory = { firstClose: number; closes: number[] };

export async function readBitcoinHistory(start = personStart, end = personEnd): Promise<BitcoinHistory | null> {
  const url = new URL("https://data-api.binance.vision/api/v3/klines");
  url.search = new URLSearchParams({
    symbol: "BTCUSDT", interval: "1h", startTime: String(start),
    endTime: String(end - 1), limit: "1000",
  }).toString();
  try {
    const response = await fetch(url, { next: { revalidate: 86400 }, signal: AbortSignal.timeout(6000) });
    if (!response.ok) return null;
    const bars: unknown = await response.json();
    if (!Array.isArray(bars) || bars.length !== (end - start) / hour) return null;
    const closes: number[] = [];
    for (const [index, bar] of bars.entries()) {
      const open = start + index * hour;
      if (!Array.isArray(bar) || bar[0] !== open || bar[6] !== open + hour - 1 || typeof bar[4] !== "string") return null;
      const close = Number(bar[4]);
      if (!Number.isFinite(close) || close <= 0) return null;
      closes.push(close);
    }
    return { firstClose: start + hour - 1, closes };
  } catch (error) {
    console.warn("[mouthfolio] Preview Bitcoin history fetch failed:", error instanceof Error ? error.name : "Error");
    return null;
  }
}

// Only a completed close may anchor a post; never use the later close of its own hour.
export function closeIndexAtPost(history: BitcoinHistory, published: string): number | null {
  const index = Math.floor((Date.parse(published) - history.firstClose) / hour);
  return Number.isInteger(index) && index >= 0 && index < history.closes.length ? index : null;
}
