import { describe, expect, it } from "vitest"
import { matchesQuery, searchKey } from "./search"
import { makeVerb } from "./test-verbs"

describe("searchKey", () => {
  it("lowercases and strips diacritics", () => {
    expect(searchKey("Vóórkomen")).toBe("voorkomen")
  })
})

describe("matchesQuery", () => {
  const verb = makeVerb({ id: "voldoen", infinitive: "voldóen", pastSingular: "voldeed", hint: "tevredenstellen" })

  it("matches everything for an empty query", () => {
    expect(matchesQuery(verb, "  ")).toBe(true)
  })

  it("finds accented infinitives without typing the accent", () => {
    expect(matchesQuery(verb, "voldoen")).toBe(true)
  })

  it("searches the other forms and the hint", () => {
    expect(matchesQuery(verb, "voldeed")).toBe(true)
    expect(matchesQuery(verb, "tevreden")).toBe(true)
  })

  it("does not match unrelated text", () => {
    expect(matchesQuery(verb, "zwemmen")).toBe(false)
  })
})
