import { describe, expect, it } from "vitest"
import { checkAnswer, listVerbs, lookupVerb, startPractice, ToolInputError } from "./tools"

describe("start_practice", () => {
  it("returns 10 cards by default and never leaks the answers", () => {
    const { total, cards } = startPractice({})
    expect(total).toBe(10)
    const json = JSON.stringify(cards)
    expect(json).not.toMatch(/pastSingular"\s*:\s*"/)
    expect(Object.keys(cards[0]!).sort()).toEqual(
      expect.arrayContaining(["auxiliaryOptions", "b1", "emptyForms", "id", "infinitive"])
    )
  })

  it("filters B1 and respects count", () => {
    const { cards } = startPractice({ level: "B1", count: 5 })
    expect(cards).toHaveLength(5)
    expect(cards.every(c => c.b1)).toBe(true)
  })

  it("uses explicit verb ids in alphabetical order, without duplicates", () => {
    const { cards } = startPractice({ verbIds: ["zijn", "gaan", "zijn"], order: "alphabetical" })
    expect(cards.map(c => c.id)).toEqual(["gaan", "zijn"])
  })

  it("marks forms that do not exist and the special auxiliary of zullen", () => {
    const [zullen] = startPractice({ verbIds: ["zullen"] }).cards
    expect(zullen).toMatchObject({ emptyForms: ["pastParticiple"], auxiliaryOptions: ["none"] })
  })

  it("flags forms with several spellings without revealing them", () => {
    const [vriezen] = startPractice({ verbIds: ["vriezen"] }).cards
    expect(vriezen?.multipleForms).toEqual(["pastSingular", "pastPlural", "pastParticiple"])
    expect(JSON.stringify(vriezen)).not.toContain("vroor")
  })

  it("includes the meaning hint for homonyms", () => {
    const [card] = startPractice({ verbIds: ["zweren-eed"] }).cards
    expect(card?.hint).toBe("een eed afleggen")
  })

  it("rejects unknown ids and out-of-range counts", () => {
    expect(() => startPractice({ verbIds: ["bestaat-niet"] })).toThrow(ToolInputError)
    expect(() => startPractice({ count: 0 })).toThrow()
    expect(() => startPractice({ count: 51 })).toThrow()
  })
})

describe("check_answer", () => {
  it("accepts a correct answer and returns the verb's forms", () => {
    const result = checkAnswer({
      verbId: "lopen",
      pastSingular: "Liep",
      pastPlural: "liepen",
      pastParticiple: "gelopen",
      auxiliary: "both",
    })
    expect(result.perfect).toBe(true)
    expect(result.verb.perfectTense).toBe("ik heb/ben gelopen")
  })

  it("reports wrong forms with the accepted spellings", () => {
    const result = checkAnswer({
      verbId: "vriezen",
      pastSingular: "vroos",
      pastPlural: "vriesden",
      pastParticiple: "gevroren",
      auxiliary: "hebben",
    })
    expect(result.forms.pastSingular.correct).toBe(true)
    expect(result.forms.pastPlural).toEqual({ correct: false, accepted: ["vroren", "vrozen"] })
    expect(result.auxiliary).toMatchObject({ correct: true, partial: true })
    expect(result.perfect).toBe(false)
  })

  it("rejects unknown verbs and invalid auxiliaries", () => {
    const base = { pastSingular: "", pastPlural: "", pastParticiple: "" }
    expect(() => checkAnswer({ ...base, verbId: "nope", auxiliary: "hebben" })).toThrow(ToolInputError)
    // @ts-expect-error invalid on purpose
    expect(() => checkAnswer({ ...base, verbId: "lopen", auxiliary: "worden" })).toThrow()
  })
})

describe("get_verb", () => {
  it("finds a verb by infinitive, ignoring case and accents", () => {
    const { exact, verbs } = lookupVerb({ infinitive: "Voldoen" })
    expect(exact).toBe(true)
    expect(verbs.map(v => v.id).sort()).toEqual(["voldoen", "voldoen-vol"])
  })

  it("returns both meanings of a homonym", () => {
    const { verbs } = lookupVerb({ infinitive: "zweren" })
    expect(verbs.map(v => v.hint)).toEqual(["een eed afleggen", "etteren (van een wond)"])
  })

  it("falls back to searching other forms", () => {
    const { exact, verbs } = lookupVerb({ infinitive: "zwom" })
    expect(exact).toBe(false)
    expect(verbs[0]?.infinitive).toBe("zwemmen")
  })
})

describe("list_verbs", () => {
  it("lists B1 verbs with ids", () => {
    const { total, verbs } = listVerbs({ level: "B1", limit: 3 })
    expect(total).toBeGreaterThan(50)
    expect(verbs).toHaveLength(3)
    expect(verbs.every(v => v.b1)).toBe(true)
  })

  it("filters by query", () => {
    expect(listVerbs({ query: "komen" }).verbs.map(v => v.id)).toContain("aankomen")
  })
})
