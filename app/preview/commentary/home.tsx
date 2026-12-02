import Link from "next/link";
import { BrandLogo } from "../../components/brand-logo";
import type { BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";
import { PriceChart } from "./price-chart";
import "./home.css";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "UTC", hourCycle: "h23" });
const readerUrl = (post: PreviewPost) => ({ pathname: "/preview/commentary", query: { post: post.id } });

function SourceQuote({ name, post }: { name: string; post: PreviewPost }) {
  const date = new Date(post.published);
  return <article className="mf-source-quote">
    <h3>{name}</h3>
    <time dateTime={post.published}>{day.format(date)} · {clock.format(date)} UTC</time>
    {post.excerpt ? <blockquote>“{post.excerpt}”</blockquote> : <p>Excerpt unavailable.</p>}
    <a href={post.url} target="_blank" rel="noreferrer" aria-label={`Read ${name}’s original post from ${day.format(date)} on X`}>Original post <span aria-hidden="true">↗</span></a>
  </article>;
}

export function CommentaryHome({ posts, history, comparison }: {
  posts: PreviewPost[]; history: BitcoinHistory | null; comparison: PreviewPost;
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
          <p>You remember the latest take. What did they say last time? Trace a person’s views over time, or compare what different people saw in the same asset.</p>
          <Link className="mf-home-cta" href={readerUrl(latest)} prefetch={false}>Explore the Bitcoin example <span aria-hidden="true">→</span></Link>
        </div>
        <div className="mf-home-sample">
          <div className="mf-sample-title"><h2>DonAlt on Bitcoin</h2><span>2 posts</span></div>
          <PriceChart history={history} posts={posts} annotate />
          <div className="mf-sample-bottom"><span>Each dot marks the last hourly close before a post.</span><Link href={readerUrl(latest)} prefetch={false}>Open reader <span aria-hidden="true">→</span></Link></div>
        </div>
      </div>

      <section className="mf-chapter mf-asset-chapter" id="by-asset" aria-labelledby="asset-title">
        <div className="mf-chapter-intro">
          <p className="mf-chapter-label">By asset</p>
          <h2 id="asset-title">Two ways of reading Bitcoin.</h2>
          <p>{latest.excerpt && comparison.excerpt
            ? "In early June, DonAlt was watching for support. Peter Brandt set out what would change his view. Read their own words, a day apart."
            : "Read the two original Bitcoin posts side by side, with the dates each person wrote them."}</p>
        </div>
        <div className="mf-voices">
          <SourceQuote name="DonAlt" post={latest} />
          <SourceQuote name="Peter Brandt" post={comparison} />
        </div>
      </section>

      <section className="mf-chapter mf-person-chapter" id="by-person" aria-labelledby="person-title">
        <div className="mf-chapter-intro">
          <p className="mf-chapter-label">By person</p>
          <h2 id="person-title">What did DonAlt say last time?</h2>
          <p>Read his April post, then his June follow-up. Both open alongside the price and the chart he shared at the time.</p>
        </div>
        <ol className="mf-chronology">{posts.map(post => <li key={post.id}>
          <div><time dateTime={post.published}>{day.format(new Date(post.published))}</time>
            <p>{post.excerpt
              ? (post.id === first.id ? "He described a bounce from support and weighed the resistance ahead." : "He considered a dip back toward $60k and said a deeper fall would surprise him.")
              : "Open the original post to read his words."}</p>
          </div>
          <Link href={readerUrl(post)} prefetch={false} aria-label={`Read DonAlt’s ${day.format(new Date(post.published))} Bitcoin post`}>Read post <span aria-hidden="true">→</span></Link>
        </li>)}</ol>
      </section>

      <section className="mf-vision" aria-labelledby="vision-title">
        <h2 id="vision-title">A searchable history of market views.</h2>
        <div><p>That’s what we’re building. When someone posts a new take on an asset you follow, the earlier one should be easy to find.</p>
          <Link href={readerUrl(latest)} prefetch={false}>Read DonAlt on Bitcoin <span aria-hidden="true">→</span></Link></div>
      </section>
    </main>
    <footer className="mf-footer"><BrandLogo width={112} /><a href="https://github.com/imweihuang/Mouthfolio">Open-source client ↗</a></footer>
  </div>;
}
