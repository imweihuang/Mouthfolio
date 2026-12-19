import Link from "next/link";
import { headline, intakeCopy, intakeHeading, resolveIntakeUrl, supportingCopy, xProfileUrl } from "../lib/site-metadata";
import { BrandLogo } from "./components/brand-logo";
import { Example } from "./examples/asset-comparison";
import { landingPrices } from "./examples/replay";
import { WaitlistPreview } from "./waitlist-preview";
import "./landing.css";

const prefix = process.env.MOUTHFOLIO_BASE_PATH ?? "";
const key = [
  [["Bullish", "Bearish"], "The investor expects the price to rise or fall."],
  [["Conditional bearish"], "The investor says what would change their mind."],
  [["Mixed"], "The investor sees both upside and downside."],
  [["Mention only"], "The investor names the asset without taking a side."],
] as const;

export interface LandingProps {
  intakeUrlOverride?: string;
}

export function Landing({ intakeUrlOverride }: LandingProps = {}) {
  const prices = landingPrices();
  const emailHref = resolveIntakeUrl(intakeUrlOverride ?? process.env.NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL);
  const emailLabel = emailHref?.startsWith("mailto:") ? "Email " + emailHref.slice(7).split("?")[0] : "Request access by email";
  // Local interaction study only: the sample form never saves or sends anything.
  const preview = !emailHref && process.env.MOUTHFOLIO_WAITLIST_PREVIEW === "1";
  return <div className="mf-edition mf-home" id="top">
    <a className="skip-link" href="#introduction">Skip to introduction</a>
    <header className="mf-mast">
      <Link href="/" prefetch={false}><BrandLogo width={176} /></Link>
      <nav aria-label="Main navigation">
        <a href="#how-it-works">How it works</a>
        <a href="https://x.com/Mouthfolio" className="mf-x" aria-label="Mouthfolio on X" title="@Mouthfolio on X">
          <img src={prefix + "/brand/x-logo.svg"} width="14" height="14" alt="" />
        </a>
      </nav>
    </header>
    <main id="introduction" tabIndex={-1} className="mf-main">
      <section className="mf-editorial-hero" aria-labelledby="landing-title">
        <div className="mf-hero-copy">
          <h1 id="landing-title">{headline}</h1>
          <p>{supportingCopy}</p>
          <a className="mf-home-cta" href="#early-access">Get early access</a>
        </div>
        <Example asset="ANT" prices={prices} />
      </section>
      <Example asset="BTC" prices={prices} />
      <section className="mf-benefits" id="how-it-works" aria-labelledby="benefit-heading">
        <div>
          <h2 id="benefit-heading">How it works</h2>
          <p>Each marker shows the last close before a post. Anthropic uses daily closes and Bitcoin uses hourly closes. Select a marker to read the quote. Open the full post for context.</p>
        </div>
        <dl className="mf-key">{key.map(([labels, explanation]) =>
          <div key={labels[0]}>
            <dt>{labels.map(label => <span key={label} data-kind={label}>
              <i className="mf-symbol" aria-hidden="true" />
              {label === "Conditional bearish" ? "Conditional" : label}
            </span>)}</dt>
            <dd>{explanation}</dd>
          </div>)}
        </dl>
      </section>
      <section className="mf-next" id="early-access" aria-labelledby="intake-title">
        <div className="mf-invitation">
          <h2 id="intake-title">{intakeHeading}</h2>
          <p>{intakeCopy}</p>
        </div>
        <div className="mf-join">
          {emailHref ? <a className="mf-join-button" href={emailHref}
            rel={emailHref.startsWith("https:") ? "noopener noreferrer" : undefined}>{emailLabel}</a>
            : preview && <WaitlistPreview />}
          <p className="mf-join-x">{emailHref || preview ? "Prefer X? " : ""}<a href={xProfileUrl} rel="noopener noreferrer">DM @Mouthfolio</a>{emailHref || preview ? "" : " on X"} with the investors you follow.</p>
        </div>
      </section>
    </main>
    <footer className="mf-footer">
      <a href="#top" aria-label="Mouthfolio home"><BrandLogo width={112} /></a>
      <span>Fictional posts. Not investment advice.</span>
      <a href={xProfileUrl}>Contact on X</a>
    </footer>
  </div>;
}
