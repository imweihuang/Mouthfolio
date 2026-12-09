import assert from "node:assert/strict";
import test from "node:test";
import { closeIndexAtPost, hour, readBitcoinHistory } from "../app/preview/commentary/bitcoin-history.ts";

test("markers use the last completed close, including at an exact close", () => {
  const history = { firstClose: Date.UTC(2026, 3, 29, 10) - 1, closes: [77, 80] };
  const at = (offset: number) => new Date(history.firstClose + offset).toISOString();
  assert.equal(closeIndexAtPost(history, at(-1)), null);
  assert.equal(closeIndexAtPost(history, at(0)), 0);
  assert.equal(closeIndexAtPost(history, at(hour - 1)), 0);
  assert.equal(closeIndexAtPost(history, at(hour)), 1);
  assert.equal(closeIndexAtPost(history, at(hour * 2)), null);
});

test("historical preview rejects a gap or malformed close instead of drawing across it", async t => {
  const start = Date.UTC(2026, 3, 27);
  const bars = Array.from({ length: 912 }, (_, i) => [start + i * hour, 0, 0, 0, "72.50", 0, start + (i + 1) * hour - 1]);
  t.mock.method(globalThis, "fetch", async () => Response.json(bars));
  assert.equal((await readBitcoinHistory())?.closes[240], 72.5);
  bars[240][4] = "bad";
  assert.equal(await readBitcoinHistory(), null);
  bars[240][4] = "72.50";
  bars.splice(240, 1);
  assert.equal(await readBitcoinHistory(), null);
});

test("historical preview logs a warning and returns null on network error", async t => {
  const warnings: unknown[][] = [];
  t.mock.method(console, "warn", (...args: unknown[]) => { warnings.push(args); });
  t.mock.method(globalThis, "fetch", async () => { throw new DOMException("Timed out", "TimeoutError"); });
  assert.equal(await readBitcoinHistory(), null);
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][1], "TimeoutError");
});
