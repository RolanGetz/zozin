import { searchKey } from "./search"
import type { Verb } from "./verb"

/**
 * One public page per infinitive (/werkwoord/<slug>). Homonyms such as zweren (een eed / etteren)
 * share a page; vóórkomen and voorkómen too, because the address has no accents.
 */
export type VerbPage = {
  slug: string
  /** All entries with this infinitive, in data order. */
  verbs: readonly Verb[]
}

/** "vóórkomen" -> "voorkomen": lowercase, no accents, only a–z and "-". */
export function verbSlug(infinitive: string): string {
  return searchKey(infinitive)
    .replace(/[^a-z]+/g, "-")
    .replace(/^-|-$/g, "")
}

/** Groups verbs by slug, sorted alphabetically (Dutch collation). */
export function buildVerbPages(verbs: readonly Verb[]): VerbPage[] {
  const bySlug = new Map<string, Verb[]>()
  for (const verb of verbs) {
    const slug = verbSlug(verb.infinitive)
    const group = bySlug.get(slug)
    if (group) group.push(verb)
    else bySlug.set(slug, [verb])
  }
  return [...bySlug]
    .map(([slug, group]) => ({ slug, verbs: group }))
    .sort((a, b) => a.slug.localeCompare(b.slug, "nl"))
}

// Longest first, so "ieu" wins over "ie" and "ee" over "e".
const VOWEL_GROUPS = /ieu|eeu|aai|ooi|oei|aa|ee|oo|uu|ie|oe|eu|ij|ei|ui|ou|au|a|e|i|o|u|y/g

/** The vowel group of the last syllable, e.g. "zwom" -> "o", "gaan" -> "aa". */
function lastVowel(word: string): string | null {
  return word.match(VOWEL_GROUPS)?.at(-1) ?? null
}

/**
 * Infinitive or participle without its ending: "zwemmen" -> "zwemm", "doen" -> "doe" (the "e" of
 * "oe" stays), "gaan" -> "gaa", "gezegd" -> "gezeg", "gebracht" -> "gebrach".
 */
function stemOf(word: string): string {
  // "draaien": the "i" belongs to "aai", so "-en" is the ending (unlike "zien", where it is "ie" + "n").
  if (/[^aeiouy]en$|(aai|ooi|oei)en$/.test(word)) return word.slice(0, -2)
  if (/[aeiouy]n$/.test(word)) return word.slice(0, -1)
  if (/[^aeiouy][dt]$/.test(word)) return word.slice(0, -1)
  return word
}

/**
 * Past tense without a weak ending: mixed verbs such as bakken have a weak past ("bakte",
 * "braadde"), and the "e" of "-te/-de" is not the stem vowel. Strong pasts never end in "-de/-te".
 */
const pastStemOf = (word: string): string => word.replace(/(dd|tt|d|t)e$/, "")

/**
 * Vowel of the stem. A single a/e/o/u before one consonant and "-en" is an open syllable and
 * sounds long, so it is written double: "komen" -> "oo", "gereden" -> "ee",
 * but "zwemmen" -> "e" and "gezwommen" -> "o".
 */
function stemVowel(word: string): string | null {
  const open = word.match(/(?:^|[^aeiouy])([aeou])[^aeiouy]en$/)?.[1]
  if (open) return open.repeat(2)
  return lastVowel(stemOf(word))
}

/** "vroor/vroos" -> "vroor" (split with a limit always returns one part, so no fallback is needed). */
const firstAlternative = (form: string): string => form.split("/", 1).join("").trim()

/** "kwam aan" -> "kwam" */
const firstWord = (form: string): string => form.split(" ", 1).join("")

/**
 * Vowel change of a strong verb: infinitive – past tense – past participle, e.g. "e – o – o"
 * for zwemmen (zwom, gezwommen) or "ij – ee – ee" for rijden. Taken from the last syllable of the
 * stem, so a prefix does not matter: aankomen (kwam aan, aangekomen) is "oo – a – oo" like komen.
 * Returns null when a form is missing (zullen has no participle).
 */
export function vowelPattern(verb: Verb): string | null {
  const infinitive = verb.infinitive.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "")
  // Separable verbs put the particle after the past tense ("kwam aan"): the verb is the first word.
  const past = firstWord(firstAlternative(verb.pastSingular))
  const participle = firstAlternative(verb.pastParticiple)
  if (!past || !participle) return null

  const vowels = [stemVowel(infinitive), lastVowel(pastStemOf(past)), stemVowel(participle)]
  return vowels.every(Boolean) ? vowels.join(" – ") : null
}

/**
 * False for mixed verbs whose vowel stays the same (bakken – bakte – gebakken: "a – a – a");
 * they are irregular in another way, so the page must not say "only the vowel changes".
 */
export function vowelChanges(pattern: string): boolean {
  return new Set(pattern.split(" – ")).size > 1
}

/** A word split around the vowel that changes, so the page can highlight it: zw[e]mmen. */
export type MarkedWord = { before: string; vowel: string; after: string }

/** Same letters without accents, so indexes still point into the original word ("vóórkomen"). */
const plainLetters = (word: string): string =>
  [...word].map(char => char.normalize("NFD").charAt(0)).join("").toLowerCase()

/** Marks the last vowel group inside the first `stemLength` letters of `word`. */
function markVowel(word: string, stemLength: number): MarkedWord | null {
  const stem = plainLetters(word).slice(0, stemLength)
  const last = [...stem.matchAll(VOWEL_GROUPS)].at(-1)
  if (!last) return null
  const start = last.index
  const end = start + last[0].length
  return { before: word.slice(0, start), vowel: word.slice(start, end), after: word.slice(end) }
}

/**
 * The three forms of `vowelPattern` with the changing vowel marked: zw[e]mmen → zw[o]m → gezw[o]mmen.
 * Uses the first alternative; a separable verb keeps its particle ("k[w]am aan" marks "a" in kwam).
 * Returns null when a form is missing.
 */
export function markedForms(verb: Verb): [MarkedWord, MarkedWord, MarkedWord] | null {
  const past = firstAlternative(verb.pastSingular)
  const participle = firstAlternative(verb.pastParticiple)
  if (!past || !participle) return null

  const infinitive = markVowel(verb.infinitive, stemOf(plainLetters(verb.infinitive)).length)
  const marked = markVowel(past, pastStemOf(firstWord(past)).length)
  const deelwoord = markVowel(participle, stemOf(participle).length)
  return infinitive && marked && deelwoord ? [infinitive, marked, deelwoord] : null
}

/** The page's own pattern: the first entry that has one (homonyms usually share it). */
export function pagePattern(page: VerbPage): string | null {
  for (const verb of page.verbs) {
    const pattern = vowelPattern(verb)
    if (pattern) return pattern
  }
  return null
}

/**
 * Other pages with the same vowel change, to remember as a group (zwemmen, trekken, treffen…).
 * B1 verbs first, then shorter words, which puts base verbs (komen) before compounds (opkomen).
 */
export function similarPages(page: VerbPage, pages: readonly VerbPage[], limit = 8): VerbPage[] {
  const pattern = pagePattern(page)
  return pattern ? pagesWithPattern(pattern, pages, page.slug, limit) : []
}

/**
 * Pages with this vowel change except `excludeSlug`, ordered like `similarPages`. The trainer uses
 * it with one verb's own pattern, which matters for homonyms (zweren: zwoer or zwoor).
 */
export function pagesWithPattern(
  pattern: string,
  pages: readonly VerbPage[],
  excludeSlug: string,
  limit = 8
): VerbPage[] {
  return pages
    .filter(p => p.slug !== excludeSlug && pagePattern(p) === pattern)
    .sort(byRelevance)
    .slice(0, limit)
}

/** True when one of the meanings on the page is a B1 verb. */
export const isB1Page = (p: VerbPage): boolean => p.verbs.some(v => v.levels.includes("B1"))

/** B1 first, then shorter words (komen before opkomen), then alphabetical. */
function byRelevance(a: VerbPage, b: VerbPage): number {
  return (
    Number(isB1Page(b)) - Number(isB1Page(a)) ||
    a.slug.length - b.slug.length ||
    a.slug.localeCompare(b.slug, "nl")
  )
}

/** All pages that share one vowel change, e.g. "ij – ee – ee": rijden, blijven, schrijven… */
export type VowelGroup = {
  pattern: string
  /** Anchor on /klinkerwisseling: "ij – ee – ee" -> "ij-ee-ee". */
  id: string
  changes: boolean
  /** Ordered like `similarPages`, so the first page is the best example. */
  pages: VerbPage[]
}

/** "ij – ee – ee" -> "ij-ee-ee" */
export const patternId = (pattern: string): string => pattern.split(" – ").join("-")

/**
 * Groups pages by vowel change for the overview page: largest group first, equal sizes
 * alphabetically. Pages without a pattern (zullen) are left out.
 */
export function vowelGroups(pages: readonly VerbPage[]): VowelGroup[] {
  const byPattern = new Map<string, VerbPage[]>()
  for (const page of pages) {
    const pattern = pagePattern(page)
    if (!pattern) continue
    const group = byPattern.get(pattern)
    if (group) group.push(page)
    else byPattern.set(pattern, [page])
  }
  return [...byPattern]
    .map(([pattern, group]) => ({
      pattern,
      id: patternId(pattern),
      changes: vowelChanges(pattern),
      pages: group.sort(byRelevance),
    }))
    .sort((a, b) => b.pages.length - a.pages.length || a.pattern.localeCompare(b.pattern, "nl"))
}

/** Previous and next page in alphabetical order, for browsing. */
export function neighbourPages(
  page: VerbPage,
  pages: readonly VerbPage[]
): { previous?: VerbPage; next?: VerbPage } {
  const index = pages.findIndex(p => p.slug === page.slug)
  if (index === -1) return {}
  return { previous: pages[index - 1], next: pages[index + 1] }
}
