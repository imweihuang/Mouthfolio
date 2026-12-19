import test from "node:test";
import assert from "node:assert/strict";
import { bitcoinPosts, bitcoinSeries } from "../app/examples/bitcoin-replay.ts";

const rows = Array.from({ length: 28 * 24 }, (_, i) => [Date.UTC(2026, 10, 19, i + 1), 42_000 + i]);
const snapshot = { symbol: "BTCUSDT", interval: "1h", rows };

test("the Bitcoin replay covers four complete UTC weeks, including the last hour of Nov 30", () => {
  const { bars, unit } = bitcoinSeries(JSON.stringify(snapshot));
  assert.equal(unit, "USDT");
  assert.equal(bars.length, 672);
  assert.deepEqual(bars[0], { date: "2026-11-19", hour: 1, close: 42000 });
  assert.deepEqual(bars[287], { date: "2026-12-01", hour: 0, close: 42287 });
  assert.deepEqual(bars.at(-1), { date: "2026-12-17", hour: 0, close: 42671 });
  assert.equal(bars.filter(bar => bar.hour === 0).length, 28);
});

test("a replay cannot silently use a different pair, missing hours or malformed prices", () => {
  for (const invalid of [
    { symbol: "ETHUSDT" }, { interval: "1d" }, { rows: rows.slice(1) },
    ...[rows[1], [rows[0][0], null], [rows[0][0], 0], [rows[0][0], "42"], [...rows[0], 3]]
      .map(first => ({ rows: [first, ...rows.slice(1)] })),
  ]) assert.throws(() => bitcoinSeries(JSON.stringify({ ...snapshot, ...invalid })), /BTC\/USDT/);
});

test("Maya states her condition before the two closes and cites the original wording", () => {
  const { bars } = bitcoinSeries(JSON.stringify(snapshot));
  const times = bitcoinPosts.map(post => {
    const index = bars.findIndex(bar => bar.date === post.date && bar.hour === post.hour);
    assert.ok(index >= 0 && post.minute > 0 && post.minute < 60);
    return rows[index][0] + post.minute * 60_000;
  });
  assert.deepEqual(times, [...times].sort((a, b) => a - b));
  const rule = bitcoinPosts.find(p => p.stance === "Conditional bearish")!;
  const change = bitcoinPosts.find(p => p.turningPoint)!;
  assert.deepEqual(change.priorCondition, { date: rule.date, quote: rule.quote });
  assert.equal(change.stance, "Bearish");
  assert.ok(times[bitcoinPosts.indexOf(rule)] < Date.UTC(2026, 11, 11));
  assert.equal(times[bitcoinPosts.indexOf(change)], Date.UTC(2026, 11, 12, 0, 5));
});
