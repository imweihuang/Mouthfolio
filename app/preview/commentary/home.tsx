import Link from "next/link";
import { BrandLogo } from "../../components/brand-logo";
import type { BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";
import { AssetComparison } from "./asset-comparison";
import type { readAssetExample } from "./asset-example";
import { PriceChart } from "./price-chart";
import "./home.css";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const readerUrl = (post: PreviewPost) => ({ pathname: "/preview/commentary", query: { post: post.id } });

export function CommentaryHome({ posts, history, asset }: {
  posts: PreviewPost[]; history: BitcoinHistory | null; asset: Awaited<ReturnType<typeof readAssetExample>>;
}) {
  const first = posts[0];
  const latest = posts[posts.length - 1];
  return <div className="mf-edition mf-home">
    <a href="#mf-home-main" className="skip-link">Skip to content</a>
    <header className="mf-mast">
      <Link href="/" prefetch={false}><BrandLogo /></Link>
      <nav aria-label="Page navigation"><a href="#by-asset">By asset</a><a href="#by-person">By person</a></nav>
    </header>
    <main className="mf-main" id="mf-home-main">
      <div className="mf-editorial-hero">
        <div className="mf-hero-copy">
          <h1>Make sense of <span>market chatter</span></h1>
          <p>See what people are watching in the assets you follow, where their views diverge, and what could change their minds.</p>
          {asset.dashboard
            ? <a className="mf-home-cta" href={asset.dashboard}>Open the Bitcoin dashboard <span aria-hidden="true">→</span></a>
            : <Link className="mf-home-cta" href={readerUrl(latest)} prefetch={false}>Read DonAlt on Bitcoin <span aria-hidden="true">→</span></Link>}
        </div>
        <img className="mf-hero-art" src={(process.env.MOUTHFOLIO_BASE_PATH ?? "") + "/editorial/chatter-to-clarity.webp"}
          alt="" width={1400} height={700} fetchPriority="high" />
      </div>
      <section className="mf-asset-section" id="by-asset" aria-labelledby="asset-title">
        <p className="mf-chapter-label">By asset</p>
        <h2 id="asset-title">What are people watching in Bitcoin?</h2>
        <p className="mf-asset-intro">Select a marker to read what each person said at that point in the market.</p>
        <AssetComparison readings={asset.readings} history={asset.history} initialId={asset.initialId} />
      </section>

      <section className="mf-chapter mf-person-chapter" id="by-person" aria-labelledby="person-title">
        <div className="mf-chapter-intro">
          <p className="mf-chapter-label">By person</p>
          <h2 id="person-title">See the record behind the latest call</h2>
          <p>Read DonAlt’s April and June Bitcoin posts alongside what the market did next. Decide how much weight to give his latest view.</p>
          <ol className="mf-chronology">{posts.map(post => <li key={post.id}>
            <div><time dateTime={post.published}>{day.format(new Date(post.published))}</time>
              <p>{post.excerpt
                ? (post.id === first.id ? "He described a bounce from support and weighed the resistance ahead." : "He considered a dip back toward $60k and said a deeper fall would surprise him.")
                : "Open the original post to read his words."}</p>
            </div>
            <Link href={readerUrl(post)} prefetch={false} aria-label={`Read DonAlt’s ${day.format(new Date(post.published))} Bitcoin post`}>Read post <span aria-hidden="true">→</span></Link>
          </li>)}</ol>
        </div>
        <div className="mf-history-sample">
          <PriceChart history={history} posts={posts} annotate />
          <div className="mf-sample-bottom"><span>Each dot marks the last hourly close before a post.</span><Link href={readerUrl(latest)} prefetch={false}>Open reader <span aria-hidden="true">→</span></Link></div>
        </div>
      </section>

    </main>
    <footer className="mf-footer"><BrandLogo width={112} /><a href="https://github.com/imweihuang/Mouthfolio">Open-source client ↗</a></footer>
  </div>;
}
