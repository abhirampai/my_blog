import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";

const baseUrl = process.env.MARKDOWN_TEST_URL ?? "http://localhost:3000";
const slug = "how_chatgpt_helped_me_to_build_a_ruby_gem";
const expectedMarkdown = await readFile(
  new URL(`../src/_blogs/${slug}.md`, import.meta.url),
  "utf8"
);

const pageUrl = `${baseUrl}/${slug}`;

async function fetchPage(path = `/${slug}`, headers = {}) {
  return fetch(new URL(path, baseUrl), { headers });
}

function assertMarkdownResponse(response, body) {
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/markdown\b/);
  assert.equal(body, expectedMarkdown);
}

function assertVaryHeaders(response) {
  const vary = (response.headers.get("vary") ?? "")
    .split(",")
    .map((header) => header.trim().toLowerCase());
  assert.ok(vary.includes("user-agent"), "Vary should include User-Agent");
  assert.ok(vary.includes("accept"), "Vary should include Accept");
}

function assertNoStore(response) {
  assert.match(
    response.headers.get("cache-control") ?? "",
    /private,\s*no-store/i
  );
}

test("serves source Markdown to OpenAI crawlers", async () => {
  const response = await fetchPage(`/${slug}`, {
    "user-agent": "Mozilla/5.0 (compatible; GPTBot/1.1; +https://openai.com/gptbot)",
  });

  assertMarkdownResponse(response, await response.text());
  assertVaryHeaders(response);
  assertNoStore(response);
});

test("serves source Markdown to user-triggered Perplexity fetches", async () => {
  const response = await fetchPage(`/${slug}`, {
    "user-agent":
      "Mozilla/5.0 (compatible; Perplexity-User/1.0; +https://perplexity.ai/perplexity-user)",
  });

  assertMarkdownResponse(response, await response.text());
  assertVaryHeaders(response);
  assertNoStore(response);
});

test("keeps the existing HTML representation for browsers and traditional search crawlers", async () => {
  for (const userAgent of [
    "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/131.0 Safari/537.36",
    "Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)",
  ]) {
    const response = await fetchPage(`/${slug}`, { "user-agent": userAgent });
    assert.equal(response.status, 200);
    assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/);
  }
});

test("serves Markdown to any client that explicitly requests it", async () => {
  const response = await fetchPage(`/${slug}`, {
    accept: "text/html, text/markdown;q=0.8",
    "user-agent": "Mozilla/5.0",
  });

  assertMarkdownResponse(response, await response.text());
  assertVaryHeaders(response);
  assertNoStore(response);
});

test("serves a direct Markdown alternate with canonical and noindex headers", async () => {
  const response = await fetchPage(`/${slug}.md`);

  assertMarkdownResponse(response, await response.text());
  assert.equal(response.headers.get("x-robots-tag"), "noindex");
  assert.match(
    response.headers.get("link") ?? "",
    new RegExp(`<${pageUrl}>;\\s*rel="?canonical"?`, "i")
  );
  assertVaryHeaders(response);
  assertNoStore(response);
});

test("advertises the Markdown alternate from the HTML page", async () => {
  const response = await fetchPage();
  const html = await response.text();

  assert.equal(response.status, 200);
  assert.match(html, /<link[^>]*type="text\/markdown"[^>]*>/i);
  assert.ok(html.includes(`${slug}.md`));
});

test("returns 404 for an unknown direct Markdown alternate", async () => {
  const response = await fetchPage("/not-a-real-post.md");

  assert.equal(response.status, 404);
});
