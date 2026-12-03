import Link from "next/link";
import { BrandLogo } from "../../components/brand-logo";
import type { ExamplePrices } from "./asset-example";
import { AssetComparison } from "./asset-comparison";
import { EarlyAccessForm } from "./early-access-form";
import { PrintedViews } from "./printed-views";
import { DivergingLines, EarlierPages, WatchPoint } from "./benefit-prints";
import "./home.css";

const benefits = [
  { title: "Find the disagreement", copy: "Compare what two people see in the same rally and why they draw different conclusions.", Print: DivergingLines },
  { title: "Know what to watch next", copy: "Pick out the price, earnings result or shift in demand that would change a view.", Print: WatchPoint },
  { title: "Put a call in context", copy: "Read what someone said before the market moved, then weigh their latest call.", Print: EarlierPages },
];

export function CommentaryHome({ prices }: { prices: ExamplePrices }) {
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
          <p>See where people disagree on the assets you follow and how their views change as prices move.</p>
          <a className="mf-home-cta" href="#early-access">Join early access</a>
        </div>
        <PrintedViews />
      </div>
      <AssetComparison prices={prices} />
      <section className="mf-benefits" id="benefits" aria-labelledby="benefit-heading">
        <h2 id="benefit-heading">Get more out of the people you follow.</h2>
        <div className="mf-benefit-list">{benefits.map(({ title, copy, Print }) => <article key={title}>
          <svg className="mf-benefit-print" viewBox="0 0 112 72" width="112" height="72" aria-hidden="true" focusable="false"><Print /></svg>
          <h3>{title}</h3>
          <p>{copy}</p>
        </article>)}</div>
      </section>
      <section className="mf-vision" aria-labelledby="vision-title">
        <div><h2 id="vision-title">See how an investment idea evolves.</h2>
          <p>We’re building Mouthfolio so you can follow the people making the case, the people challenging it, and the evidence that changes their minds.</p></div>
        <EarlyAccessForm />
      </section>
    </main>
    <footer className="mf-footer"><BrandLogo width={112} />
      <a href="https://github.com/imweihuang/Mouthfolio">GitHub ↗</a>
    </footer>
  </div>;
}
