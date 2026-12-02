"use client";

import { BrandLogo } from "../../components/brand-logo";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState, type MouseEvent } from "react";
import { PriceChart } from "./price-chart";
import type { BitcoinHistory } from "./bitcoin-history";
import type { PreviewPost } from "./posts";

const day = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const clock = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", hourCycle: "h23", timeZone: "UTC" });

function PostChart({ post }: { post: PreviewPost }) {
  const [failed, setFailed] = useState(false);
  const date = day.format(new Date(post.published));
  const photoUrl = post.url + "/photo/1";
  return <figure className="mf-chart">
    <figcaption><div><h2>DonAlt’s BTC chart</h2><span>Attached to the {date} post</span></div>
      <a href={photoUrl} target="_blank" rel="noreferrer">Open chart <span aria-hidden="true">↗</span></a></figcaption>
    {post.chart && !failed ?
      <a className="mf-chart-image" href={photoUrl} target="_blank" rel="noreferrer" aria-label={`Open DonAlt’s original chart from ${date} on X`}>
        <img src={post.chart} alt={`DonAlt’s annotated Bitcoin price chart attached to the ${date} post`} onError={() => setFailed(true)} />
      </a> :
      <p className="mf-missing">The original chart is unavailable here. <a href={post.url} target="_blank" rel="noreferrer">View the post on X ↗</a></p>}
  </figure>;
}

export function CommentarySpread({ posts, history }: { posts: PreviewPost[]; history: BitcoinHistory | null }) {
  const search = useSearchParams();
  const selected = posts.find(post => post.id === search.get("post")) ?? posts[posts.length - 1];
  const date = new Date(selected.published);
  const latest = selected.id === posts[posts.length - 1].id;
  const other = latest ? posts[0] : posts[posts.length - 1];
  function selectPost(event: MouseEvent<HTMLAnchorElement>) {
    if (event.button !== 0 || event.ctrlKey || event.altKey || event.metaKey || event.shiftKey) return;
    event.preventDefault();
    const url = event.currentTarget.href;
    if (url !== window.location.href) window.history.pushState(null, "", url);
  }
  return <div className="mf-edition">
    <a href="#mf-reader" className="skip-link">Skip to selected post</a>
    <header className="mf-mast"><Link href="/" prefetch={false}><BrandLogo /></Link>
      <nav aria-label="Page navigation"><a href="#mf-history">Post history <span aria-hidden="true">↓</span></a></nav></header>
    <main className="mf-main">
      <header className="mf-title">
        <h1>DonAlt on Bitcoin</h1>
        <p>Two posts, their original charts, and Bitcoin’s price when DonAlt wrote them.</p>
      </header>
      <section aria-label="Selected BTC commentary" className="mf-spread">
        <article id="mf-reader" className="mf-reader" aria-label="Selected post" tabIndex={-1} aria-live="polite" aria-atomic="true">
          <div className="mf-person"><h2>DonAlt</h2><a href="https://x.com/DonAlt" target="_blank" rel="noreferrer">@DonAlt</a></div>
          <time dateTime={selected.published}>{day.format(date)} · {clock.format(date)} UTC</time>
          <div className="mf-dateline"><span>From the original post</span><span>{latest ? "02" : "01"} / 02</span></div>
          {selected.excerpt ? <blockquote>“{selected.excerpt}”</blockquote> : <p className="mf-unavailable">X couldn’t load this excerpt. The original link is below.</p>}
          <a className="mf-original" href={selected.url} target="_blank" rel="noreferrer">Read original post on X <span aria-hidden="true">↗</span></a>
          <details key={selected.id} className="mf-attachment">
            <summary>View DonAlt’s attached chart</summary>
            <PostChart post={selected} />
          </details>
          <div className="mf-step">
            <a href={`?post=${other.id}`} onClick={selectPost}>
              <span>{latest ? "← Earlier BTC post by DonAlt" : "Later BTC post by DonAlt"}</span>
              <span className="mf-step-date">· <time dateTime={other.published}>{day.format(new Date(other.published))}</time>{latest ? "" : " →"}</span>
            </a>
          </div>
        </article>
        <div className="mf-reader-chart"><PriceChart history={history} posts={posts} selectedId={selected.id} />
          <p className="mf-chart-note">Each marker opens a post and shows the last completed hourly close before publication.</p>
        </div>
      </section>
      <section id="mf-history" className="mf-history" aria-labelledby="mf-history-title">
        <div className="mf-history-heading"><h2 id="mf-history-title">Post history</h2><span>Two selected posts · BTC</span></div>
        <ol>{posts.slice().reverse().map(post => <li key={post.id}>
          <a href={`?post=${post.id}`} onClick={selectPost} aria-current={post.id === selected.id ? "true" : undefined}>
            <time dateTime={post.published}>{day.format(new Date(post.published))}</time>
            <span>{post.excerpt ? post.excerpt.split(/\s+/).slice(0, 8).join(" ") + "…" : "View dated post"}</span>
            <span className="mf-state">{post.id === selected.id ? "Selected" : "Read post →"}</span>
          </a></li>)}</ol>
      </section>
    </main>
    <footer className="mf-footer"><BrandLogo width={124} /><a href="https://github.com/imweihuang/Mouthfolio">Open-source client ↗</a></footer>
  </div>;
}
