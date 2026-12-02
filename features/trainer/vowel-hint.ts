import type { Verb } from "@/core/verb"
import { markedForms, pagesWithPattern, verbSlug, vowelChanges, vowelPattern, type MarkedWord } from "@/core/verb-page"
import { verbPages } from "@/data/verb-repository"
import { pageName } from "@/features/verb-page/verb-page-text"

/** What the trainer shows after a wrong form: zw[e]mmen → zw[o]m → gezw[o]mmen, net zo: treffen… */
export type VowelHint = {
  forms: readonly [MarkedWord, MarkedWord, MarkedWord]
  /** False for mixed verbs such as bakken (a – a – a): the vowel stays, so the label says so. */
  changes: boolean
  /** A few verbs with the same vowel change, B1 first (as on the verb pages). */
  similar: string[]
}

/** Null when the verb has no vowel change to show (zullen has no participle). */
export function vowelHint(verb: Verb, limit = 3): VowelHint | null {
  const pattern = vowelPattern(verb)
  const forms = pattern ? markedForms(verb) : null
  if (!pattern || !forms) return null
  const similar = pagesWithPattern(pattern, verbPages, verbSlug(verb.infinitive), limit).map(pageName)
  return { forms, changes: vowelChanges(pattern), similar }
}
