export type Asset = "SPY" | "BTC";
export type ExampleView = { name: "Maya" | "Ellis"; stance: "Bullish" | "Bearish"; date: string; heading: string; quote: string };

export const examples: Record<Asset, { feed: string; unit: string; views: ExampleView[] }> = {
  SPY: {
    feed: "Alpaca · IEX · daily closes", unit: "USD",
    views: [
      { name: "Ellis", stance: "Bullish", date: "2025-04-22", heading: "I think the April low is in",
        quote: "I expect SPY to climb from here and the April 8 low to hold through month-end. A close below $510 would change my mind." },
      { name: "Maya", stance: "Bearish", date: "2025-04-24", heading: "I expect one more low",
        quote: "I think SPY will close below its April 8 low before May. I’d drop that call after three closes in a row above $550." },
    ],
  },
  BTC: {
    feed: "Binance spot · UTC daily closes", unit: "USDT",
    views: [
      { name: "Maya", stance: "Bearish", date: "2025-04-08", heading: "Looking for buyers on weak days",
        quote: "I expect this Bitcoin bounce to fade. I’d change my mind if buyers kept showing up on down days." },
      { name: "Maya", stance: "Bullish", date: "2025-04-17", heading: "Turning bullish above $80,000",
        quote: "I expected the bounce to fade. Bitcoin is holding above $80,000, so I lean higher from here. A close back below that level would change my mind." },
      { name: "Maya", stance: "Bullish", date: "2025-04-25", heading: "Watching who supports the move",
        quote: "I now think Bitcoin’s rally has further to go. If buyers step aside on the next down day, I’ll rethink that." },
    ],
  },
};

const dayFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
});
export const formatDay = (date: string) => dayFormatter.format(new Date(date + "T00:00:00Z"));
export const formatClose = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 3 }).format;
