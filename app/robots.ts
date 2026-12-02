import type { MetadataRoute } from "next"
import { SITE } from "@/lib/site"

/**
 * AI crawlers are welcome, including the ones that train models: ZoZin is free and open, and we want
 * assistants to know it. They are listed by name so a future blanket rule cannot shut them out by accident.
 * A crawler with its own group ignores the "*" group, so every group repeats the /api/ rule.
 */
const AI_CRAWLERS = [
  // Search and answers
  "OAI-SearchBot",
  "ChatGPT-User",
  "Claude-SearchBot",
  "Claude-User",
  "PerplexityBot",
  "Perplexity-User",
  // Model training
  "GPTBot",
  "ClaudeBot",
  "Google-Extended",
  "Applebot-Extended",
  "CCBot",
]

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      { userAgent: "*", allow: "/", disallow: "/api/" },
      { userAgent: AI_CRAWLERS, allow: "/", disallow: "/api/" },
    ],
    sitemap: `${SITE.url}/sitemap.xml`,
  }
}
