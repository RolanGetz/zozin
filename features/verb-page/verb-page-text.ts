import type { Verb } from "@/core/verb"
import type { VerbPage } from "@/core/verb-page"

/**
 * Dutch copy for the verb pages, built only from verbs.json. The first sentence answers the
 * search question directly, so search engines and AI answers can quote it.
 */

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1)

/** "vroor/vroos" -> "vroor of vroos" */
export const spellAlternatives = (form: string): string => form.split("/").join(" of ")

const first = (form: string): string => form.split("/", 1).join("")

const NUMBERS = ["nul", "een", "twee", "drie", "vier"]

/** Heading name: the infinitive, or the plain spelling when meanings differ in accent (voorkomen). */
export function pageName(page: VerbPage): string {
  const spellings = new Set(page.verbs.map(v => v.infinitive))
  const [only] = spellings
  return spellings.size === 1 && only ? only : page.slug
}

/** One meaning in one sentence: "De verleden tijd van zwemmen is zwom (enkelvoud) en …". */
export function answerSentence(verb: Verb): string {
  const past = `De verleden tijd (imperfectum) van ${verb.infinitive} is ${spellAlternatives(verb.pastSingular)} (enkelvoud) en ${spellAlternatives(verb.pastPlural)} (meervoud).`
  const participle = verb.pastParticiple
    ? `Het voltooid deelwoord is ${spellAlternatives(verb.pastParticiple)}.`
    : `${capitalize(verb.infinitive)} heeft geen voltooid deelwoord.`
  return `${past} ${participle}`
}

/** Lead paragraph of the page: the answer, or a short overview when the page has several meanings. */
export function pageAnswer(page: VerbPage): string {
  const verb = page.verbs.length === 1 ? page.verbs[0] : undefined
  if (verb) return answerSentence(verb)
  const name = capitalize(pageName(page))
  const meanings = page.verbs
    .map(v => `${v.hint}: ${[v.pastSingular, v.pastPlural, v.pastParticiple].filter(Boolean).map(spellAlternatives).join(", ")}`)
    .join("; ")
  return `${name} heeft ${NUMBERS[page.verbs.length] ?? page.verbs.length} betekenissen met eigen vormen. ${capitalize(meanings)}.`
}

/** Answer to "hebben of zijn?" for one meaning. */
export function auxiliarySentence(verb: Verb): string {
  const name = capitalize(verb.infinitive)
  switch (verb.auxiliary) {
    case "hebben":
      return `${name} krijgt in de voltooide tijd het hulpwerkwoord hebben: ${verb.perfectTense}.`
    case "zijn":
      return `${name} krijgt in de voltooide tijd het hulpwerkwoord zijn: ${verb.perfectTense}.`
    case "both":
      return `${name} kan in de voltooide tijd zowel met hebben als met zijn: ${verb.perfectTense}.`
    case null:
      return `${name} heeft geen voltooid deelwoord en dus geen voltooide tijd met hebben of zijn.`
  }
}

/** Page title, e.g. "Zwemmen: zwom, gezwommen – imperfectum en perfectum" (forms first, they get cut last). */
export function pageTitle(page: VerbPage): string {
  // Past tenses first, then participles: "zwoer, zwoor, gezworen".
  const forms = [
    ...new Set([...page.verbs.map(v => first(v.pastSingular)), ...page.verbs.map(v => first(v.pastParticiple))]),
  ].filter(Boolean)
  return `${capitalize(pageName(page))}: ${forms.join(", ")} – imperfectum en perfectum`
}

/** Meta description: the forms first, then the auxiliary, then the invitation to practise. */
export function pageDescription(page: VerbPage): string {
  const practise = "Oefen de sterke werkwoorden gratis met ZoZin."
  const verb = page.verbs.length === 1 ? page.verbs[0] : undefined
  if (!verb) return `${pageAnswer(page)} ${practise}`
  const forms = [verb.pastSingular, verb.pastPlural, verb.pastParticiple].filter(Boolean).map(spellAlternatives)
  const auxiliary = verb.perfectTense ? `Perfectum: ${verb.perfectTense}.` : auxiliarySentence(verb)
  return `Verleden tijd (imperfectum): ${forms.slice(0, 2).join(", ")}. Voltooid deelwoord: ${forms[2] ?? "—"}. ${auxiliary} ${practise}`
}
