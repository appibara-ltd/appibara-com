import type { MetadataRoute } from "next";
import { SITE_INFO } from "@/lib/site-data";

/**
 * Everything public is open to search engines and AI crawlers alike. The AI
 * user agents are listed explicitly (with the same rules as "*") so the
 * policy is unambiguous to crawlers that look for their own group.
 *
 * `/_next/` must stay crawlable: blocking it hides CSS/JS from renderers.
 * `/api/` is blocked because its public content is reachable at the
 * canonical `.md` URLs instead.
 */
const AI_CRAWLERS = [
  // OpenAI
  "GPTBot",
  "OAI-SearchBot",
  "ChatGPT-User",
  // Anthropic
  "ClaudeBot",
  "Claude-User",
  "Claude-SearchBot",
  // Perplexity
  "PerplexityBot",
  "Perplexity-User",
  // Google
  "Google-Extended",
  "Google-CloudVertexBot",
  // Apple
  "Applebot",
  "Applebot-Extended",
  // Microsoft / Bing (powers Copilot and ChatGPT search)
  "bingbot",
  // Others
  "DuckAssistBot",
  "MistralAI-User",
  "Meta-ExternalAgent",
  "Amazonbot",
  "CCBot",
];

export default function robots(): MetadataRoute.Robots {
  const rule = { allow: "/", disallow: "/api/" };
  return {
    rules: [
      { userAgent: AI_CRAWLERS, ...rule },
      { userAgent: "*", ...rule },
    ],
    sitemap: `${SITE_INFO.url}/sitemap.xml`,
  };
}
