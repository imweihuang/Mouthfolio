import { notFound } from "next/navigation";
import { CommentarySpread } from "./spread";
import { readPreviewPosts } from "./posts";
import "./preview.css";

export const dynamic = "force-dynamic";
export const metadata = { title: "DonAlt on Bitcoin · Mouthfolio", robots: { index: false, follow: false } };

export default async function CommentaryPreview() {
  if (process.env.NODE_ENV !== "development" || process.env.MOUTHFOLIO_DESKTOP_PREVIEW !== "1") notFound();
  return <CommentarySpread posts={await readPreviewPosts()} />;
}
