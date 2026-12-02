import test from "node:test";
import assert from "node:assert/strict";

import {
  NEWS_STRIP_LIMIT,
  isNewsPost,
  pickFeaturedPost,
  pickNewsPosts,
  getEditorialLayout,
} from "../src/lib/blog-editorial.mjs";

function post(overrides) {
  return { slug: "post", title: "Post", date: "2026-11-01", tags: [], draft: false, ...overrides };
}

const now = new Date("2026-12-02T12:00:00-05:00");
const production = { now, env: { VERCEL_ENV: "production" } };
const preview = { now, env: { VERCEL_ENV: "preview" } };

test("news posts are the ones tagged Market news or News", () => {
  assert.equal(isNewsPost(post({ tags: ["Pokémon", "Market news"] })), true);
  assert.equal(isNewsPost(post({ tags: ["market-news"] })), true);
  assert.equal(isNewsPost(post({ tags: ["News"] })), true);
  assert.equal(isNewsPost(post({ tags: ["Release news"] })), false);
  assert.equal(isNewsPost(post({ tags: [] })), false);
  assert.equal(isNewsPost(post({})), false);
});

test("featured story is the newest post by default", () => {
  const posts = [
    post({ slug: "old", date: "2026-10-01" }),
    post({ slug: "new", date: "2026-11-20" }),
  ];
  assert.equal(pickFeaturedPost(posts).slug, "new");
});

test("featured: true wins over a newer post, and the newest flagged post wins among several", () => {
  const posts = [
    post({ slug: "newest", date: "2026-11-30" }),
    post({ slug: "flag-old", date: "2026-10-01", featured: true }),
    post({ slug: "flag-new", date: "2026-11-01", featured: true }),
  ];
  assert.equal(pickFeaturedPost(posts).slug, "flag-new");
});

test("on a date tie the featured story prefers a post with a hero image", () => {
  const posts = [
    post({ slug: "a-no-image", title: "A", date: "2026-12-02" }),
    post({ slug: "b-image", title: "B", date: "2026-12-02", heroImage: "/x.jpg" }),
  ];
  assert.equal(pickFeaturedPost(posts).slug, "b-image");
});

test("featured story of an empty list is undefined", () => {
  assert.equal(pickFeaturedPost([]), undefined);
});

test("news strip holds the three newest news posts, newest first", () => {
  const posts = [1, 2, 3, 4].map((n) => post({ slug: `n${n}`, date: `2026-11-0${n}`, tags: ["Market news"] }));
  posts.push(post({ slug: "guide", date: "2026-11-09", tags: ["Buying guide"] }));
  const news = pickNewsPosts(posts);
  assert.equal(news.length, NEWS_STRIP_LIMIT);
  assert.deepEqual(news.map((item) => item.slug), ["n4", "n3", "n2"]);
});

test("production layout hides drafts and future-dated posts everywhere", () => {
  const posts = [
    post({ slug: "live", date: "2026-12-01", tags: ["Market news"] }),
    post({ slug: "draft", date: "2026-12-01", tags: ["Market news"], draft: true, featured: true }),
    post({ slug: "future", date: "2026-12-04", tags: ["Market news"], featured: true }),
  ];
  const layout = getEditorialLayout(posts, production);
  assert.equal(layout.featured.slug, "live");
  assert.deepEqual(layout.news.map((item) => item.slug), ["live"]);
  assert.deepEqual(layout.rest, []);
});

test("preview layout includes scheduled posts, and rest excludes only the featured one", () => {
  const posts = [
    post({ slug: "live", date: "2026-12-01" }),
    post({ slug: "future", date: "2026-12-04" }),
    post({ slug: "older", date: "2026-11-01" }),
  ];
  const layout = getEditorialLayout(posts, preview);
  assert.equal(layout.featured.slug, "future");
  assert.deepEqual(layout.rest.map((item) => item.slug), ["live", "older"]);
});

test("an empty list gives an empty layout", () => {
  const layout = getEditorialLayout([], production);
  assert.equal(layout.featured, undefined);
  assert.deepEqual(layout.news, []);
  assert.deepEqual(layout.rest, []);
});
