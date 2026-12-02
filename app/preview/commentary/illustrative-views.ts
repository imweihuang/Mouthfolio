export type Asset = "SPY" | "BTC";
export type ExampleView = { name: "Maya" | "Ellis"; date: string; heading: string; quote: string };

export const examples: Record<Asset, { feed: string; unit: string; views: ExampleView[] }> = {
  SPY: {
    feed: "Alpaca · IEX · daily closes", unit: "USD",
    views: [
      { name: "Maya", date: "2025-04-08", heading: "Waiting for more stocks to join",
        quote: "I’d want to see smaller companies start climbing alongside the biggest names before I trust a rebound." },
      { name: "Ellis", date: "2025-04-10", heading: "Watching the next pullback",
        quote: "For me the test is what happens on the next weak day. If buyers come back above the April low, the recovery has room." },
      { name: "Maya", date: "2025-04-24", heading: "A stronger index still needs breadth",
        quote: "The bounce gets my attention. I’d change my view if the equal-weight index kept pace for more than a few sessions." },
    ],
  },
  BTC: {
    feed: "Binance spot · UTC daily closes", unit: "USDT",
    views: [
      { name: "Maya", date: "2025-04-08", heading: "Looking for buyers on weak days",
        quote: "A sharp bounce alone wouldn’t convince me. I want to see buyers return when the first burst of buying fades." },
      { name: "Maya", date: "2025-04-25", heading: "Watching who supports the move",
        quote: "I’m more open to the rally now. Steady spot buying on a down day would give me more confidence." },
    ],
  },
};

export const formatDay = (date: string) => new Intl.DateTimeFormat("en-GB", {
  day: "numeric", month: "short", year: "numeric", timeZone: "UTC",
}).format(new Date(date + "T00:00:00Z"));
