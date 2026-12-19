import test from "node:test";
import assert from "node:assert/strict";
import { intakeCopy, intakeHeading, resolveIntakeUrl, siteMetadata } from "../lib/site-metadata.ts";

test("metadata keeps indexing disabled with or without a configured public origin", () => {
  for (const basePath of ["", "/mouthfolio"]) {
    const unconfigured = siteMetadata(undefined, basePath);
    assert.equal(unconfigured.metadataBase, undefined);
    assert.equal(unconfigured.openGraph?.images, undefined);
    for (const metadata of [unconfigured, siteMetadata("https://example.com", basePath)]) {
      assert.deepEqual(metadata.robots, { index: false, follow: false });
      assert.equal(metadata.alternates, undefined, "No misleading global canonical on research pages");
    }
    const configured = siteMetadata("https://example.com", basePath);
    assert.deepEqual(configured.twitter?.images, [`https://example.com${basePath}/social-preview`]);
  }
});

test("public metadata configuration rejects paths, credentials and unsafe origins", () => {
  for (const value of ["http://example.com", "https://user:password@example.com", "https://example.com/path", "https://example.com?query=1", "https://example.com#fragment", "invalid"]) {
    assert.throws(() => siteMetadata(value));
  }
  assert.throws(() => siteMetadata("https://example.com", "/other"));
});

test("intake URL supports graceful unset fallback, HTTPS forms and safe mailto targets", () => {
  assert.equal(resolveIntakeUrl(undefined), undefined);
  assert.equal(resolveIntakeUrl(""), undefined);
  assert.equal(resolveIntakeUrl("   "), undefined);
  assert.equal(
    resolveIntakeUrl("https://forms.example.com/early-access"),
    "https://forms.example.com/early-access",
  );
  assert.equal(resolveIntakeUrl("mailto:intake@example.com"), "mailto:intake@example.com");
  assert.equal(
    resolveIntakeUrl("mailto:intake@example.com?subject=Mouthfolio%20early%20access"),
    "mailto:intake@example.com?subject=Mouthfolio%20early%20access",
  );
  assert.equal(intakeHeading, "Get early access.");
  assert.match(intakeCopy, /small group/);
  assert.doesNotMatch(intakeCopy, /\$1|checkout|pay|waitlist/i);
});

test("intake URL rejects unsafe schemes, credentials and mailto header injection", () => {
  for (const unsafe of [
    "http://forms.example.com/early-access",
    "javascript:alert(1)",
    "data:text/html,test",
    "https://user:pass@forms.example.com/early-access",
    "https://localhost/early-access",
    "mailto:intake@example.com?bcc=other@example.com",
    "mailto:invalid",
    "https://forms.example.com/early\naccess",
    "/relative-intake",
  ]) {
    assert.throws(() => resolveIntakeUrl(unsafe), `Expected rejection for ${unsafe}`);
  }
});

test("the home page has a Mouthfolio-only card and preserves reader attribution", () => {
  for (const prefix of ["", "/mouthfolio"]) {
    const home = siteMetadata("https://example.com", prefix, true);
    assert.doesNotMatch(JSON.stringify(home), /asof/i);
    assert.deepEqual(home.twitter?.images, [`https://example.com${prefix}/landing-preview`]);
    assert.match(JSON.stringify(siteMetadata("https://example.com", prefix)), /Powered by ASOF Data/);
    assert.equal(siteMetadata(undefined, prefix, true).openGraph?.images, undefined);
  }
});
