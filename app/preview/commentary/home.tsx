import Link from "next/link";
import { BrandLogo } from "../../components/brand-logo";
import type { ExamplePrices } from "./asset-example";
import { AssetComparison } from "./asset-comparison";
import { latestPreviewPostId } from "./posts";
import { EarlyAccessForm } from "./early-access-form";
import "./home.css";

const benefits = [
  ["Find the disagreement", "Two people can see the same rally and draw different conclusions. Compare their reasons while the original question is still in view."],
  ["Know what to watch next", "A price level, an earnings release, a shift in demand. See the conditions someone says would change their mind."],
  ["Put a call in context", "Read what the same person said before the market moved. Decide how much weight to give their latest view."],
];

export function CommentaryHome({ prices, dashboard }: { prices: ExamplePrices; dashboard: string | null }) {
  return <div className="mf-edition mf-home">
    <a href="#mf-home-main" className="skip-link">Skip to content</a>
    <header className="mf-mast">
      <Link href="/" prefetch={false}><BrandLogo /></Link>
      <a className="mf-x-profile" href="https://x.com/Mouthfolio" aria-label="Mouthfolio on X" title="@Mouthfolio on X">
        <img src={(process.env.MOUTHFOLIO_BASE_PATH ?? "") + "/brand/x-logo.svg"} alt="" width={18} height={18} />
      </a>
    </header>
    <main className="mf-main" id="mf-home-main">
      <div className="mf-editorial-hero">
        <div className="mf-hero-copy">
          <h1>Make sense of <span>market chatter</span></h1>
          <p>See what people are watching in the assets you follow, where their views diverge, and what could change their minds.</p>
          <div className="mf-hero-actions">
            <a className="mf-home-cta" href="#by-asset">Compare views <span aria-hidden="true">↓</span></a>
            <a className="mf-access-link" href="#early-access">Join early access</a>
          </div>
        </div>
        <img className="mf-hero-art" src={(process.env.MOUTHFOLIO_BASE_PATH ?? "") + "/editorial/chatter-to-clarity.webp"}
          alt="" width={1400} height={700} fetchPriority="high" />
      </div>
      <AssetComparison prices={prices} readerId={latestPreviewPostId} />
      <section className="mf-benefits" id="benefits" aria-labelledby="benefit-heading">
        <p className="mf-chapter-label">Benefits</p><h2 id="benefit-heading">Get more out of the people you follow.</h2>
        <div className="mf-benefit-list">{benefits.map(([title, copy]) => <article key={title}>
          <h3>{title}</h3><p>{copy}</p></article>)}</div>
      </section>
      <section className="mf-vision" aria-labelledby="vision-title">
        <div><h2 id="vision-title">See how an investment idea evolves.</h2>
          <p>We’re building Mouthfolio so you can follow the people making the case, the people challenging it, and the evidence that changes their minds.</p></div>
        <EarlyAccessForm />
      </section>
    </main>
    <footer className="mf-footer"><BrandLogo width={112} />
      <div>{dashboard && <a href={dashboard}>Bitcoin dashboard ↗</a>}
        <a href="https://github.com/imweihuang/Mouthfolio">Open-source client ↗</a></div>
    </footer>
  </div>;
}
