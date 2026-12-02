import Link from "next/link"
import { ArrowLeft, ArrowRight, Play } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { isB1, type Verb } from "@/core/verb"
import {
  markedForms,
  neighbourPages,
  pagePattern,
  similarPages,
  vowelChanges,
  type MarkedWord,
  type VerbPage as Page,
} from "@/core/verb-page"
import { verbPages } from "@/data/verb-repository"
import { formatForm } from "@/lib/format"
import { SITE } from "@/lib/site"
import { answerSentence, auxiliarySentence, pageAnswer, pageName } from "./verb-page-text"

// Terms as in Flemish NT2 textbooks (imperfectum, perfectum), the official ones next to them.
const FORMS: { key: "pastSingular" | "pastPlural" | "pastParticiple" | "perfectTense"; label: string }[] = [
  { key: "pastSingular", label: "Imperfectum · enkelvoud" },
  { key: "pastPlural", label: "Imperfectum · meervoud" },
  { key: "pastParticiple", label: "Voltooid deelwoord · participium" },
  { key: "perfectTense", label: "Perfectum" },
]

const pagePath = (page: Page) => `/werkwoord/${page.slug}`

/** Server-rendered page for one infinitive: no client JavaScript beyond the site header. */
export function VerbPage({ page }: { page: Page }) {
  const name = pageName(page)
  const several = page.verbs.length > 1
  const marked = page.verbs.map(markedForms).find(Boolean)
  const pattern = pagePattern(page)
  const similar = similarPages(page, verbPages)
  const { previous, next } = neighbourPages(page, verbPages)

  return (
    <article className="mx-auto max-w-2xl space-y-10">
      <BreadcrumbJsonLd page={page} name={name} />
      <div className="space-y-4">
        <nav aria-label="Kruimelpad" className="text-sm text-muted-foreground">
          <ol className="flex items-center gap-1.5">
            <li>
              <Link href="/lijst" className="hover:text-foreground hover:underline">
                Lijst
              </Link>
            </li>
            <li aria-hidden="true">›</li>
            <li aria-current="page" className="text-foreground">
              {name}
            </li>
          </ol>
        </nav>
        <header className="space-y-3">
          <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
            <span className="capitalize">{name}</span>
            <span className="text-muted-foreground">: verleden tijd en voltooid deelwoord</span>
          </h1>
          {page.verbs.some(isB1) && <Badge variant="outline" className="border-primary/40 text-primary">B1</Badge>}
          <p className="text-lg leading-relaxed text-muted-foreground">{pageAnswer(page)}</p>
        </header>
      </div>

      {page.verbs.map(verb => (
        <Meaning key={verb.id} verb={verb} withHeading={several} />
      ))}

      <section className="flex flex-col gap-4 rounded-xl border bg-card p-6 sm:flex-row sm:items-center sm:justify-between">
        <div className="space-y-1">
          <h2 className="font-semibold">Zelf oefenen</h2>
          <p className="text-sm text-muted-foreground">
            Vul de vormen in en kies hebben of zijn. Gratis, zonder account.
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/oefenen">
            <Play /> Oefen sterke werkwoorden
          </Link>
        </Button>
      </section>

      {marked && similar.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-lg font-semibold">Werkwoorden die net zo veranderen</h2>
          <p className="text-lg">
            {marked.map((word, index) => (
              <span key={index}>
                {index > 0 && <span className="text-muted-foreground"> → </span>}
                <Marked word={word} />
              </span>
            ))}
          </p>
          <p className="text-sm text-muted-foreground">
            {pattern && vowelChanges(pattern)
              ? "Alleen de klinker verandert. Deze werkwoorden doen hetzelfde, dus leer ze samen:"
              : "De klinker blijft hetzelfde. Bij deze werkwoorden ook, dus leer ze samen:"}
          </p>
          <ul className="flex flex-wrap gap-2">
            {similar.map(p => (
              <li key={p.slug}>
                <Link
                  href={pagePath(p)}
                  className="inline-flex rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"
                >
                  {pageName(p)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <nav aria-label="Andere werkwoorden" className="flex items-center justify-between gap-4 border-t pt-6 text-sm">
        {previous ? (
          <Link href={pagePath(previous)} className="flex items-center gap-1.5 font-medium hover:underline">
            <ArrowLeft className="size-4" /> {pageName(previous)}
          </Link>
        ) : (
          <span />
        )}
        <Link href="/lijst" className="text-muted-foreground hover:text-foreground hover:underline">
          Alle werkwoorden
        </Link>
        {next ? (
          <Link href={pagePath(next)} className="flex items-center gap-1.5 font-medium hover:underline">
            {pageName(next)} <ArrowRight className="size-4" />
          </Link>
        ) : (
          <span />
        )}
      </nav>
    </article>
  )
}

function Meaning({ verb, withHeading }: { verb: Verb; withHeading: boolean }) {
  return (
    <section className="space-y-4">
      {withHeading && (
        <div className="space-y-1">
          <h2 className="text-xl font-semibold">
            {verb.infinitive} <span className="font-normal text-muted-foreground">— {verb.hint}</span>
          </h2>
          <p className="text-muted-foreground">{answerSentence(verb)}</p>
        </div>
      )}
      <dl className="grid gap-px overflow-hidden rounded-xl border bg-border sm:grid-cols-2">
        {FORMS.map(({ key, label }) => (
          <div key={key} className="space-y-1 bg-card p-4">
            <dt className="text-xs font-medium tracking-wide text-muted-foreground uppercase">{label}</dt>
            <dd className="text-xl font-semibold">{verb[key] ? formatForm(verb[key]) : "—"}</dd>
          </div>
        ))}
      </dl>
      <div className="space-y-1">
        {/* Under a meaning's h2 when the page has several meanings, otherwise right under the h1. */}
        {withHeading ? (
          <h3 className="font-semibold">Hebben of zijn?</h3>
        ) : (
          <h2 className="font-semibold">Hebben of zijn?</h2>
        )}
        <p>{auxiliarySentence(verb)}</p>
      </div>
    </section>
  )
}

/** A form with its changing vowel in the primary colour: zw<e>mmen. */
function Marked({ word }: { word: MarkedWord }) {
  return (
    <span className="font-semibold">
      {word.before}
      <span className="text-primary">{word.vowel}</span>
      {word.after}
    </span>
  )
}

/** Breadcrumb structured data (schema.org), see the Next.js JSON-LD guide. */
function BreadcrumbJsonLd({ page, name }: { page: Page; name: string }) {
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "ZoZin", item: SITE.url },
      { "@type": "ListItem", position: 2, name: "Lijst", item: `${SITE.url}/lijst` },
      { "@type": "ListItem", position: 3, name, item: `${SITE.url}${pagePath(page)}` },
    ],
  }
  return (
    <script
      type="application/ld+json"
      // `<` is escaped so the JSON can never close the script tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
    />
  )
}
