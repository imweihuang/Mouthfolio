import assert from "node:assert/strict";
import test from "node:test";
import { readComparisonPost, readPreviewPosts, isPreviewPostId } from "../app/preview/commentary/posts.ts";

test("an unavailable card and a mismatched author each keep only the permalink and date", async t => {
  let requests = 0;
  t.mock.method(globalThis, "fetch", async (url: string) => {
    requests++;
    if (requests === 1) return new Response(null, { status: 404 });
    return Response.json({
      id_str: new URL(url).searchParams.get("id"), user: { id_str: "different-account", screen_name: "DonAlt" },
      created_at: "2026-06-01T21:41:01Z", text: "Could see us dip in this fictional test.",
      photos: [{ url: "https://pbs.twimg.com/media/example.png" }],
    });
  });
  const posts = await readPreviewPosts();
  assert.equal(requests, 2);
  for (const post of posts) {
    assert.equal(post.chart, null);
    assert.equal(post.excerpt, null);
    assert.equal(new URL(post.url).pathname, "/DonAlt/status/" + post.id);
    assert.ok(Number.isFinite(Date.parse(post.published)));
  }
});

test("the second voice must match its own account and supply its own source line", async t => {
  const id = "2061782035690385779";
  const user = { id_str: "247857712", screen_name: "PeterLBrandt" };
  t.mock.method(globalThis, "fetch", async () => Response.json({
    id_str: id, user, created_at: "2026-06-02T12:08:38.000Z",
    text: "Fictional first line.\nA move back above a fictional level would change this test.",
  }));
  const post = await readComparisonPost();
  assert.equal(post.excerpt, "A move back above a fictional level would change this test.");
  assert.equal(post.url, "https://x.com/PeterLBrandt/status/" + id);
  assert.equal(isPreviewPostId(id), false);
  user.id_str = "another-account";
  assert.equal((await readComparisonPost()).excerpt, null);
});

test("network failures log a warning and return the permalink-only fallback", async t => {
  const warnings: unknown[][] = [];
  t.mock.method(console, "warn", (...args: unknown[]) => { warnings.push(args); });
  t.mock.method(globalThis, "fetch", async () => { throw new TypeError("network down"); });
  const post = await readComparisonPost();
  assert.equal(post.excerpt, null);
  assert.equal(post.chart, null);
  assert.equal(new URL(post.url).pathname, "/PeterLBrandt/status/2061782035690385779");
  assert.equal(warnings.length, 1);
  assert.equal(warnings[0][1], "2061782035690385779");
  assert.equal(warnings[0][2], "TypeError");
});
