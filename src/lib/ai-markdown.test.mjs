import assert from "node:assert/strict";
import test from "node:test";

const aiMarkdown = await import("./ai-markdown.mjs").catch((error) => {
  if (error.code === "ERR_MODULE_NOT_FOUND") return {};
  throw error;
});

const { isAiCrawler, acceptsMarkdown } = aiMarkdown;

const requiredAiAgents = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
];

const otherVerifiedAiAgents = [
  "Google-CloudVertexBot",
  "Meta-WebIndexer",
  "Bytespider",
  "CCBot",
  "meta-externalagent",
  "meta-externalfetcher",
  "FacebookBot",
  "Applebot",
  "Amazonbot",
  "DuckAssistBot",
  "MistralAI-User",
];

test("recognizes verified OpenAI, Perplexity, and Anthropic agents", () => {
  for (const token of requiredAiAgents) {
    assert.equal(isAiCrawler?.(`Mozilla/5.0 (compatible; ${token}/1.0)`), true, token);
  }
});

test("recognizes other verified AI crawler and assistant agents", () => {
  for (const token of otherVerifiedAiAgents) {
    assert.equal(isAiCrawler?.(`${token}/1.0`), true, token);
  }
});

test("matches AI agent tokens case-insensitively inside browser user agents", () => {
  assert.equal(
    isAiCrawler?.("Mozilla/5.0 AppleWebKit/537.36; compatible; perplexitybot/1.0"),
    true
  );
});

test("does not classify traditional search, social-preview, or generic bots as AI agents", () => {
  for (const userAgent of [
    "Googlebot/2.1",
    "Mozilla/5.0 (compatible; bingbot/2.0)",
    "Twitterbot/1.0",
    "facebookexternalhit/1.1",
    "SomeBot/1.0",
    "Mozilla/5.0",
  ]) {
    assert.equal(isAiCrawler?.(userAgent), false, userAgent);
  }
});

test("accepts Markdown when requested with a positive quality value", () => {
  assert.equal(acceptsMarkdown?.("text/markdown"), true);
  assert.equal(acceptsMarkdown?.("text/markdown;q=0.8"), true);
  assert.equal(
    acceptsMarkdown?.("text/html, text/markdown; q=0.7, */*;q=0.1"),
    true
  );
});

test("rejects Markdown when its quality is zero or absent", () => {
  assert.equal(acceptsMarkdown?.("text/markdown;q=0"), false);
  assert.equal(acceptsMarkdown?.("text/html"), false);
  assert.equal(acceptsMarkdown?.(""), false);
});
