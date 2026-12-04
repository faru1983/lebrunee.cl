import type { MetadataRoute } from "next";

const AI_AND_SCRAPER_BOTS = [
  "GPTBot",
  "ChatGPT-User",
  "Google-Extended",
  "ClaudeBot",
  "anthropic-ai",
  "CCBot",
  "Bytespider",
  "Amazonbot",
  "PerplexityBot",
  "Applebot-Extended",
  "Meta-ExternalAgent",
  "FacebookBot",
  "Omgilibot",
  "Diffbot",
  "SemrushBot",
  "AhrefsBot",
  "MJ12bot",
  "DotBot",
  "PetalBot",
  "DataForSeoBot",
];

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://lebrunee.cl";
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/reservar"],
        disallow: ["/admin", "/mi-cuenta", "/api", "/auth"],
      },
      ...AI_AND_SCRAPER_BOTS.map((bot) => ({
        userAgent: bot,
        disallow: ["/"],
      })),
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
