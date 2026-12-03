import test from "node:test";
import assert from "node:assert/strict";
import { handleRequest } from "../src/index.mjs";

function createMemoryKv({ failWrites = false } = {}) {
  const store = new Map();
  return {
    store,
    async get(key) {
      return store.has(key) ? store.get(key) : null;
    },
    async put(key, value) {
      if (failWrites) {
        throw new Error("KV write limit exceeded");
      }
      store.set(key, String(value));
    },
  };
}

function makeEnv(kv) {
  return {
    PROFILE_STATS: kv,
    PROFILE_URL: "https://github.com/cassieliang6709",
  };
}

test("GET /views.svg increments views while readonly and HEAD do not", async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);

  const res1 = await handleRequest(new Request("https://pulse.cassieliang.com/views.svg"), env, 1000);
  assert.equal(res1.status, 200);
  assert.match(res1.headers.get("content-type"), /image\/svg\+xml/);
  assert.match(res1.headers.get("cache-control"), /no-store/);
  assert.match(await res1.text(), />1<\/text>/);

  const resRo = await handleRequest(
    new Request("https://pulse.cassieliang.com/views.svg?readonly=1&theme=dark"),
    env,
    2000,
  );
  const darkSvg = await resRo.text();
  assert.match(darkSvg, /#161b22/);
  assert.match(darkSvg, />1<\/text>/);

  const resHead = await handleRequest(
    new Request("https://pulse.cassieliang.com/views.svg", { method: "HEAD" }),
    env,
    3000,
  );
  assert.equal(resHead.status, 200);

  const res2 = await handleRequest(new Request("https://pulse.cassieliang.com/views.svg"), env, 4000);
  assert.match(await res2.text(), />2<\/text>/);
});

test("GET /like deduplicates by IP per UTC day and ignores bots", async () => {
  const kv = createMemoryKv();
  const env = makeEnv(kv);
  const day1 = Date.parse("2026-12-03T10:00:00Z");
  const day2 = Date.parse("2026-12-04T10:00:00Z");

  const botRes = await handleRequest(
    new Request("https://pulse.cassieliang.com/like", {
      headers: { "user-agent": "Slackbot-LinkExpanding 1.0", "cf-connecting-ip": "1.2.3.4" },
    }),
    env,
    day1,
  );
  assert.match(await botRes.text(), /#0/);

  const first = await handleRequest(
    new Request("https://pulse.cassieliang.com/like", {
      headers: { "user-agent": "Mozilla/5.0", "cf-connecting-ip": "1.2.3.4" },
    }),
    env,
    day1,
  );
  const firstHtml = await first.text();
  assert.match(firstHtml, /Thanks for the like · #1/);
  assert.match(firstHtml, /https:\/\/github\.com\/cassieliang6709/);

  const dup = await handleRequest(
    new Request("https://pulse.cassieliang.com/like", {
      headers: { "user-agent": "Mozilla/5.0", "cf-connecting-ip": "1.2.3.4" },
    }),
    env,
    day1 + 5000,
  );
  assert.match(await dup.text(), /Already liked today · #1/);

  const otherIp = await handleRequest(
    new Request("https://pulse.cassieliang.com/like", {
      headers: { "user-agent": "Mozilla/5.0", "cf-connecting-ip": "5.6.7.8" },
    }),
    env,
    day1 + 6000,
  );
  assert.match(await otherIp.text(), /Thanks for the like · #2/);

  const nextDay = await handleRequest(
    new Request("https://pulse.cassieliang.com/like", {
      headers: { "user-agent": "Mozilla/5.0", "cf-connecting-ip": "1.2.3.4" },
    }),
    env,
    day2,
  );
  assert.match(await nextDay.text(), /Thanks for the like · #3/);

  const likesSvg = await handleRequest(
    new Request("https://pulse.cassieliang.com/likes.svg"),
    env,
    day2 + 1000,
  );
  assert.match(await likesSvg.text(), />3<\/text>/);
});

test("KV write failure degrades gracefully without breaking badge SVG", async () => {
  const kv = createMemoryKv({ failWrites: true });
  kv.store.set("counter:views", "42");
  const env = makeEnv(kv);

  const res = await handleRequest(new Request("https://pulse.cassieliang.com/views.svg"), env, 1000);
  assert.equal(res.status, 200);
  assert.match(await res.text(), />42<\/text>/);
});

test("GET /stats returns JSON without mutating counters and unknown routes return 404", async () => {
  const kv = createMemoryKv();
  kv.store.set("counter:views", "10");
  kv.store.set("counter:likes", "3");
  const env = makeEnv(kv);

  const statsRes = await handleRequest(new Request("https://pulse.cassieliang.com/stats"), env, 1000);
  assert.equal(statsRes.status, 200);
  assert.deepEqual(await statsRes.json(), { views: 10, likes: 3 });

  const notFound = await handleRequest(new Request("https://pulse.cassieliang.com/unknown"), env, 1000);
  assert.equal(notFound.status, 404);
});
