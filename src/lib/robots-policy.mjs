// Crawler policy for robots.txt. Everything is allowed on purpose: more crawlers
// reading the site means more mentions in search and AI answers. Listing the bots
// by name documents the intent and survives a later firewall or default change.

/** Search and answer-engine crawlers. */
export const SEARCH_AND_ASSISTANT_BOTS = [
  "Googlebot", "Bingbot", "Applebot", "DuckDuckBot", "DuckAssistBot",
  "OAI-SearchBot", "ChatGPT-User", "Claude-SearchBot", "Claude-User",
  "PerplexityBot", "Perplexity-User", "meta-externalfetcher", "Amazonbot",
];

/** Crawlers that collect training data. Allowed as well. */
export const TRAINING_BOTS = [
  "GPTBot", "ClaudeBot", "anthropic-ai", "Google-Extended", "Applebot-Extended",
  "CCBot", "Bytespider", "Meta-ExternalAgent", "cohere-ai", "Diffbot",
];

export function robotsRules() {
  return [
    { userAgent: SEARCH_AND_ASSISTANT_BOTS, allow: "/" },
    { userAgent: TRAINING_BOTS, allow: "/" },
    { userAgent: "*", allow: "/" },
  ];
}
