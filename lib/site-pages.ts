/** Public pages of the website: one list for the sitemap and the offline cache of the service worker. */
export const SITE_PAGES = ["/", "/oefenen", "/lijst", "/klinkerwisseling", "/chat", "/hulp", "/privacy", "/voorwaarden"] as const

export type SitePage = (typeof SITE_PAGES)[number]
