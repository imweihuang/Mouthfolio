import Link from "next/link";
import { BrandLogo } from "../../components/brand-logo";
import type { BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";
import { PriceChart } from "./price-chart";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });

function shortQuote(excerpt: string) {
  const words = excerpt.split(/\s+/);
  if (words.length <= 8) return excerpt;
  const opening = words.slice(0, 8).join(" ").replace(/[,;:].*$/, "");
  return opening + "…";
}

export function CommentaryHome({ posts, history }: { posts: PreviewPost[]; history: BitcoinHistory | null }) {
  const latest = posts[posts.length - 1];
  return <div className="mf-edition mf-home">
    <a href="#mf-home-main" className="skip-link">Skip to content</a>
    <header className="mf-mast"><Link href="/" prefetch={false}><BrandLogo /></Link>
      <nav aria-label="Page navigation"><a href="#mf-example">See an example <span aria-hidden="true">↓</span></a></nav>
    </header>
    <main className="mf-main" id="mf-home-main">
      <div className="mf-home-intro">
        <h1>Make sense of <span>market chatter</span></h1>
        <p>Compare what people are saying about an asset, or follow one person’s views over time. Go back to the original post whenever you want the context.</p>
      </div>
      <div className="mf-questions">
        <div><p>By asset</p><h2>Where do people agree or disagree on Bitcoin?</h2></div>
        <div><p>By person</p><h2>What did DonAlt say about Bitcoin last time?</h2></div>
      </div>
      <section id="mf-example" className="mf-example" aria-labelledby="mf-example-title">
        <div className="mf-example-copy">
          <h2 id="mf-example-title">DonAlt on Bitcoin</h2>
          <ol>{posts.map(post => <li key={post.id}><time dateTime={post.published}>{day.format(new Date(post.published))}</time>
            <span>{post.excerpt ? <>“{shortQuote(post.excerpt)}”</> : "Original excerpt unavailable"}</span>
          </li>)}</ol>
          <Link className="mf-compare" href={{ pathname: "/preview/commentary", query: { post: latest.id } }} prefetch={false}>
            Compare the two posts <span aria-hidden="true">→</span>
          </Link>
        </div>
        <PriceChart history={history} posts={posts} />
      </section>
    </main>
    <footer className="mf-footer"><BrandLogo width={112} /><a href="https://github.com/imweihuang/Mouthfolio">Open-source client ↗</a></footer>
  </div>;
}
