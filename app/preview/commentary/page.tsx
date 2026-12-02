import { desktopPreviewEnabled } from "../../../lib/desktop-preview";
import { notFound } from "next/navigation";
import { readBitcoinHistory } from "./bitcoin-history";
import { readExamplePrices, readPilotDashboard } from "./asset-example";
import { CommentaryHome } from "./home";
import { readPreviewPosts, isPreviewPostId } from "./posts";
import { CommentarySpread } from "./spread";
import "./preview.css";

export const dynamic = "force-dynamic";
type PageProps = { searchParams: Promise<{ post?: string | string[] }> };

export async function generateMetadata({ searchParams }: PageProps) {
  const { post } = await searchParams;
  return {
    title: isPreviewPostId(post) ? "DonAlt on Bitcoin · Mouthfolio" : "Make sense of market chatter · Mouthfolio",
    robots: { index: false, follow: false },
  };
}

export default async function CommentaryPreview({ searchParams }: PageProps) {
  if (!desktopPreviewEnabled()) notFound();
  const { post } = await searchParams;
  if (isPreviewPostId(post)) {
    const [posts, history] = await Promise.all([readPreviewPosts(), readBitcoinHistory()]);
    return <CommentarySpread posts={posts} history={history} />;
  }
  const [prices, dashboard] = await Promise.all([readExamplePrices(), readPilotDashboard()]);
  return <CommentaryHome prices={prices} dashboard={dashboard} />;
}
