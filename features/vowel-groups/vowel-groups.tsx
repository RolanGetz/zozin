import Link from "next/link"
import { Play } from "lucide-react"
import { Button } from "@/components/ui/button"
import { VowelChange } from "@/components/vowel-change"
import { isB1Page, markedForms, vowelGroups, type VowelGroup } from "@/core/verb-page"
import { verbPages } from "@/data/verb-repository"
import { pageName } from "@/features/verb-page/verb-page-text"
import { cn } from "@/lib/utils"
import { LevelFilter, ROWS_ID } from "./level-filter"
import { isRow, isUnique, overviewAnswer, verbCount } from "./vowel-groups-text"

const groups = vowelGroups(verbPages)
const rows = groups.filter(isRow)
const unique = groups.filter(isUnique)
const same = groups.filter(g => !g.changes)

const CHIP =
  "inline-flex rounded-md border px-3 py-1.5 text-sm font-medium transition-colors hover:bg-accent hover:text-accent-foreground"

// The level filter sets data-level="B1" on the rows container; these classes react to it.
/** Hidden while only B1 is shown. */
const NOT_IN_B1 = "group-data-[level=B1]/level:hidden"
/** Shown only while only B1 is shown. */
const ONLY_IN_B1 = "hidden group-data-[level=B1]/level:inline"

const b1Count = (group: VowelGroup): number => group.pages.filter(isB1Page).length
/** Hide a whole row, item or section in B1 mode when it has no B1 verb. */
const hideWithoutB1 = (groups: readonly VowelGroup[]): string | undefined =>
  groups.some(g => b1Count(g) > 0) ? undefined : NOT_IN_B1

/** /klinkerwisseling: every vowel change with its verbs, to learn strong verbs row by row. Server-rendered. */
export function VowelGroups() {
  return (
    <article className="mx-auto max-w-2xl space-y-10">
      <header className="space-y-3">
        <h1 className="text-3xl font-bold tracking-tight text-balance sm:text-4xl">
          Klinkerwisseling
          <span className="text-muted-foreground">: sterke werkwoorden per rijtje</span>
        </h1>
        <p className="text-lg leading-relaxed text-muted-foreground">{overviewAnswer(groups)}</p>
      </header>

      <div id={ROWS_ID} data-level="all" className="group/level space-y-10">
        <div className="space-y-3 rounded-xl border bg-card p-4">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <span className="text-sm font-medium">Niveau</span>
            <LevelFilter />
          </div>
          <p className="text-sm text-muted-foreground">
            <span className={NOT_IN_B1}>
              Werkwoorden met een <span className="rounded border border-primary/50 px-1">oranje rand</span> zijn
              B1-werkwoorden. Kies B1 om alleen die te zien.
            </span>
            <span className={ONLY_IN_B1}>Je ziet alleen de B1-werkwoorden. Kies Alle om de hele rijtjes te zien.</span>
          </p>
        </div>

        <nav aria-label="Rijtjes" className="space-y-2">
          <h2 className="text-sm font-medium text-muted-foreground">Ga naar een rijtje</h2>
          <ul className="flex flex-wrap gap-2">
            {rows.map(group => (
              <li key={group.id} className={hideWithoutB1([group])}>
                <a href={`#${group.id}`} className={CHIP}>
                  {group.pattern} <Count group={group} className="ml-1.5 font-normal text-muted-foreground" />
                </a>
              </li>
            ))}
          </ul>
        </nav>

        {rows.map(group => (
          <Group key={group.id} group={group} heading="h2" />
        ))}

        <section className={cn("space-y-4 border-t pt-8", hideWithoutB1(unique))}>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">Werkwoorden met een eigen klinkerwisseling</h2>
            <p className="text-muted-foreground">Geen ander werkwoord verandert zo. Deze leer je dus apart.</p>
          </div>
          <ul className="space-y-2">
            {unique.map(group => (
              <li key={group.id} id={group.id} className={cn("scroll-mt-20", hideWithoutB1([group]))}>
                <UniqueVerb group={group} />
              </li>
            ))}
          </ul>
        </section>

        <section className={cn("space-y-6 border-t pt-8", hideWithoutB1(same))}>
          <div className="space-y-2">
            <h2 className="text-xl font-semibold">De klinker blijft hetzelfde</h2>
            <p className="text-muted-foreground">
              Deze werkwoorden staan toch bij de sterke werkwoorden, omdat een andere vorm onregelmatig is, zoals bij
              bakken – bakte – gebakken.
            </p>
          </div>
          {same.map(group => (
            <Group key={group.id} group={group} heading="h3" />
          ))}
        </section>
      </div>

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
    </article>
  )
}

/** One row: the pattern, its best example with the vowel highlighted and all its verbs. */
function Group({ group, heading: Heading }: { group: VowelGroup; heading: "h2" | "h3" }) {
  const example = group.pages.flatMap(page => page.verbs).map(markedForms).find(Boolean)
  return (
    <section id={group.id} className={cn("scroll-mt-20 space-y-3", hideWithoutB1([group]))}>
      <Heading className="text-lg font-semibold">
        {group.pattern} <span className="font-normal text-muted-foreground">· <Count group={group} words /></span>
      </Heading>
      {example && (
        <p className="text-lg">
          <VowelChange forms={example} />
        </p>
      )}
      <ul className="flex flex-wrap gap-2">
        {group.pages.map(page => (
          <li key={page.slug} className={isB1Page(page) ? undefined : NOT_IN_B1}>
            <Link
              href={`/werkwoord/${page.slug}`}
              prefetch={false}
              className={cn(CHIP, isB1Page(page) && "border-primary/50")}
            >
              {pageName(page)}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

/** A verb whose vowel change no other verb shares: its forms, linking to its page. */
function UniqueVerb({ group }: { group: VowelGroup }) {
  const page = group.pages[0]
  const forms = page?.verbs.map(markedForms).find(Boolean)
  if (!page || !forms) return null
  return (
    <Link href={`/werkwoord/${page.slug}`} prefetch={false} className="inline-flex flex-wrap items-baseline gap-x-2 text-lg hover:underline">
      <VowelChange forms={forms} />
      <span className="text-sm text-muted-foreground">{group.pattern}</span>
    </Link>
  )
}

/** Number of verbs in a row: all of them, or only B1 while the filter is on. */
function Count({ group, words, className }: { group: VowelGroup; words?: boolean; className?: string }) {
  const format = (count: number) => (words ? verbCount(count) : String(count))
  return (
    <span className={className}>
      <span className={NOT_IN_B1}>{format(group.pages.length)}</span>
      <span className={ONLY_IN_B1}>{format(b1Count(group))}</span>
    </span>
  )
}
