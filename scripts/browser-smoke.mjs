import { DENIED_ROUTES } from "./denied-route-probes.mjs";
import { checkLanding } from "../tests/landing-browser.mjs";
import { checkServiceOnly } from "../tests/service-mode-browser.mjs";
import { checkJourney } from "../tests/journey-browser.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { createServer } from "node:net";

const ALL_SUITES = ["landing", "core", "widths", "routes", "journey", "service"];
function parseSuites(argv) {
  const picked = [];
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--only") {
      if (i + 1 >= argv.length) throw new Error("--only requires a suite name or comma-separated list");
      picked.push(...argv[++i].split(",").map(s => s.trim()).filter(Boolean));
    } else if (arg.startsWith("--only=")) {
      picked.push(...arg.slice("--only=".length).split(",").map(s => s.trim()).filter(Boolean));
    } else if (arg === "--help" || arg === "-h") {
      console.log(`Usage: node scripts/browser-smoke.mjs [--only <${ALL_SUITES.join("|")}>[,...]]`);
      process.exit(0);
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  if (!picked.length) return new Set(ALL_SUITES);
  for (const name of picked) {
    if (!ALL_SUITES.includes(name)) throw new Error(`Unknown suite '${name}'. Valid suites: ${ALL_SUITES.join(", ")}`);
  }
  return new Set(picked);
}
const selected = parseSuites(process.argv.slice(2));

const probe = createServer();
await new Promise(resolve => probe.listen(0, "127.0.0.1", resolve));
const port = probe.address().port;
await new Promise(resolve => probe.close(resolve));
const serverOrigin = `http://127.0.0.1:${port}`;
const origin = serverOrigin + (process.env.MOUTHFOLIO_BASE_PATH ?? "");
const server = spawn(process.execPath, ["node_modules/next/dist/bin/next", "start", "--hostname", "127.0.0.1", "--port", String(port)], {
  stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, NEXT_TELEMETRY_DISABLED: "1", MOUTHFOLIO_SERVICE_ONLY: "", ASOF_DATA_ORIGIN: "" },
});
let log = "";
for (const pipe of [server.stdout, server.stderr]) pipe.on("data", chunk => { log = (log + chunk).slice(-8000); });
let browser;
try {
  let ready = false;
  for (let i = 0; i < 60; i++) {
    if (server.exitCode !== null) throw new Error(`Owned preview exited: ${log}`);
    try { if (log.includes("Ready in") && (await fetch(origin)).ok) { ready = true; break; } } catch { /* bounded startup */ }
    await new Promise(resolve => setTimeout(resolve, 500));
  }
  assert.ok(ready, `Preview startup timed out: ${log}`);
  browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 1000 } });
  const errors = [], external = [];
  page.on("pageerror", error => errors.push(error.message));
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.route("**/*", route => {
    if (new URL(route.request().url()).origin !== serverOrigin) { external.push(route.request().url()); return route.abort(); }
    return route.continue();
  });
  if (selected.has("landing")) {
    await checkLanding(page, origin);
  }
  if (selected.has("core")) {
    await page.goto(origin + "/?window=all");
    assert.match(await page.title(), /^Mouthfolio/);
    await page.locator(".overview-question > summary").getByText("Is revenue growth becoming durable demand?", { exact: true }).waitFor();
    assert.ok(await page.getByText("94 million USD", { exact: true }).first().isVisible());
    assert.ok(await page.getByText("No value", { exact: true }).first().isVisible());
    await page.keyboard.press("Tab");
    assert.equal(await page.locator(":focus").textContent(), "Skip to research");
    await page.keyboard.press("Enter");
    await page.locator(".metric-card").filter({ hasText: "94 million USD" }).getByRole("link").click();
    await page.getByRole("button", { name: "Close source" }).waitFor();
    assert.equal(new URL(page.url()).searchParams.get("receipt"), "receipt-correction");
    await page.keyboard.press("Escape");
    await page.locator(".context-controls > summary").click();
    await page.getByLabel("Evidence cutoff").selectOption("2026-10-26T12:00:00Z");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("96 million USD", { exact: true }).first().waitFor();
    assert.equal(await page.getByText("94 million USD", { exact: true }).count(), 0);
    await page.reload(); await page.getByText("96 million USD", { exact: true }).first().waitFor();
    await page.locator(".context-controls > summary").click();
    await page.getByLabel("Demo state").selectOption("revoked");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByRole("heading", { name: "Evidence revoked" }).waitFor();
    assert.equal(await page.locator("table").count(), 0);
    await page.goBack(); await page.getByText("96 million USD", { exact: true }).first().waitFor();
    await page.goto(origin + "/?asof=2026-10-25T12%3A00%3A00Z");
    await page.getByRole("heading", { name: "No record found", exact: true }).waitFor();
    await page.goto(origin + "/?state=unavailable");
    await page.getByRole("heading", { name: "Research unavailable", exact: true }).waitFor();
    await page.goto(origin + "/?asof=invalid");
    await page.getByRole("heading", { name: "Research unavailable", exact: true }).waitFor();
  }
  if (selected.has("widths")) {
    await mkdir("artifacts", { recursive: true });
    for (const width of [1440, 390, 320]) {
      await page.setViewportSize({ width, height: 1000 }); await page.goto(origin + "/companies/aster-compute");
      await page.getByText("94 million USD", { exact: true }).first().waitFor();
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `Document overflow at ${width}`);
      await page.screenshot({ path: `artifacts/demo-${width}.png`, fullPage: true });
    }
  }
  if (selected.has("routes")) {
    for (const route of DENIED_ROUTES) {
      assert.equal((await fetch(origin + route)).status, 404, `Unimplemented service must not be exposed: ${route}`);
    }
  }
  if (selected.has("journey")) {
    await checkJourney(page, origin);
  }
  if (selected.has("service")) {
    await checkServiceOnly(browser, process.env.MOUTHFOLIO_BASE_PATH ?? "");
  }
  assert.deepEqual(errors, []); assert.deepEqual(external, []);
  console.log(`Browser checks passed (${[...selected].join(", ")}): no console/page errors or external requests.`);
} finally {
  await browser?.close();
  if (server.exitCode === null) {
    const exited = new Promise(resolve => server.once("exit", resolve)); server.kill("SIGTERM");
    await Promise.race([exited, new Promise(resolve => setTimeout(resolve, 5000))]);
    if (server.exitCode === null) server.kill("SIGKILL");
  }
}
