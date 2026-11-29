import type { CheckResult } from "@/core/answer"
import type { Verb, VerbForm } from "@/core/verb"
import { SITE } from "@/lib/site"
import type { CheckAnswerOutput, FullVerb, PracticeCard } from "@/mcp/contract"

/** Query parameter the website reads to add verbs to "Mijn fouten" (see features/trainer). */
export const MISTAKES_PARAM = "fouten"

/** Link to the website that saves these verbs in the browser's "Mijn fouten" list. */
export function mistakesUrl(ids: readonly string[], origin: string = SITE.url): string {
  const url = new URL("/oefenen", origin)
  if (ids.length) url.searchParams.set(MISTAKES_PARAM, ids.join(","))
  return url.toString()
}

/** Placeholder for a form the widget does not know yet; only its "shape" matters to VerbCard. */
const HIDDEN = "…"

/**
 * VerbCard renders a core Verb. Before checking, the widget only has a PracticeCard (no
 * answers), so we build a Verb whose forms are placeholders: empty where the form does not
 * exist, "…/…" where several spellings are accepted (drives the "meerdere vormen" hint).
 * VerbCard only displays real forms after a check, when this is replaced by toVerb(result.verb).
 */
export function maskedVerb(card: PracticeCard): Verb {
  const form = (f: VerbForm) =>
    card.emptyForms.includes(f) ? "" : card.multipleForms.includes(f) ? `${HIDDEN}/${HIDDEN}` : HIDDEN
  return {
    id: card.id,
    infinitive: card.infinitive,
    ...(card.hint ? { hint: card.hint } : {}),
    pastSingular: form("pastSingular"),
    pastPlural: form("pastPlural"),
    pastParticiple: form("pastParticiple"),
    // Real value unknown until checked; only "no auxiliary" (zullen) changes the UI beforehand.
    auxiliary: card.auxiliaryOptions.includes("none") ? null : "hebben",
    perfectTense: "",
    levels: card.b1 ? ["B1"] : [],
  }
}

export function toVerb(full: FullVerb): Verb {
  return {
    id: full.id,
    infinitive: full.infinitive,
    ...(full.hint ? { hint: full.hint } : {}),
    pastSingular: full.pastSingular,
    pastPlural: full.pastPlural,
    pastParticiple: full.pastParticiple,
    auxiliary: full.auxiliary === "none" ? null : full.auxiliary,
    perfectTense: full.perfectTense,
    levels: full.b1 ? ["B1"] : [],
  }
}

export function toCheckResult(output: CheckAnswerOutput): CheckResult {
  return { forms: output.forms, auxiliary: output.auxiliary, perfect: output.perfect }
}

/** Plain-text summary for the model (English: it is read by the model, not shown to the user). */
export function summarize(answered: number, perfect: number, mistakes: FullVerb[]): string {
  const lines = [`ZoZin practice session: ${perfect} of ${answered} verbs fully correct.`]
  if (mistakes.length) {
    lines.push("Verbs with mistakes (correct forms):")
    for (const v of mistakes) {
      lines.push(`- ${v.infinitive}: ${v.pastSingular} – ${v.pastPlural} – ${v.perfectTense || v.pastParticiple}`)
    }
    lines.push(`The user can save these mistakes on the website to practise later: ${mistakesUrl(mistakes.map(v => v.id))}`)
  }
  return lines.join("\n")
}
