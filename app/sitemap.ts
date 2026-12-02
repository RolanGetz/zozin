import type { MetadataRoute } from "next"
import { SITE } from "@/lib/site"
import { SITE_PAGES } from "@/lib/site-pages"

export default function sitemap(): MetadataRoute.Sitemap {
  return SITE_PAGES.map(path => ({ url: path === "/" ? SITE.url : `${SITE.url}${path}` }))
}
