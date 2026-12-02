import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { hour, readBitcoinHistory } from "./bitcoin-history";
import { readComparisonPost, readPost, type PreviewPost } from "./posts";

export type ReadingKind = "up" | "down" | "conditional-up" | "conditional-down" | "view" | "condition";
export type AssetReading = { post: PreviewPost; name: string; kind: ReadingKind; reading: string };
type PilotSource = Omit<AssetReading, "post"> & Parameters<typeof readPost>[0] & { excerptHash: string };
type Pilot = { dashboard: string; posts: PilotSource[] };

function isPilotSource(value: unknown): value is PilotSource {
  if (!value || typeof value !== "object") return false;
  const row = value as Record<string, unknown>;
  return ["name", "handle", "accountId", "id", "opening", "reading", "kind"]
    .every(key => typeof row[key] === "string" && (row[key] as string).trim().length > 0)
    && /^[a-f0-9]{64}$/.test(String(row.excerptHash))
    && /^[0-9]{10,20}$/.test(String(row.id)) && /^[0-9]{1,20}$/.test(String(row.accountId))
    && /^[a-zA-Z0-9_]{1,15}$/.test(String(row.handle))
    && ["up", "down", "conditional-up", "conditional-down", "view", "condition"].includes(String(row.kind));
}

async function localPilot(): Promise<Pilot | null> {
  const path = process.env.MOUTHFOLIO_PILOT_EXAMPLE;
  if (process.env.NODE_ENV !== "development" || !path) return null;
  const config = JSON.parse(await readFile(path, "utf8"));
  const target = new URL(config.dashboard);
  if (target.protocol !== "http:" || !["127.0.0.1", "localhost", "[::1]"].includes(target.hostname)
      || target.username || target.password || !Array.isArray(config.posts)
      || config.posts.length > 8 || !config.posts.every(isPilotSource)) throw Error("Invalid local pilot example");
  const posts: PilotSource[] = config.posts;
  if (new Set(posts.map(p => p.handle)).size !== 2 || new Set(posts.map(p => p.id)).size !== posts.length
      || !posts.some(p => p.id === target.searchParams.get("post"))) throw Error("Invalid local pilot selection");
  return { dashboard: target.href, posts };
}

// Only attach the curated reading to the same excerpt that was checked at selection time.
function checkedExcerpt(post: PreviewPost, expectedHash: string): PreviewPost {
  if (post.excerpt && createHash("sha256").update(post.excerpt).digest("hex") === expectedHash) return post;
  return { ...post, excerpt: null };
}

export async function readAssetExample(personPosts: Promise<PreviewPost[]>) {
  const pilot = await localPilot();
  const readings: AssetReading[] = pilot
    ? await Promise.all(pilot.posts.map(async source => ({
        post: checkedExcerpt(await readPost(source), source.excerptHash), name: source.name, kind: source.kind, reading: source.reading,
      })))
    : await Promise.all([
        personPosts.then(posts => ({
          post: checkedExcerpt(posts[posts.length - 1], "6e23125d2d299a4ab0179e903e8694c06770a1b20356c185c00e5261d816e56b"),
          name: "DonAlt", kind: "view" as const, reading: "Watching support near $60k",
        })),
        readComparisonPost().then(post => ({
          post: checkedExcerpt(post, "5d99a4fb8a6a37e12a0d9d5d2a2bca485730441c490cca6ed07a1129a2765137"),
          name: "Peter Brandt", kind: "condition" as const, reading: "Would reassess above $75k",
        })),
      ]);
  const day = 24 * hour;
  const dates = readings.map(({ post }) => Date.parse(post.published));
  const start = Math.floor(Math.min(...dates) / day) * day - day;
  const end = Math.floor(Math.max(...dates) / day) * day + 2 * day;
  const history = end - start > 1000 * hour ? null : await readBitcoinHistory(start, end);
  return { readings, history, dashboard: pilot?.dashboard, initialId: pilot ? new URL(pilot.dashboard).searchParams.get("post") : readings[0].post.id };
}
