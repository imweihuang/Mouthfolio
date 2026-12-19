import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import { createServer } from "node:net";

async function checkConfiguredIntake(intakeValue, expectedHref, expectNoopener) {
  const probe = createServer();
  await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
  const port = probe.address().port;
  await new Promise(resolve => probe.close(resolve));
  const basePath = process.env.MOUTHFOLIO_BASE_PATH ?? "";
  const url = `http://127.0.0.1:${port}${basePath}`;
  const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", NEXT_PUBLIC_MOUTHFOLIO_INTAKE_URL: intakeValue },
  });
  let log = "";
  for (const pipe of [server.stdout, server.stderr]) pipe.on("data", chunk => { log = (log + chunk).slice(-4000); });
  try {
    let html = "";
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) throw new Error(`Intake preview exited: ${log}`);
      try {
        if (log.includes("Ready in")) {
          const response = await fetch(url);
          if (response.ok) { html = await response.text(); break; }
        }
      } catch { /* bounded startup */ }
      await new Promise(resolve => setTimeout(resolve, 300));
    }
    assert.ok(html, `Intake preview timed out: ${log}`);
    assert.ok(html.includes(`href="${expectedHref}"`), `Configured intake CTA href missing (${expectedHref})`);
    assert.ok(!html.includes("Preview only.") && !html.includes("github.com/"));
    assert.ok(html.includes('href="#early-access"') && html.includes("Get early access"));
    assert.ok(html.includes("Prefer X?"), "Email and X options shown together");
    if (expectNoopener) {
      assert.ok(html.includes('rel="noopener noreferrer"'), "External HTTPS intake CTA must set rel=noopener noreferrer");
    }
  } finally {
    if (server.exitCode === null) {
      const exited = new Promise(resolve => server.once("exit", resolve));
      server.kill("SIGTERM");
      await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 5000))]);
      if (server.exitCode === null) server.kill("SIGKILL");
    }
  }
}

export async function checkLanding(page, origin) {
  const heading = page.getByRole("heading", { level: 1, name: "Their words, on the chart." });
  await page.goto(origin);
  await heading.waitFor();
  await page.waitForLoadState("load");
  assert.equal(await page.locator('meta[name="robots"]').getAttribute("content"), "noindex, nofollow");
  const socialImage = page.locator('meta[property="og:image"]');
  if (process.env.MOUTHFOLIO_PUBLIC_ORIGIN) {
    const prefix = new URL(origin).pathname.replace(/\/$/, "");
    assert.equal(await socialImage.getAttribute("content"), new URL(`${prefix}/landing-preview`, process.env.MOUTHFOLIO_PUBLIC_ORIGIN).href);
  } else assert.equal(await socialImage.count(), 0, "Unconfigured metadata must not guess an absolute image origin");
  assert.equal(await page.locator(".metric-card, .source-context-pane, dialog[open]").count(), 0, "Landing does not manufacture company evidence or open a reader pane");
  const path = new URL(origin).pathname.replace(/\/$/, "");
  const logo = page.locator(".mf-mast .mouthfolio-logo");
  assert.equal(await logo.getAttribute("src"), path + "/brand/variants/on-light/lockup.svg");
  assert.ok(await logo.evaluate(img => img.complete && img.naturalWidth > 0));
  assert.match(await page.locator("#by-asset .mf-example-note").innerText(), /Simulated prices · Fictional investors and posts/);
  for (const section of ["by-asset", "by-voice"]) {
    assert.equal(await page.locator("#" + section).getByRole("figure", { name: /simulated prices with fictional views/ }).count(), 1);
  }
  assert.equal(await page.locator('a[href*="asof.io"]').count(), 0);
  assert.doesNotMatch(await page.locator("body").innerText(), /\basof\b/i);
  for (const description of await page.locator('meta[property="og:image:alt"], meta[name="description"]').all()) {
    assert.doesNotMatch(await description.getAttribute("content"), /\basof\b/i);
  }
  const examples = page.getByRole("main");
  assert.equal(await examples.getByRole("region", { name: /By asset.*Anthropic/ }).count(), 1);
  assert.equal(await examples.getByRole("region", { name: /By voice.*Maya/ }).count(), 1);
  assert.equal(await examples.getByRole("heading", { level: 2, name: /^By (asset|voice)/ }).count(), 2);
  assert.equal(await page.locator('a[href*="/companies/"], a[href*="/voices/"], a[href*="github.com"]').count(), 0);
  const profile = page.getByRole("link", { name: "Mouthfolio on X" });
  assert.equal(await profile.getAttribute("href"), "https://x.com/Mouthfolio");
  assert.ok(await profile.locator("img").evaluate(img => img.naturalWidth && getComputedStyle(img).filter === "invert(1)"));
  const hit = await profile.boundingBox();
  assert.ok(hit && hit.width >= 44 && hit.height >= 44, "X link is a full touch target");
  const lineArt = page.locator("#by-asset .mf-price-plot svg");
  assert.equal(await page.locator("video").count(), 0);
  assert.deepEqual(await lineArt.evaluate(el => {
    const style = getComputedStyle(el);
    return [style.animationName, style.animationIterationCount];
  }), ["mf-trace", "1"], "The actual example draws once in the hero");
  assert.equal(await examples.locator(".mf-provenance").count(), 0, "No market feed in the fictional landing");
  assert.equal(await page.getByRole("link", { name: "Contact on X" }).getAttribute("href"), "https://x.com/Mouthfolio");
  for (const label of await page.locator("header, footer").allInnerTexts()) assert.doesNotMatch(label, /↗/);
  await page.keyboard.press("Tab");
  assert.equal(await page.locator(":focus").textContent(), "Skip to introduction");
  await page.keyboard.press("Enter");
  assert.equal(await page.locator(":focus").getAttribute("id"), "introduction");
  await page.goto(origin + "/companies/anthropic");
  await page.getByRole("heading", { name: "Anthropic", exact: true }).waitFor();
  await page.getByRole("link", { name: "Home", exact: true }).click();
  await heading.waitFor();
  await page.goto(origin + "/companies/aster-compute");
  await page.getByRole("heading", { name: "Aster Compute", exact: true }).waitFor();
  await page.getByText("94 million USD", { exact: true }).first().waitFor();
  await page.goBack();
  await heading.waitFor();
  assert.equal(await page.getByRole("link", { name: "Compare views" }).count(), 0);
  await page.goto(origin + "/#by-asset");
  assert.equal(new URL(page.url()).hash, "#by-asset");
  const asset = page.locator("#by-asset");
  async function assertSolidPriceLine(panel, closes) {
    const plot = panel.locator(".mf-price-plot");
    const line = plot.locator("polyline");
    assert.equal(await line.count(), 1, "One continuous line connects the available closes");
    assert.equal(await plot.locator("line").count(), 0, "No separate weekend or holiday connectors");
    assert.deepEqual(await line.evaluate(el => {
      const style = getComputedStyle(el);
      return [style.fill, style.strokeWidth, style.strokeDasharray, el.points.length];
    }), ["none", "1.1px", "none", closes], "Solid line with one point for each recorded close");
    assert.doesNotMatch(await panel.textContent(), /Market closed|Dotted segments/i);
  }
  await assertSolidPriceLine(asset, 19);
  await assertSolidPriceLine(page.locator("#by-voice"), 384);
  const slider = asset.getByRole("slider");
  assert.equal(await slider.getAttribute("aria-valuemax"), "19");
  await slider.press("Home");
  assert.match(await slider.getAttribute("aria-valuetext"), /19 Nov 2026, 21:00 UTC.* USD/);
  const priceReadout = asset.locator(".mf-crosshair-date");
  assert.deepEqual(await priceReadout.evaluate(el => {
    const style = getComputedStyle(el);
    return [style.color, style.backgroundColor];
  }), ["rgb(255, 255, 255)", "rgb(22, 24, 29)"], "Use white for the active date on the ink price label");
  await slider.press("ArrowRight");
  assert.equal(await slider.getAttribute("aria-valuenow"), "2");
  assert.match(await slider.getAttribute("aria-valuetext"), /20 Nov 2026, 21:00 UTC/);
  await slider.press("ArrowRight");
  assert.match(await slider.getAttribute("aria-valuetext"), /23 Nov 2026, 21:00 UTC/, "Weekend has no invented closes");
  await slider.press("Escape");
  assert.equal(await asset.locator(".mf-map").count(), 0);
  assert.equal(await asset.locator(".mf-comparison:visible").count(), 2);
  assert.equal(await asset.locator(".mf-price-plot .mf-view-mark [data-voice]").count(), 2);
  const ellis = asset.getByRole("button", { name: /Ellis · Bullish/ });
  const maya = asset.getByRole("button", { name: /Maya · Bearish/ });
  const markers = asset.locator(".mf-view-mark");
  const compare = asset.locator(".mf-comparison");
  assert.equal(await asset.locator(".mf-view-mark[aria-pressed=true]").count(), 0, "Neither voice gets picked for the visitor");
  assert.deepEqual(await compare.locator("time").evaluateAll(nodes => nodes.map(n => n.dateTime)),
    ["2026-11-24T21:17:00Z", "2026-11-25T21:08:00Z"]);
  assert.deepEqual(await asset.locator(".mf-source-row > span > b").allInnerTexts(), ["$80.00", "$81.00"]);
  const keys = await markers.evaluateAll(nodes => nodes.map(n => n.dataset.post));
  assert.equal(new Set(keys).size, 2);
  assert.deepEqual(await compare.evaluateAll(nodes => nodes.map(n => n.dataset.post)), keys);
  assert.deepEqual(await markers.evaluateAll(nodes => nodes.map(n => n.dataset.barIndex)), ["3", "4"]);
  await ellis.focus();
  await ellis.press("ArrowRight");
  assert.equal(await maya.getAttribute("aria-pressed"), "true");
  assert.ok(await maya.evaluate(el => el === document.activeElement));
  await maya.press("ArrowLeft");
  assert.equal(await ellis.getAttribute("aria-pressed"), "true");
  await ellis.hover();
  assert.equal(await asset.locator(".mf-tooltip").count(), 1);
  assert.match(await asset.locator(".mf-tooltip").innerText(), /\$81\.00/);
  assert.ok(await asset.locator("figcaption > span").first().isVisible(), "Retain the asset name during inspection");
  await page.keyboard.press("Escape");
  await asset.locator(".mf-tooltip").waitFor({ state: "hidden" });
  await ellis.click();
  const quote = asset.locator(".mf-comparison[aria-pressed=true]");
  assert.match(await quote.innerText(), /Ellis/);
  await quote.press("ArrowRight");
  assert.match(await quote.innerText(), /Maya/);
  await ellis.press("Enter");
  const fullPost = asset.getByRole("button", { name: /Full post by Ellis on Nov 25/ });
  await fullPost.press("Enter");
  const original = asset.getByRole("dialog", { name: /Full post/ });
  assert.equal(await original.locator("mark").innerText(), "Claude demand outstrips supply. I’d bet on a rebound.");
  assert.match(await original.innerText(), /1,900 customers/);
  assert.match(await original.innerText(), /\$81\.00/);
  assert.deepEqual(await original.locator("time").evaluateAll(times => times.map(t => t.dateTime)), [
    "2026-11-25T21:08:00Z", "2026-11-25T21:00:00Z",
  ]);
  await page.keyboard.press("Escape");
  assert.ok(await fullPost.evaluate(el => el === document.activeElement), "Escape returns to the source control");
  assert.equal(await page.locator(".mf-voice-link").count(), 0);
  await page.goto(origin + "/#by-voice");
  assert.equal(new URL(page.url()).hash, "#by-voice");
  const voice = page.locator("#by-voice");
  assert.equal(await voice.locator(".mf-price-plot .mf-view-mark [data-voice]").count(), 3);
  assert.ok(await examples.locator(".mf-view-mark [data-voice]").evaluateAll(nodes =>
    nodes.every(n => getComputedStyle(n).borderRadius === "50%")), "Voice dots are distinct from square mentions");
  const days = selector => voice.locator(selector).evaluateAll(nodes => nodes.map(n => Number(n.dataset.day)));
  assert.deepEqual(await days(".mf-price-plot .mf-view-mark"), [6, 12, 15]);
  assert.deepEqual(await days(".mf-lane .mf-view-mark"), [3, 9, 14]);
  assert.deepEqual(await days('.mf-lane [data-kind="Mention only"]'), [3, 14]);
  assert.equal(await voice.locator(".mf-view-mark").count(), 6);
  assert.equal(await voice.locator(".mf-lane .mf-view-mark time").first().innerText(), "Dec 3");
  assert.equal(await voice.getByRole("button", { name: /Maya · Mention only · Dec 3,/ }).count(), 1);
  assert.match(await voice.locator(".mf-sequence").innerText(), /Post 4 of 6/);
  const selected = voice.locator(".mf-change [data-selected] .mf-quote");
  const map = voice.locator(".mf-map");
  assert.equal(await asset.locator(".mf-pick").textContent(), "Opposing views · 2 of 6 posts");
  assert.deepEqual(await map.locator(".mf-recent time").allInnerTexts(), ["Dec 15", "Dec 15"]);
  assert.match(await map.locator(".mf-size").innerText(), /Bigger tiles mean more posts\. Color shows her latest view\. Pick one to read\./);
  assert.equal(await map.getByRole("heading", { level: 3, name: "Maya’s Mouthfolio" }).count(), 1);
  assert.match(await page.locator("footer").innerText(), /Fictional posts\. Not investment advice\./);
  const tileFor = symbol => map.getByRole("button", { name: new RegExp("^" + symbol + " ") });
  assert.equal(await tileFor("BTC").getAttribute("aria-pressed"), "true");
  const sizes = await map.locator(".mf-tile-button").evaluateAll(tiles => tiles.map(tile => {
    const box = tile.getBoundingClientRect();
    return box.width * box.height / Number.parseInt(tile.querySelector(".mf-count").textContent, 10);
  }));
  assert.equal(sizes.length, 4);
  assert.ok(Math.max(...sizes) / Math.min(...sizes) < 1.001, "Tile area must stay proportional to post count");
  const mapTop = () => map.evaluate(el => el.getBoundingClientRect().top + window.scrollY);
  const top = await mapTop();
  assert.equal(await voice.getByRole("slider").getAttribute("aria-valuemax"), "384");
  assert.match(await selected.innerText(), /I’ve changed my mind.*Two daily closes below 50,000/);
  await voice.getByRole("button", { name: "Full post by Maya on Dec 12" }).press("Enter");
  const turn = voice.getByRole("dialog");
  assert.deepEqual(await turn.locator(".mf-check b").allInnerTexts(), ["49,850.00 USDT", "49,700.00 USDT"]);
  assert.deepEqual(await turn.locator("time").evaluateAll(times => times.map(t => t.dateTime)),
    ["2026-12-12T00:05:00Z", "2026-12-12T00:00:00Z"]);
  await page.keyboard.press("Escape");
  const row = voice.locator('.mf-lane .mf-view-mark[data-day="9"]');
  await row.click();
  assert.match(await selected.innerText(), /Two daily closes below 50,000 would turn me bearish/);
  await row.focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await voice.locator('.mf-view-mark[data-day="6"]').hover();
  assert.match(await voice.locator(".mf-tooltip").innerText(), /Dec 9/, "Keyboard focus takes priority over a stationary pointer");
  await page.keyboard.press("Escape");
  await voice.locator(".mf-tooltip").waitFor({ state: "hidden" });
  await row.press("Enter");
  assert.equal(await row.getAttribute("aria-pressed"), "true");
  await examples.evaluate(async element => {
    await Promise.all(element.getAnimations({ subtree: true }).map(animation => animation.finished));
  });
  const [ink, outline, dateColor, selectedWash, wash] = await row.evaluate(button => [
    getComputedStyle(document.body).color, getComputedStyle(button).outlineColor,
    getComputedStyle(button.querySelector("time")).color, getComputedStyle(button).backgroundColor,
    getComputedStyle(document.querySelector("#by-asset [data-selected]")).backgroundColor,
  ]);
  assert.equal(outline, ink);
  assert.equal(dateColor, ink);
  assert.equal(selectedWash, wash);
  assert.notEqual(selectedWash, "rgba(0, 0, 0, 0)");
  await row.press("ArrowLeft");
  assert.match(await selected.innerText(), /I’m bullish on Bitcoin/);
  assert.equal(await page.locator(":focus").getAttribute("data-day"), "6");
  const forward = voice.getByRole("button", { name: "Next post" });
  for (const day of [9, 12, 14, 15, 3, 6]) {
    await forward.click();
    const current = voice.locator(".mf-view-mark[aria-pressed=true]");
    assert.equal(await current.getAttribute("data-day"), String(day));
    assert.equal(await voice.locator(".mf-change [data-selected] .mf-byline time").innerText(), "Dec " + day);
    assert.equal(await mapTop(), top, "The month view should stay in place");
  }
  await voice.getByRole("button", { name: "Previous post" }).click();
  assert.match(await selected.innerText(), /Bitcoin and Ether/);
  assert.match(await quote.innerText(), /Ellis/);
  assert.match(await tileFor("BTC").innerText(), /Dec 15/);
  assert.equal(await mapTop(), top, "Following a different view must not shift the monthly map");
  assert.match(await map.innerText(), /Views, not holdings/);
  assert.match(await map.innerText(), /Nov 19 – Dec 16, 2026/);
  for (const [symbol, count] of [["ANT", 5], ["BTC", 6]]) {
    const tile = tileFor(symbol);
    await tile.press("Enter");
    assert.equal(await tile.getAttribute("aria-pressed"), "true");
    assert.equal(await map.locator("button[aria-pressed=true]").count(), 1);
    assert.equal(await voice.locator(".mf-view-mark").count(), count);
    assert.equal(await voice.getByRole("slider").getAttribute("aria-valuemax"), symbol === "ANT" ? "19" : "384");
    await assertSolidPriceLine(voice, symbol === "ANT" ? 19 : 384);
    assert.match(await voice.locator("figcaption").innerText(), new RegExp(symbol));
    assert.equal(await voice.locator(".mf-view-mark[aria-pressed=true]").getAttribute("data-day"), symbol === "ANT" ? "15" : "12");
    if (symbol === "ANT") {
      assert.deepEqual(await days(".mf-price-plot .mf-view-mark"), [24, 15]);
      assert.deepEqual(await days(".mf-lane .mf-view-mark"), [23, 2, 9]);
      for (const day of [9, 2, 24, 23, 15]) {
        await voice.locator(".mf-view-mark[aria-pressed=true]").press("ArrowLeft");
        assert.equal(await voice.locator(".mf-view-mark:focus").getAttribute("data-day"), String(day));
        assert.equal(await voice.locator(".mf-change [data-selected] .mf-byline time").innerText(), (day >= 23 ? "Nov " : "Dec ") + day);
      }
      assert.match(await quote.innerText(), /Ellis/, "Switching topics must preserve the independent hero selection");
    }
    const archive = voice.getByRole("button", { name: "All " + symbol + " posts by Maya" });
    await archive.press("Enter");
    const dialog = voice.getByRole("dialog", { name: "Posts mentioning " + symbol });
    assert.equal(await dialog.locator(".mf-list-facts b").count(), count);
    assert.equal(await dialog.locator(".mf-list-facts .mf-outlook").count(), count);
    const marks = await dialog.locator(".mf-list-facts .mf-outlook").evaluateAll(nodes =>
      nodes.map(node => [node.dataset.kind, getComputedStyle(node.querySelector("i")).clipPath]));
    for (const [kind, clip] of marks) {
      assert.equal(clip.startsWith("polygon"), ["Bearish", "Bullish"].includes(kind), "No tile stance may leak onto a post");
    }
    await page.keyboard.press("Escape");
    assert.ok(await archive.evaluate(el => el === document.activeElement));
  }
  for (const symbol of ["ETH", "QQQ"]) {
    const tile = tileFor(symbol);
    await tile.press("Enter");
    assert.ok(await tile.evaluate(el => el === document.activeElement));
    assert.equal(await tile.getAttribute("aria-pressed"), "true");
    const mentions = voice.locator("#voice-detail");
    assert.equal(await mentions.locator("blockquote").count(), 2);
    assert.equal(await voice.locator(".mf-list-facts b, .mf-view-mark, .mf-sequence, .mf-reading, figure").count(), 0);
    assert.equal(await mentions.locator('.mf-outlook[data-kind="Mention only"]').count(), 2);
    assert.ok((await mentions.locator("blockquote").allInnerTexts()).every(post => post.includes(symbol)));
  }
  await tileFor("BTC").press("Enter");
  assert.equal(await map.locator('.mf-tile-button [data-kind="Mention only"] .mf-symbol').count(), 2);
  const colors = await page.evaluate(() => {
    const at = selector => getComputedStyle(document.querySelector(selector)).color;
    return {
      tiles: Array.from(document.querySelectorAll(".mf-tile-button[aria-pressed=false]"), n => getComputedStyle(n).backgroundColor),
      selection: getComputedStyle(document.querySelector(".mf-tile-button[aria-pressed=true]")).backgroundColor,
      ink: at(".mf-home"),
      ring: at('.mf-lane [data-kind^="Conditional"] .mf-symbol'),
      bearish: at('.mf-price-plot [data-kind="Bearish"]'),
      label: at('.mf-tile-status[data-kind="Bearish"]'),
    };
  });
  assert.equal(new Set(colors.tiles).size, 2, "Only the latest direct view gets a directional tint");
  assert.equal(colors.tiles.length, 3);
  assert.notEqual(colors.selection, colors.tiles[0], "Opposing views have distinct backgrounds");
  assert.notEqual(colors.selection, colors.tiles[1]);
  assert.deepEqual(await map.locator(".mf-tile-button").evaluateAll(tiles => tiles.map(t => t.dataset.view)),
    ["Bearish", "Bullish", "Mention only", "Mention only"]);
  assert.notEqual(colors.tiles[0], colors.tiles[1]);
  assert.equal(colors.tiles[1], colors.tiles[2]);
  const edge = await map.locator('.mf-tile-button[aria-pressed=true]').evaluate(el => getComputedStyle(el).outlineColor);
  assert.equal(edge, colors.ink);
  assert.equal(colors.ring, colors.ink);
  assert.equal(colors.bearish, colors.label);
  assert.notEqual(colors.ring, colors.bearish);
  await page.getByRole("link", { name: "How it works", exact: true }).click();
  assert.equal(new URL(page.url()).hash, "#how-it-works");
  assert.ok(await page.getByRole("heading", { name: "How it works" }).isVisible());
  assert.equal(await page.locator("form").count(), 0, "No form without explicit local preview switch");
  const access = page.locator("#early-access");
  assert.equal(await access.getByRole("heading", { level: 2 }).innerText(), "Get early access.");
  assert.equal(await access.getByRole("link", { name: "DM @Mouthfolio" }).getAttribute("href"), "https://x.com/Mouthfolio");
  assert.equal(await access.locator('a[href^="mailto:"]').count(), 0, "No email link without a configured destination");
  await page.goto(origin + "/?utm_source=example");
  await heading.waitFor();
  for (const link of await page.locator("a").all()) {
    const href = await link.getAttribute("href");
    if (href.startsWith("https:")) {
      if (href !== "https://x.com/Mouthfolio") {
        assert.ok([
          "https://www.sec.gov/Archives/edgar/data/2130357/000162828026074944/anthropicpbc-424b4.htm",
          "https://www.investing.com/news/stock-market-news/anthropics-quarterly-loss-shrinks-revenue-jumps-ahead-of-blockbuster-ipo-4992139",
        ].includes(href));
        assert.equal(await link.getAttribute("rel"), "noopener noreferrer");
        assert.equal(await link.evaluate(el => !!el.closest("dialog")), true);
      }
    }
    else if (!href.startsWith("#")) assert.ok(new URL(href, origin).pathname.startsWith(new URL(origin).pathname));
  }
  await page.emulateMedia({ reducedMotion: "reduce" });
  await mkdir("artifacts", { recursive: true });
  for (const width of [1440, 390, 320]) {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto(origin);
    await heading.waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Landing overflow at ${width}`);
    assert.equal(await lineArt.evaluate(el => getComputedStyle(el).animationName), "none");
    assert.ok(await profile.evaluate(a => {
      const icon = a.querySelector("img").getBoundingClientRect();
      const link = a.getBoundingClientRect();
      const fontSize = parseFloat(getComputedStyle(a.previousElementSibling).fontSize);
      return Math.abs(icon.width - fontSize) < 1 && link.width >= 44 && link.height >= 44;
    }), "X follows the label size while keeping its touch target");
    const pair = await asset.locator(".mf-view-mark").evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
    assert.ok(pair[0].x < pair[1].x && pair[0].bottom <= pair[1].top, "Adjacent opposing views have distinct targets");
    const axis = await asset.locator(".mf-price-plot").boundingBox();
    for (const [index, point] of pair.entries()) {
      const actual = point.x + point.width / 2;
      assert.ok(Math.abs(actual - axis.x - axis.width * (5 + index) / 27) < 1);
    }
    assert.ok(await examples.locator(".mf-price-range span").evaluateAll(nodes => nodes.every(node =>
      node.getBoundingClientRect().height <= node.parentElement.clientHeight + 1)), "Each time label stays on the axis");
    assert.ok(await asset.locator(".mf-view-mark").evaluateAll(nodes => nodes.every(node =>
      node.getBoundingClientRect().bottom <= (innerWidth === 320 ? 640 : 844))), "Both viewpoints appear on arrival");
    assert.ok(await map.locator(".mf-tile-button").evaluateAll(tiles => tiles.length === 4 && tiles.every(t => t.scrollWidth <= t.clientWidth)));
    const marks = await examples.locator(".mf-view-mark").evaluateAll(nodes => nodes.map(n => n.getBoundingClientRect().toJSON()));
    assert.equal(marks.length, 8);
    const shapes = await map.locator(".mf-tile-button").evaluateAll(controls => controls.map(el => {
      const rect = el.getBoundingClientRect();
      return { count: Number(el.innerText.match(/\d+/)[0]), area: rect.width * rect.height, top: rect.top };
    }));
    const area = shapes.reduce((total, t) => total + t.area, 0);
    assert.deepEqual(shapes.map(t => t.count), [6, 5, 2, 2]);
    assert.ok(shapes[2].top < shapes[3].top, "Smaller topics stack beside the main topics");
    assert.ok(shapes.every(t => Math.abs(t.area / area - t.count / 15) < .001), "Tile area tracks post count");
    assert.ok(await map.evaluate(el => el.getBoundingClientRect().top <
      document.querySelector("#by-voice .mf-price-plot").getBoundingClientRect().top));
    for (const [id, startHour, endHour] of [["by-asset", 0, 648], ["by-voice", 1, 384]]) {
      const layout = await page.locator("#" + id).evaluate((root, [start, end]) => {
        const plot = root.querySelector(".mf-price-plot").getBoundingClientRect();
        const labels = Array.from(root.querySelectorAll(".mf-price-range span")).filter(el => el.clientWidth);
        const dots = Array.from(root.querySelectorAll(".mf-price-plot .mf-view-mark"));
        return {
          solid: dots.every(dot => getComputedStyle(dot, "::before").backgroundColor === getComputedStyle(dot).color),
          ticks: labels.map(el => {
            const bounds = el.getBoundingClientRect();
            const date = el.dataset.date;
            const hour = (Date.parse(date) - Date.parse(root.id === "by-asset" ? "2026-11-19" : "2026-12-01")) / 3_600_000;
            const offset = root.id === "by-asset" && hour === 0 ? 0 : bounds.width / 2;
            const error = Math.abs(bounds.left + offset - plot.left - plot.width * (hour - start) / (end - start));
            return { error, text: el.innerText };
          }),
        };
      }, [startHour, endHour]);
      assert.equal(layout.solid, true, "Hollow rings are reserved for conditions");
      assert.ok(layout.ticks.every(t => t.error <= 1));
      const expected = id === "by-asset" ? ["Nov 19", "Nov 25", "Nov 30", "Dec 4", "Dec 8", "Dec 11", "Dec 16"] : [3, 5, 7, 9, 11, 13, 15].map(d => "Dec " + d);
      assert.deepEqual(layout.ticks.map(t => t.text), expected.filter((_, i) => width > 1180 || !(i % 2)));
    }
    for (const [index, a] of marks.entries()) {
      assert.ok(a.width >= 44 && a.height >= 44, "Marker needs a full touch target");
      assert.ok(marks.slice(index + 1).every(b => a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom));
    }
    await page.screenshot({ path: `artifacts/landing-${width}.png`, fullPage: true });
  }
  await page.setViewportSize({ width: 320, height: 640 });
  assert.equal(await page.getByRole("link", { name: "Compare views" }).count(), 0);
  await page.goto(origin + "/#by-asset");
  assert.equal(new URL(page.url()).hash, "#by-asset");
  assert.ok(await asset.locator(".mf-source").last().evaluate(el => el.getBoundingClientRect().bottom <= innerHeight),
    "A small phone should show both source links after jumping to the demo");
  await page.emulateMedia({ reducedMotion: "no-preference" });
  assert.equal(await page.locator(".mf-voice-link").count(), 0);
  await page.goto(origin + "/#by-voice");
  const btcMarker = voice.locator('.mf-view-mark[data-day="12"]');
  await btcMarker.click();
  const [markBox, quoteBox] = await Promise.all([btcMarker.boundingBox(), selected.boundingBox()]);
  assert.ok(markBox.y >= 0 && quoteBox.y + quoteBox.height <= 640, "The selected mark and quote fit together");
  const response = await fetch(origin + "/landing-preview");
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type"), /image\/png/);
  assert.equal(response.headers.get("x-robots-tag"), "noindex, nofollow");
  const png = Buffer.from(await response.arrayBuffer());
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  await writeFile("artifacts/landing-preview.png", png);
  const readerResponse = await fetch(origin + "/social-preview");
  assert.equal(readerResponse.status, 200);
  assert.equal(readerResponse.headers.get("x-robots-tag"), "noindex, nofollow");
  const readerCard = Buffer.from(await readerResponse.arrayBuffer());
  assert.equal(readerCard.readUInt32BE(16), 1200);
  assert.equal(readerCard.readUInt32BE(20), 630);
  assert.ok(!readerCard.equals(png), "The reader retains a separate share image");
  await writeFile("artifacts/social-preview.png", readerCard);
  await checkConfiguredIntake("https://forms.example.com/early-access", "https://forms.example.com/early-access", true);
  await checkConfiguredIntake("mailto:intake@example.com", "mailto:intake@example.com", false);
  await checkConfiguredIntake("mailto:intake@example.com?subject=Early%20access", "mailto:intake@example.com?subject=Early%20access", false);
  await page.setViewportSize({ width: 1440, height: 1000 });
  console.log("Landing passed: keyboard entry, chart selection, direct reader entry, X link, intake CTA (unset + HTTPS + mailto), prefix-safe navigation, fictional demo, three widths, noindex and social PNG.");
}
