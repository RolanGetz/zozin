import type { MetadataRoute } from "next"
import { verbPages } from "@/data/verb-repository"
import { SITE } from "@/lib/site"
import { SITE_PAGES } from "@/lib/site-pages"

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = SITE_PAGES.map(path => ({ url: path === "/" ? SITE.url : `${SITE.url}${path}` }))
  const verbs = verbPages.map(page => ({ url: `${SITE.url}/werkwoord/${page.slug}` }))
  return [...pages, ...verbs]
}
