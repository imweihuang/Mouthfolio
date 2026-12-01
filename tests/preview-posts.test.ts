import assert from "node:assert/strict";
import test from "node:test";
import { readPreviewPosts } from "../app/preview/commentary/posts.ts";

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
