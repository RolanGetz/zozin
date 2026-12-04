import { describe, expect, it } from "vitest"
import { alternatives } from "@/core/answer"
import { searchKey } from "@/core/search"
import { getVerb, getVerbs, parseVerbs, verbs } from "./verb-repository"
import legacyIndex from "./legacy-index.json"

const valid = {
  id: "lopen",
  infinitive: "lopen",
  pastSingular: "liep",
  pastPlural: "liepen",
  pastParticiple: "gelopen",
  auxiliary: "both",
  perfectTense: "ik heb/ben gelopen",
  levels: ["B1"],
}

describe("parseVerbs", () => {
  it("parses valid entries", () => {
    expect(parseVerbs([valid])).toEqual([valid])
  })

  it("keeps an optional hint", () => {
    expect(parseVerbs([{ ...valid, hint: "te voet gaan" }])[0]?.hint).toBe("te voet gaan")
  })

  it.each([
    ["not an array", { verbs: [] }],
    ["a missing field", [{ ...valid, pastPlural: undefined }]],
    ["a non-string form", [{ ...valid, pastSingular: 1 }]],
    ["an unknown auxiliary", [{ ...valid, auxiliary: "worden" }]],
    ["an unknown level", [{ ...valid, levels: ["C2"] }]],
    ["duplicate ids", [valid, valid]],
  ])("rejects %s", (_name, input) => {
    expect(() => parseVerbs(input)).toThrow()
  })
})

describe("repository lookups", () => {
  it("finds verbs by id and skips unknown ids", () => {
    expect(getVerb("zijn")?.pastSingular).toBe("was")
    expect(getVerbs(["zijn", "bestaat-niet", "gaan"]).map(v => v.id)).toEqual(["zijn", "gaan"])
  })
})

/** Guards against typos when someone edits verbs.json. */
describe("verbs.json integrity", () => {
  it.each(verbs.map(v => [v.id, v] as const))("%s", (_id, verb) => {
    for (const form of [verb.infinitive, verb.pastSingular, verb.pastPlural, verb.pastParticiple, verb.perfectTense]) {
      expect(form, "no stray whitespace").toBe(form.trim().replace(/\s+/g, " "))
      expect(form, "lowercase").toBe(form.toLowerCase())
    }
    // Alternatives must be separated by "/", never by a space: "zwoor zweerde" was a real bug.
    // A space is only allowed before a separable particle: "kwam aan" for "aankomen".
    for (const form of [verb.pastSingular, verb.pastPlural]) {
      for (const alt of alternatives(form)) {
        const [, particle, ...extra] = alt.split(" ")
        expect(extra, `"${form}" has too many words`).toEqual([])
        if (particle) expect(searchKey(verb.infinitive).startsWith(particle), `"${alt}" looks like two forms`).toBe(true)
      }
    }
    expect(verb.pastParticiple, "participle is one word").not.toContain(" ")

    if (verb.auxiliary === null) {
      expect(verb.perfectTense).toBe("")
      return
    }
    const [, aux = "", ...rest] = verb.perfectTense.split(" ")
    const expectedAux = { hebben: ["heb", "heeft"], zijn: ["ben", "is"], both: ["heb/ben", "heeft/is"] }[verb.auxiliary]
    expect(expectedAux, "perfect tense matches the auxiliary").toContain(aux)
    expect(alternatives(verb.pastParticiple), "perfect tense uses the participle").toContain(rest.join(" "))
  })

  it("has unique ids and at least one B1 verb", () => {
    expect(new Set(verbs.map(v => v.id)).size).toBe(verbs.length)
    expect(verbs.some(v => v.levels.includes("B1"))).toBe(true)
  })

  it("homonyms carry a hint to tell them apart", () => {
    const key = searchKey
    const counts = new Map<string, number>()
    for (const v of verbs) counts.set(key(v.infinitive), (counts.get(key(v.infinitive)) ?? 0) + 1)
    const homonyms = verbs.filter(v => (counts.get(key(v.infinitive)) ?? 0) > 1)
    expect(homonyms.length).toBeGreaterThan(0)
    for (const v of homonyms) expect(v.hint, `${v.id} needs a hint`).toBeTruthy()
  })

  // Positions in the legacy index must never change. Verbs removed from the list since
  // (weak verbs, 4.12.2026) stay in it; old saved progress just skips them.
  const REMOVED = new Set(["omdraaien", "omkeren"])

  it("every legacy index points to an existing verb or a removed one", () => {
    for (const id of legacyIndex) expect(REMOVED.has(id) || getVerb(id) !== undefined, id).toBe(true)
    for (const id of REMOVED) expect(getVerb(id), id).toBeUndefined()
  })

  it("skips removed verbs in saved ids", () => {
    expect(getVerbs(["omdraaien", "lopen"]).map(v => v.id)).toEqual(["lopen"])
  })
})
