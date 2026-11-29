import { describe, expect, it } from "vitest"
import { alternatives } from "@/core/answer"
import type { PracticeCard } from "@/mcp/contract"
import { checkAnswer, startPractice } from "@/mcp/tools"
import { maskedVerb, mistakesUrl, summarize, toVerb } from "./adapters"

const cardFor = (id: string): PracticeCard => startPractice({ verbIds: [id] }).cards[0]!

describe("maskedVerb", () => {
  it("hides the real forms but keeps their shape", () => {
    const verb = maskedVerb(cardFor("vriezen"))
    expect(JSON.stringify(verb)).not.toMatch(/vroor|vroren|gevroren/)
    expect(alternatives(verb.pastSingular)).toHaveLength(2)
  })

  it("keeps missing forms empty and marks verbs without an auxiliary", () => {
    const zullen = maskedVerb(cardFor("zullen"))
    expect(zullen.pastParticiple).toBe("")
    expect(zullen.auxiliary).toBeNull()
  })

  it("carries the hint and level", () => {
    expect(maskedVerb(cardFor("zweren-eed"))).toMatchObject({ hint: "een eed afleggen", levels: [] })
  })
})

describe("toVerb", () => {
  it("restores the core verb from the check_answer result", () => {
    const { verb } = checkAnswer({ verbId: "zullen", pastSingular: "zou", pastPlural: "zouden", pastParticiple: "", auxiliary: "none" })
    expect(toVerb(verb)).toMatchObject({ id: "zullen", auxiliary: null, pastParticiple: "" })
  })
})

describe("summarize", () => {
  it("lists the mistakes with their correct forms for the model", () => {
    const { verb } = checkAnswer({ verbId: "lopen", pastSingular: "x", pastPlural: "x", pastParticiple: "x", auxiliary: "zijn" })
    const text = summarize(3, 2, [verb])
    expect(text).toContain("2 of 3")
    expect(text).toContain("lopen: liep – liepen – ik heb/ben gelopen")
  })
})

describe("mistakesUrl", () => {
  it("links to the trainer with the ids", () => {
    expect(mistakesUrl(["gaan", "zweren-eed"], "https://example.be")).toBe("https://example.be/oefenen?fouten=gaan%2Czweren-eed")
    expect(mistakesUrl([], "https://example.be")).toBe("https://example.be/oefenen")
  })
})
