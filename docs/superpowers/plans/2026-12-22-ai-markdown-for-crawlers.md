# AI Crawler Markdown Serving Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Serve existing blog Markdown to recognized AI crawlers and assistants while leaving HTML unchanged for people and non-AI bots.

**Architecture:** Add a pure, dependency-free AI User-Agent matcher and Markdown preference helper. Next.js middleware rewrites matched requests and direct `.md` requests to an internal route handler that reads the corresponding source post; HTML pages advertise their Markdown alternate.

**Tech Stack:** Next.js 15 App Router, Vercel, Node.js built-in `node:test`, Web `Request`/`Response`.

**Spec:** `docs/superpowers/specs/2026-12-22-ai-markdown-for-crawlers-design.md`

## Global Constraints

- Framework: existing Next.js 15 App Router application deployed to Vercel.
- Blog content remains in `src/_blogs/<slug>.md`; the canonical slug list remains `src/app/page/constants.js`.
- Do not add a runtime dependency solely for User-Agent matching.
- Preserve compatibility with statically generated article pages and existing routes.
- Add automated coverage for bot classification and response negotiation without changing existing HTML behavior.
- Keep current HTML responses for human browsers, traditional search engine crawlers, social-preview bots, and monitoring bots.
- Honor an explicit `Accept: text/markdown` request even when its User-Agent is not on the AI-agent list.
- User-Agent strings can be spoofed; bot matching is not access control.
- Markdown responses selected by User-Agent or `Accept` use `Cache-Control: private, no-store` to prevent cross-client representation leaks.

## Review Focus

- A non-AI User-Agent containing a generic bot-like word must still receive HTML — test generic `SomeBot` and `Twitterbot`.
- An AI User-Agent with different casing or surrounding browser tokens must still match its specific registered token — test case-insensitive `GPTBot` and `PerplexityBot`.
- An explicit `Accept: text/markdown` must select Markdown, while `text/markdown;q=0` must not — test both qualities.
- A CDN/cache must not serve a bot-specific Markdown response to a browser request — assert negotiated Markdown includes `Cache-Control: private, no-store`.
- A stale or unknown slug must not return another post’s Markdown or a successful empty response — test an unknown direct `.md` URL returns 404.

---

### Task 1: AI-agent registry and request negotiation helpers

**Files:**
- Create: `src/lib/ai-markdown.mjs`
- Test: `src/lib/ai-markdown.test.mjs`
- Modify: `package.json`

**Interfaces:**
- Produces `AI_CRAWLER_USER_AGENT_TOKENS: string[]`, `isAiCrawler(userAgent: string): boolean`, and `acceptsMarkdown(accept: string): boolean`.
- Use only verified AI crawler, AI search, and AI assistant product tokens from the design spec’s sources. Include training, indexing, and user-triggered agents. Do not include ordinary search-engine, social-preview, monitoring, or generic `bot`/`crawler`/`spider` matches.
- `acceptsMarkdown` recognizes `text/markdown` media ranges case-insensitively only when their `q` value is greater than zero.

- [x] **Step 1: Write unit tests first**

Add Node built-in test cases asserting that:
- Every required OpenAI, Perplexity, and Anthropic token is recognized.
- Other verified AI registry tokens are recognized.
- Matching is case-insensitive and works when the token is surrounded by a browser User-Agent.
- `Googlebot`, `bingbot`, `Twitterbot`, and a generic `SomeBot` are not classified as AI crawlers.
- `text/markdown` and `text/markdown;q=0.8` are accepted; `text/markdown;q=0`, `text/html`, and an empty header are not.

- [x] **Step 2: Run the tests and verify the expected failure**

Run: `node --test src/lib/ai-markdown.test.mjs`

Expected: assertions fail because the matcher and negotiation helpers are not implemented yet.

- [x] **Step 3: Implement the minimal helpers**

Add the documented token list and pure matching/Accept parsing functions in `src/lib/ai-markdown.mjs`. Add a `test` script in `package.json` that runs this file with `node --test`; do not add dependencies.

- [x] **Step 4: Run unit tests**

Run: `yarn test`

Expected: all AI-token, non-AI-token, casing, and Accept-quality tests pass.

---

### Task 2: Serve Markdown for AI requests and direct alternates

**Files:**
- Create: `src/middleware.js`
- Create: `src/app/markdown/[slug]/route.js`
- Test: `tests/markdown-serving.integration.test.mjs`
- Modify: `src/app/[slug]/page.js`
- Modify: `package.json`

**Interfaces:**
- Middleware consumes `isAiCrawler` and `acceptsMarkdown` from Task 1 and the existing `blogs` slug list.
- The route handler reads only a slug present in `blogs`, then returns the matching `src/_blogs/<slug>.md` body verbatim.
- The internal route returns a Web `Response` with `text/markdown; charset=utf-8`, `Cache-Control: private, no-store`, and a canonical `Link` header. Direct `.md` responses also use `X-Robots-Tag: noindex`. Markdown negotiated on the canonical URL does not receive `noindex`.

- [x] **Step 1: Write integration tests first**

Add tests that make HTTP requests to a locally running Next.js server and assert:
- A `GPTBot` request to a known canonical post URL receives that post’s Markdown and Markdown content type.
- A `Perplexity-User` request also receives Markdown.
- A normal browser and a `Googlebot` request receive HTML.
- A non-AI client with `Accept: text/markdown` receives Markdown.
- A direct `<slug>.md` request returns Markdown, a canonical link to the HTML URL, and `X-Robots-Tag: noindex`.
- The HTML response advertises its Markdown alternate; negotiated Markdown responses are `private, no-store`.
- An unknown direct `.md` slug returns 404.

- [x] **Step 2: Run integration tests against the baseline**

Run the app with `yarn dev`, then run: `yarn test:integration`

Expected: Markdown-specific assertions fail against the existing HTML-only route; the browser request remains HTML.

- [x] **Step 3: Implement the route handler and middleware**

Create a route handler under `src/app/markdown/[slug]/route.js` that validates the slug against `blogs`, reads the matching Markdown source, and returns the headers specified above. In `src/middleware.js`, rewrite recognized AI requests for canonical post URLs and direct `<slug>.md` requests to the internal handler; skip non-post paths, APIs, Next assets, and the internal handler path to avoid loops. Keep HTML posts statically generated; use `Cache-Control: private, no-store` on all Markdown responses to prevent CDN cross-client representation leaks.

- [x] **Step 4: Advertise the Markdown alternate**

Update `generateMetadata` in `src/app/[slug]/page.js` to advertise `/<slug>.md` as `text/markdown` while preserving the existing title, description, keywords, and Open Graph metadata.

- [x] **Step 5: Run integration tests**

Run: `yarn test:integration`

Expected: every bot, content-negotiation, HTML fallback, alternate-link, cache-header, and unknown-slug assertion passes.

- [x] **Step 6: Run full verification and commit**

Run: `yarn test`, `yarn test:integration`, `yarn lint`, and `yarn build`.

Expected: tests and build pass; lint may report the existing `SearchBar.jsx` missing-dependency warning. Check `git diff --check`, then commit the feature on `serve-markdown-to-ai-crawlers`.

---

## Self-Review

- Spec coverage: AI-only targeting, training agents, Markdown source reuse, Accept negotiation, direct alternate URLs, HTML fallback, cache safety, canonical handling, 404 behavior, and no new matching dependency are covered in Tasks 1–2.
- Review-focus tests are assigned to the unit or integration test task that owns each input.
- The plan does not change `robots.txt`, Vercel Analytics, article content, or human-facing layout.
