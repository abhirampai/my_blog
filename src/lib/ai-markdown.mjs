export const AI_CRAWLER_USER_AGENT_TOKENS = [
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  "PerplexityBot",
  "Perplexity-User",
  "ClaudeBot",
  "Claude-SearchBot",
  "Claude-User",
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

export function isAiCrawler(userAgent = "") {
  const normalizedUserAgent = String(userAgent).toLowerCase();

  return AI_CRAWLER_USER_AGENT_TOKENS.some((token) => {
    const escapedToken = token.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const tokenPattern = new RegExp(
      `(?:^|[^a-z0-9])${escapedToken}(?:$|[^a-z0-9])`,
      "i"
    );

    return tokenPattern.test(normalizedUserAgent);
  });
}

export function acceptsMarkdown(accept = "") {
  return String(accept)
    .split(",")
    .some((mediaRange) => {
      const [mediaType, ...parameters] = mediaRange.trim().split(";");
      if (mediaType.trim().toLowerCase() !== "text/markdown") return false;

      const qualityParameter = parameters.find((parameter) =>
        parameter.trim().toLowerCase().startsWith("q=")
      );
      if (!qualityParameter) return true;

      const quality = Number(qualityParameter.trim().slice(2));
      return Number.isFinite(quality) && quality > 0 && quality <= 1;
    });
}
