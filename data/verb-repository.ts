import type { Auxiliary, Level, Verb } from "@/core/verb"
import { buildVerbPages, type VerbPage } from "@/core/verb-page"
import rawVerbs from "./verbs.json"

const AUXILIARIES: readonly Auxiliary[] = ["hebben", "zijn", "both"]
const LEVELS: readonly Level[] = ["B1"]

const isRecord = (value: unknown): value is Record<string, unknown> =>
  typeof value === "object" && value !== null && !Array.isArray(value)

function str(entry: Record<string, unknown>, key: string, where: string): string {
  const value = entry[key]
  if (typeof value !== "string") throw new Error(`${where}: "${key}" must be a string`)
  return value
}

/**
 * Turns untrusted JSON into domain objects, failing loudly on bad data so a broken
 * edit of verbs.json fails the build instead of silently breaking the trainer.
 */
export function parseVerbs(raw: unknown): Verb[] {
  if (!Array.isArray(raw)) throw new Error("verbs.json must contain an array")
  const ids = new Set<string>()

  return raw.map((entry: unknown, index): Verb => {
    const where = `verbs.json[${index}]`
    if (!isRecord(entry)) throw new Error(`${where} must be an object`)

    const id = str(entry, "id", where)
    if (ids.has(id)) throw new Error(`${where}: duplicate id "${id}"`)
    ids.add(id)

    const auxiliary = entry.auxiliary
    if (auxiliary !== null && !AUXILIARIES.includes(auxiliary as Auxiliary)) {
      throw new Error(`${where}: invalid auxiliary ${JSON.stringify(auxiliary)}`)
    }

    const levels = entry.levels
    if (!Array.isArray(levels) || !levels.every(l => LEVELS.includes(l as Level))) {
      throw new Error(`${where}: invalid levels`)
    }

    const hint = entry.hint
    if (hint !== undefined && typeof hint !== "string") throw new Error(`${where}: "hint" must be a string`)

    return {
      id,
      infinitive: str(entry, "infinitive", where),
      ...(hint ? { hint } : {}),
      pastSingular: str(entry, "pastSingular", where),
      pastPlural: str(entry, "pastPlural", where),
      pastParticiple: str(entry, "pastParticiple", where),
      auxiliary: auxiliary as Auxiliary | null,
      perfectTense: str(entry, "perfectTense", where),
      levels: levels as Level[],
    }
  })
}

export const verbs: readonly Verb[] = parseVerbs(rawVerbs)

const byId = new Map(verbs.map(v => [v.id, v]))

export function getVerb(id: string): Verb | undefined {
  return byId.get(id)
}

export function getVerbs(ids: Iterable<string>): Verb[] {
  return [...ids].map(getVerb).filter((v): v is Verb => v !== undefined)
}

/** One page per infinitive for /werkwoord/<slug>, alphabetical. */
export const verbPages: readonly VerbPage[] = buildVerbPages(verbs)

const pageBySlug = new Map(verbPages.map(p => [p.slug, p]))

export function getVerbPage(slug: string): VerbPage | undefined {
  return pageBySlug.get(slug)
}
