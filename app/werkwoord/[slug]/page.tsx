import type { Metadata } from "next"
import { notFound } from "next/navigation"
import { getVerbPage, verbPages } from "@/data/verb-repository"
import { VerbPage } from "@/features/verb-page/verb-page"
import { pageDescription, pageTitle } from "@/features/verb-page/verb-page-text"

type Props = { params: Promise<{ slug: string }> }

// All pages are built at build time; any other address is a 404.
export const dynamicParams = false

export function generateStaticParams() {
  return verbPages.map(page => ({ slug: page.slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const page = getVerbPage((await params).slug)
  if (!page) return {}
  return {
    title: pageTitle(page),
    description: pageDescription(page),
    alternates: { canonical: `/werkwoord/${page.slug}` },
  }
}

export default async function WerkwoordPage({ params }: Props) {
  const page = getVerbPage((await params).slug)
  if (!page) notFound()
  return <VerbPage page={page} />
}
