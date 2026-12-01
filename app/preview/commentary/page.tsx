import { desktopPreviewEnabled } from "../../../lib/desktop-preview";
import { notFound } from "next/navigation";
import { CommentarySpread } from "./spread";
import { readPreviewPosts } from "./posts";
import "./preview.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "DonAlt on Bitcoin · Mouthfolio", robots: { index: false, follow: false } };

export default async function CommentaryPreview({ searchParams }: { searchParams: Promise<{ post?: string | string[] }> }) {
  if (!desktopPreviewEnabled()) notFound();
  const [posts, params] = await Promise.all([readPreviewPosts(), searchParams]);
  const isPostLink = posts.some(post => post.id === params.post);
  return <CommentarySpread posts={posts} showIntroduction={!isPostLink} />;
}
