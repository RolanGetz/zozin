import type { VowelGroup } from "@/core/verb-page"
import { pageName } from "@/features/verb-page/verb-page-text"

/** Dutch copy for /klinkerwisseling, built from the reviewed vowel patterns. */

export const OVERVIEW_TITLE = "Klinkerwisseling bij sterke werkwoorden: alle rijtjes"

/** "46 werkwoorden", "1 werkwoord" */
export const verbCount = (count: number): string => `${count} ${count === 1 ? "werkwoord" : "werkwoorden"}`

/** "rijden, blijven, schrijven" */
const examples = (group: VowelGroup, count: number): string =>
  group.pages.slice(0, count).map(pageName).join(", ")

/** A row to learn together: the vowel changes and at least two verbs share it. */
export const isRow = (group: VowelGroup): boolean => group.changes && group.pages.length > 1

/** A vowel change that only one verb has (doen – deed – gedaan). */
export const isUnique = (group: VowelGroup): boolean => group.changes && group.pages.length === 1

/** First sentences of the page: what a vowel change is, then the numbers. */
export function overviewAnswer(groups: readonly VowelGroup[]): string {
  const rows = groups.filter(isRow)
  const largest = rows[0]
  const total = rows.reduce((sum, g) => sum + g.pages.length, 0)
  const intro =
    "Bij sterke werkwoorden verandert de klinker in de verleden tijd en vaak ook in het voltooid deelwoord. Werkwoorden met dezelfde klinkerwisseling vormen een rijtje dat je samen kunt leren."
  if (!largest) return intro
  return `${intro} Hier staan ${total} werkwoorden in ${rows.length} rijtjes; het grootste is ${largest.pattern} (${examples(largest, 3)}…) met ${verbCount(largest.pages.length)}.`
}

/** Meta description: the three largest rows with two examples each. */
export function overviewDescription(groups: readonly VowelGroup[]): string {
  const rows = groups
    .filter(isRow)
    .slice(0, 3)
    .map(g => `${g.pattern} (${examples(g, 2)})`)
  return `Sterke werkwoorden per klinkerwisseling: ${rows.join(", ")} en meer. Leer ze per rijtje en oefen gratis met ZoZin.`
}
