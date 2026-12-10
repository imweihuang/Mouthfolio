import type { Metadata } from "next";

export const headline = "Their words. Their Mouthfolio.";
export const definition = "A portfolio of views, with dates and original sources.";
export const supportingCopy = "Explore a person’s public investment views across companies and over time. Or start with a company and discover what people are saying about it.";
export const intakeHeading = "Request early access for your 5 voices.";
export const intakeCopy = "We’re inviting a small group of readers to follow five public voices with dated sources and full context. Share the five voices you track, and we’ll reach out when a spot opens.";
export const siteTitle = "Mouthfolio · A portfolio of views";
export const siteDescription = supportingCopy + " " + definition;

const SAFE_MAILTO_RE = /^mailto:[A-Za-z0-9.!#$%&'*+/=?^_`{|}~-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+(?:\?subject=[A-Za-z0-9%._~+\- ]{1,200})?$/;

export function resolveIntakeUrl(raw?: string): string | undefined {
  if (raw === undefined) return undefined;
  const trimmed = raw.trim();
  if (!trimmed) return undefined;
  if (/[\x00-\x1f\x7f]/.test(trimmed)) {
    throw new Error("NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL must not contain control characters");
  }
  if (trimmed.toLowerCase().startsWith("mailto:")) {
    const canonical = "mailto:" + trimmed.slice("mailto:".length);
    if (!SAFE_MAILTO_RE.test(canonical)) {
      throw new Error("NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL mailto target must be a plain address with an optional subject");
    }
    return canonical;
  }
  let parsed: URL;
  try {
    parsed = new URL(trimmed);
  } catch {
    throw new Error("NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL must be an HTTPS form URL or mailto address");
  }
  if (parsed.protocol !== "https:" || parsed.username || parsed.password || !parsed.hostname.includes(".")) {
    throw new Error("NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL must be an HTTPS URL without credentials");
  }
  return parsed.href;
}

export function siteMetadata(origin?: string, basePath = ""): Metadata {
  if (!["", "/mouthfolio"].includes(basePath)) throw new Error("Unsupported Mouthfolio base path");
  let publicOrigin: URL | undefined;
  if (origin) {
    publicOrigin = new URL(origin);
    if (publicOrigin.protocol !== "https:" || publicOrigin.username || publicOrigin.password || publicOrigin.pathname !== "/" || publicOrigin.search || publicOrigin.hash) {
      throw new Error("MOUTHFOLIO_PUBLIC_ORIGIN must be an HTTPS origin without credentials, path, query or fragment");
    }
  }
  const image = publicOrigin ? new URL(`${basePath}/social-preview`, publicOrigin).href : undefined;
  return {
    title: siteTitle,
    description: siteDescription,
    robots: { index: false, follow: false },
    ...(publicOrigin ? { metadataBase: publicOrigin } : {}),
    openGraph: { type: "website", siteName: "Mouthfolio", title: siteTitle, description: siteDescription,
      ...(image ? { images: [{ url: image, width: 1200, height: 630, alt: `Mouthfolio. ${siteDescription} Powered by ASOF Data.` }] } : {}) },
    twitter: { card: image ? "summary_large_image" : "summary", title: siteTitle, description: siteDescription,
      ...(image ? { images: [image] } : {}) },
  };
}
