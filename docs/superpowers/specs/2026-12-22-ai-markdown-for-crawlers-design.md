# AI Crawler Markdown Serving

## Intent

Make the blog’s existing article content easier for AI crawlers and assistants to consume by serving Markdown to recognized AI agents, while preserving the current rich HTML experience for people and non-AI crawlers.

## Why

The blog already stores each post as Markdown in `src/_blogs`. Serving that source directly avoids asking AI agents to extract article text from page chrome and client-rendered UI, and avoids maintaining a second copy of article content.

## Goals

- Serve an article’s existing Markdown source to recognized AI crawlers and assistants, including training crawlers, search crawlers, and user-triggered fetch agents.
- Keep current HTML responses for human browsers, traditional search engine crawlers, social-preview bots, and monitoring bots.
- Honor an explicit `Accept: text/markdown` request even when its User-Agent is not on the AI-agent list.
- Provide a direct Markdown alternate for a post and advertise it from the HTML representation.
- Use a centralized, documented list of verified AI User-Agent identifiers. Seed it from provider-published bot documentation and the Cloudflare Radar Bots Directory’s AI crawler/assistant categories; do not classify by a broad `bot`, `crawl`, or `spider` substring.
- Keep the Markdown and HTML representations tied to the same blog slug and source file.

## Non-goals

- Changing `robots.txt` permissions or opting the site into or out of AI training.
- Changing article content, canonical HTML URLs, or the browser-facing layout.
- Serving Markdown to ordinary search engine, social-preview, uptime-monitoring, or generic crawlers.
- Adding a new analytics product or recording raw visitor identifiers/User-Agent strings.
- Promising detection of every bot on the internet; only recognized identifiers can be matched, and User-Agent strings can be spoofed.

## Behavior

- A recognized AI User-Agent requesting a blog post receives the post’s Markdown with a Markdown content type.
- A client explicitly requesting Markdown through `Accept: text/markdown` receives the Markdown representation.
- Other requests to the canonical blog URL continue to receive the existing HTML page.
- Each post has a direct Markdown URL, and the HTML representation advertises that alternate.
- Unknown post slugs retain the application’s normal not-found behavior.
- Markdown served at the canonical URL based on User-Agent or `Accept` must not be cached; this prevents the alternate representation from leaking to browser requests. The direct Markdown alternate must identify the HTML canonical URL and must not become a duplicate search result.
- Markdown response bodies use the post file verbatim; the current blog files contain no YAML frontmatter.
- The direct `.md` alternate returns `X-Robots-Tag: noindex` and an HTTP `Link` canonical pointing to the HTML URL. A Markdown response negotiated on the canonical URL does not add `noindex`, because that response still uses the canonical article URL.
- Markdown responses include `Cache-Control: private, no-store`. This is the cache-safety mechanism because Next’s prerendered HTML response does not retain middleware-added `Vary` values.

## AI-Agent Scope

Include verified identifiers for AI crawlers and assistants, including at minimum:

- OpenAI: `GPTBot`, `OAI-SearchBot`, `ChatGPT-User`
- Perplexity: `PerplexityBot`, `Perplexity-User`
- Anthropic: `ClaudeBot`, `Claude-SearchBot`, `Claude-User`
- Meta: `Meta-WebIndexer`, `meta-externalagent`, `meta-externalfetcher`

Include other entries classified as AI crawlers, AI search, or AI assistants in the maintained registry at implementation time, with their operator and source documented. Exclude ordinary search-engine agents such as `Googlebot` and `bingbot`, and exclude generic preview/monitoring agents. `Google-Extended` is a robots.txt product token rather than a request User-Agent and must not be used for request matching.

## Constraints

- Framework: existing Next.js 15 App Router application deployed to Vercel.
- Blog content remains in `src/_blogs/<slug>.md`; the canonical slug list remains `src/app/page/constants.js`.
- Do not add a runtime dependency solely for User-Agent matching.
- Preserve compatibility with statically generated article pages and existing routes.
- Add automated coverage for bot classification and response negotiation without changing existing HTML behavior.

## Builder Calls

- Serve Markdown source verbatim. Existing article files use horizontal-rule separators but no YAML frontmatter, so no metadata stripping or transformation is needed.
- For a direct `.md` alternate, send `X-Robots-Tag: noindex` and an HTTP `Link` canonical to the HTML article URL. For Markdown negotiated on the canonical URL, do not send `noindex`; that URL remains canonical.

## Review Focus

- A non-AI User-Agent containing a generic bot-like word must still receive HTML.
- An AI User-Agent with different casing or surrounding browser tokens must still match its specific registered token.
- An explicit `Accept: text/markdown` must select Markdown without incorrectly making all generic clients AI bots.
- A CDN/cache must not serve a bot-specific Markdown response to a browser request; assert negotiated Markdown uses `private, no-store`.
- A stale or unknown slug must not return another post’s Markdown or a successful empty response.

## References

- OpenAI crawler identifiers: https://developers.openai.com/api/docs/bots
- Perplexity crawler identifiers: https://docs.perplexity.ai/guides/bots
- Anthropic crawler identifiers: https://support.anthropic.com/en/articles/8896518-does-anthropic-crawl-data-from-the-internet
- Meta crawler identifiers: https://developers.facebook.com/docs/sharing/webmasters/web-crawlers/
- Cloudflare AI bot categories: https://developers.cloudflare.com/ai-crawl-control/reference/bots/
- Neeto Markdown and `llms.txt` example: https://www.neeto.com/llms.txt
- Dodo Payments Markdown-serving architecture: https://dodopayments.com/engineering/serving-markdown-ai-agents-edge
