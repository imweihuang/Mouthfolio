// The public client holds source references. X supplies the post and chart at preview time.
const donAlt = { handle: "DonAlt", accountId: "878219545785372673" };
const sources = [
  { ...donAlt, id: "2049322327075336413", opening: "Decent reaction" },
  { ...donAlt, id: "2061563696409911384", opening: "Could see us dip" },
];
const comparisonSource = {
  handle: "PeterLBrandt", accountId: "247857712", id: "2061782035690385779", opening: "A move back above",
};

export function isPreviewPostId(value: unknown): boolean {
  return sources.some(source => source.id === value);
}

export type PreviewPost = {
  id: string;
  url: string;
  published: string;
  excerpt: string | null;
  chart: string | null;
};

type XCard = {
  id_str?: string;
  user?: { id_str?: string; screen_name?: string };
  created_at?: string;
  text?: string;
  photos?: { url?: string }[];
};

export async function readPost({ id, opening, handle, accountId }: typeof sources[number]): Promise<PreviewPost> {
  const url = `https://x.com/${handle}/status/${id}`;
  const published = new Date(Number((BigInt(id) >> 22n) + 1288834974657n)).toISOString();
  const fallback = { id, url, published, excerpt: null, chart: null };
  try {
    const response = await fetch(`https://cdn.syndication.twimg.com/tweet-result?id=${id}&lang=en&token=0`, {
      cache: "no-store",
      signal: AbortSignal.timeout(6000),
    });
    if (!response.ok) return fallback;
    const card: XCard = await response.json();
    if (card.id_str !== id || card.user?.id_str !== accountId || card.user.screen_name !== handle ||
        !card.created_at || !card.text) return fallback;
    const paragraphs = card.text.replace(/https:\/\/t\.co\/\S+\s*$/u, "").trim().split(/\n\s*\n/u);
    const paragraph = paragraphs.find(text => text.startsWith(opening))
      ?? paragraphs.flatMap(text => text.split(/\n/u)).find(line => line.startsWith(opening));
    const words = paragraph?.split(/\s+/u) ?? [];
    const excerpt = words.length > 25 ? words.slice(0, 24).join(" ") + "…" : paragraph;
    const photo = card.photos?.[0]?.url || "";
    const chart = /^https:\/\/pbs\.twimg\.com\/media\/[\w-]+\.(png|jpg|jpeg)$/i.test(photo) ? photo : null;
    const createdAt = Date.parse(card.created_at);
    if (!Number.isFinite(createdAt)) return fallback;
    return { id, url, published: new Date(createdAt).toISOString(), excerpt: excerpt || null, chart };
  } catch (error) {
    console.warn("[mouthfolio] Preview post fetch failed:", id, error instanceof Error ? error.name : "Error");
    return fallback;
  }
}

export function readPreviewPosts(): Promise<PreviewPost[]> {
  return Promise.all(sources.map(readPost));
}


export function readComparisonPost(): Promise<PreviewPost> {
  return readPost(comparisonSource);
}
