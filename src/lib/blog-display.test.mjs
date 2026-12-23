import assert from "node:assert/strict";
import test from "node:test";

import { getBlogSections, getPostTopics } from "./blog-display.mjs";

test("getBlogSections features the newest post and sorts the archive", () => {
  const posts = [
    { slug: "older", publishedDate: "June 1, 2024" },
    { slug: "newest", publishedDate: "December 22, 2026" },
    { slug: "middle", publishedDate: "March 1, 2025" },
  ];

  const { featured, archive } = getBlogSections(posts);

  assert.equal(featured.slug, "newest");
  assert.deepEqual(
    archive.map(({ slug }) => slug),
    ["middle", "older"],
  );
});

test("getBlogSections handles an empty post list", () => {
  assert.deepEqual(getBlogSections([]), { featured: null, archive: [] });
});

test("getBlogSections does not mutate the source post order", () => {
  const posts = [
    { slug: "older", publishedDate: "June 1, 2024" },
    { slug: "newer", publishedDate: "March 1, 2025" },
  ];

  getBlogSections(posts);

  assert.deepEqual(
    posts.map(({ slug }) => slug),
    ["older", "newer"],
  );
});

test("getPostTopics returns up to two keywords", () => {
  assert.deepEqual(
    getPostTopics({ keywords: ["AI", "Ollama", "Docker"] }),
    ["AI", "Ollama"],
  );
});

test("getPostTopics handles missing keywords", () => {
  assert.deepEqual(getPostTopics({}), []);
});
