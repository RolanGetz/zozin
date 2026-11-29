import { describe, expect, it } from "vitest"
import {
  alternatives,
  checkAnswers,
  checkAuxiliary,
  initialAuxiliary,
  isCorrectForm,
  normalizeAnswer,
} from "./answer"
import { makeVerb } from "./test-verbs"

describe("normalizeAnswer", () => {
  it("trims, lowercases and collapses spaces", () => {
    expect(normalizeAnswer("  Kwam   AAN ")).toBe("kwam aan")
  })
})

describe("alternatives", () => {
  it("splits on slashes", () => {
    expect(alternatives("vroor/vroos")).toEqual(["vroor", "vroos"])
  })
  it("returns nothing for a form that does not exist", () => {
    expect(alternatives("")).toEqual([])
  })
})

describe("isCorrectForm", () => {
  it("accepts the exact form regardless of case and spacing", () => {
    expect(isCorrectForm(" Liep ", "liep")).toBe(true)
  })
  it("accepts any of the alternatives", () => {
    expect(isCorrectForm("vroos", "vroor/vroos")).toBe(true)
    expect(isCorrectForm("wou", "wilde/wou")).toBe(true)
  })
  it("rejects a wrong form", () => {
    expect(isCorrectForm("loopte", "liep")).toBe(false)
  })
  it("rejects the joined alternatives typed literally", () => {
    expect(isCorrectForm("vroor/vroos", "vroor/vroos")).toBe(false)
  })
  it("keeps separable particles: the particle is part of the answer", () => {
    expect(isCorrectForm("kwam aan", "kwam aan")).toBe(true)
    expect(isCorrectForm("kwam", "kwam aan")).toBe(false)
  })
  it("treats a missing form as correct only when left empty", () => {
    expect(isCorrectForm("", "")).toBe(true)
    expect(isCorrectForm("gezuld", "")).toBe(false)
  })
})

describe("checkAuxiliary", () => {
  it("requires the exact auxiliary for single-auxiliary verbs", () => {
    const verb = makeVerb({ auxiliary: "zijn" })
    expect(checkAuxiliary(verb, "zijn")).toEqual({ correct: true, expected: "zijn", partial: false })
    expect(checkAuxiliary(verb, "hebben").correct).toBe(false)
    expect(checkAuxiliary(verb, "both").correct).toBe(false)
  })

  it("accepts 'both' fully and a single choice as partial for verbs with both", () => {
    const verb = makeVerb({ auxiliary: "both" })
    expect(checkAuxiliary(verb, "both")).toEqual({ correct: true, expected: "both", partial: false })
    expect(checkAuxiliary(verb, "hebben")).toEqual({ correct: true, expected: "both", partial: true })
    expect(checkAuxiliary(verb, "zijn")).toEqual({ correct: true, expected: "both", partial: true })
  })

  it("expects 'none' for verbs without a perfect tense", () => {
    const zullen = makeVerb({ auxiliary: null })
    expect(checkAuxiliary(zullen, "none").correct).toBe(true)
    expect(checkAuxiliary(zullen, "hebben").correct).toBe(false)
  })
})

describe("checkAnswers", () => {
  const verb = makeVerb({ auxiliary: "both", perfectTense: "ik heb/ben gelopen" })

  it("is perfect when every form and the auxiliary are right", () => {
    const result = checkAnswers(verb, { pastSingular: "liep", pastPlural: "liepen", pastParticiple: "gelopen" }, "zijn")
    expect(result.perfect).toBe(true)
    expect(result.auxiliary.partial).toBe(true)
  })

  it("reports each form separately with the accepted spellings", () => {
    const result = checkAnswers(verb, { pastSingular: "liep", pastPlural: "liepte", pastParticiple: "" }, "both")
    expect(result.forms.pastSingular).toEqual({ correct: true, accepted: ["liep"] })
    expect(result.forms.pastPlural).toEqual({ correct: false, accepted: ["liepen"] })
    expect(result.forms.pastParticiple.correct).toBe(false)
    expect(result.perfect).toBe(false)
  })

  it("is not perfect when only the auxiliary is wrong", () => {
    const zijnVerb = makeVerb({ auxiliary: "zijn" })
    const result = checkAnswers(zijnVerb, { pastSingular: "liep", pastPlural: "liepen", pastParticiple: "gelopen" }, "hebben")
    expect(result.perfect).toBe(false)
  })

  it("handles zullen, which has no participle", () => {
    const zullen = makeVerb({ id: "zullen", pastSingular: "zou", pastPlural: "zouden", pastParticiple: "", auxiliary: null })
    const result = checkAnswers(zullen, { pastSingular: "zou", pastPlural: "zouden", pastParticiple: "" }, "none")
    expect(result.perfect).toBe(true)
  })
})

describe("initialAuxiliary", () => {
  it("preselects nothing, except none for zullen", () => {
    expect(initialAuxiliary(makeVerb({ auxiliary: "zijn" }))).toBeNull()
    expect(initialAuxiliary(makeVerb({ auxiliary: "hebben" }))).toBeNull()
    expect(initialAuxiliary(makeVerb({ auxiliary: null }))).toBe("none")
  })
})
