export type Asset = "ANT" | "BTC";
export type Voice = "Maya" | "Ellis";
type Kind = "Bullish" | "Bearish" | "Conditional bullish" | "Conditional bearish" | "Mixed" | "Mention";
export type Post = {
  asset: Asset; name: Voice; date: string; hour: number; minute: number; stance: Kind;
  quote: string; before?: string; after?: string; also?: "ETH" | "QQQ";
  featured?: boolean; turningPoint?: boolean;
  etfReport?: "Dec 9" | "Dec 10"; priorCondition?: Pick<Post, "date" | "quote">;
};

// Original, fictional posts. The excerpt is always a verbatim part of the full post.
// Every time is UTC. Each price refers to the last completed close at the chart’s interval.
export const posts: Post[] = [
  { asset: "ANT", name: "Maya", date: "2026-11-23", hour: 21, minute: 36, stance: "Mention", also: "QQQ",
    quote: "I’m tracking ANT alongside QQQ to see how much of this selloff is specific to Anthropic." },
  { asset: "ANT", name: "Maya", date: "2026-11-24", hour: 21, minute: 17, stance: "Bearish", featured: true,
    before: "Even below $83, ANT looks expensive.",
    quote: "Growth is slowing. With $901B committed, I see more downside.",
    after: "Sales grew 47% in Q3 after 144% in Q2. Customers can cut usage overnight. Those leases run for years." },
  { asset: "ANT", name: "Ellis", date: "2026-11-25", hour: 21, minute: 8, stance: "Bullish", featured: true,
    before: "Still below the $83 IPO price?",
    quote: "Claude demand outstrips supply. I’d bet on a rebound.",
    after: "Over 1,900 customers spent at least $1M each in the year to September. I think they’d buy more if Anthropic had the capacity." },
  { asset: "ANT", name: "Maya", date: "2026-12-02", hour: 21, minute: 34, stance: "Mixed", also: "QQQ",
    quote: "ANT has room to run if QQQ rallies, but the cost of all that capacity still worries me." },
  { asset: "ANT", name: "Maya", date: "2026-12-09", hour: 21, minute: 12, stance: "Conditional bearish",
    quote: "If ANT closes below $110 this week, I’ll turn bearish again." },
  { asset: "ANT", name: "Maya", date: "2026-12-15", hour: 21, minute: 29, stance: "Bullish",
    before: "I underestimated how much demand there was for these shares.",
    quote: "ANT held above $110 through the selloff. I’m bullish now." },
  { asset: "BTC", name: "Maya", date: "2026-12-03", hour: 18, minute: 5, stance: "Mention", also: "ETH",
    quote: "I’m watching trading volumes in Bitcoin and Ether (ETH) today." },
  { asset: "BTC", name: "Maya", date: "2026-12-06", hour: 18, minute: 5, stance: "Bullish",
    before: "After that selloff, I expected another drop.",
    quote: "I’m bullish on Bitcoin. Buyers are back.",
    after: "What matters now is whether this bounce lasts." },
  { asset: "BTC", name: "Maya", date: "2026-12-09", hour: 18, minute: 5, stance: "Conditional bearish",
    before: "Here’s where I’d change my mind on Bitcoin.",
    quote: "Two daily closes below 50,000 would turn me bearish.",
    after: "I’ll count from today’s close, at midnight UTC." },
  { asset: "BTC", name: "Maya", date: "2026-12-12", hour: 0, minute: 5, stance: "Bearish", turningPoint: true,
    before: "Bitcoin finished below my line on Thursday and Friday.",
    quote: "I’ve changed my mind. Two daily closes below 50,000 turned me bearish.",
    after: "I’ll look again if buyers reclaim that level." },
  { asset: "BTC", name: "Maya", date: "2026-12-14", hour: 18, minute: 5, stance: "Mention", also: "ETH",
    quote: "I’ve added ETH to my weekly Bitcoin volume chart." },
  { asset: "BTC", name: "Maya", date: "2026-12-15", hour: 18, minute: 5, stance: "Bearish",
    quote: "I’m still bearish. I don’t think this bounce will last." },
];

export const postTime = (post: Post) =>
  String(post.hour).padStart(2, "0") + ":" + String(post.minute).padStart(2, "0");
export const postKey = (post: Post) => [post.asset, post.date, postTime(post), post.name].join("-");

export const stanceLabel = (post: Post) => post.stance === "Mention" ? "Mention only" : post.stance;
export const direct = (post: Post) => post.stance === "Bullish" || post.stance === "Bearish";
export const dateOf = (day: number) => "2026-12-" + String(day).padStart(2, "0");
export const shortDate = (date: string) => date.slice(5, 7) === "11" ? "Nov " + Number(date.slice(-2)) : "Dec " + Number(date.slice(-2));
export const formatDay = (date: string) => Number(date.slice(-2)) + " " + shortDate(date).slice(0, 3) + " 2026";
export const formatHour = (hour: number) => String(hour).padStart(2, "0") + ":00";
export const formatClose = new Intl.NumberFormat("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }).format;
