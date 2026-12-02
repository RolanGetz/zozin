import { describe, expect, it } from "vitest"
import { buildVerbPages, markedForms, pagePattern, vowelPattern } from "@/core/verb-page"
import { verbs } from "./verb-repository"
import reviewedPatterns from "./vowel-patterns.json"

describe("verb pages built from verbs.json", () => {
  const pages = buildVerbPages(verbs)

  it("covers every verb exactly once", () => {
    expect(pages.flatMap(p => p.verbs).length).toBe(verbs.length)
  })

  it("has valid, unique addresses", () => {
    for (const page of pages) expect(page.slug).toMatch(/^[a-z]+(-[a-z]+)*$/)
    expect(new Set(pages.map(p => p.slug)).size).toBe(pages.length)
  })

  it("tells meanings apart on shared pages", () => {
    for (const page of pages.filter(p => p.verbs.length > 1)) {
      for (const verb of page.verbs) expect(verb.hint, verb.id).toBeTruthy()
    }
  })

  it("finds a vowel change for every page except zullen", () => {
    const missing = pages.filter(p => !pagePattern(p)).map(p => p.slug)
    expect(missing).toEqual(["zullen"])
  })

  it("can highlight the changing vowel for every verb except zullen", () => {
    const missing = verbs.filter(v => !markedForms(v)).map(v => v.id)
    expect(missing).toEqual(["zullen"])
  })

  // vowel-patterns.json holds the vowel change of every verb, checked by hand against the grammar
  // (2.12.2026). The rule in core/verb-page.ts is a heuristic: this keeps it honest for all 282
  // verbs, and a new verb in verbs.json fails here until its pattern is reviewed and added.
  it("matches the reviewed vowel change of every verb", () => {
    const reviewed: Record<string, string | null> = reviewedPatterns
    expect(Object.keys(reviewed).sort()).toEqual(verbs.map(v => v.id).sort())
    for (const verb of verbs) expect(vowelPattern(verb), verb.id).toBe(reviewed[verb.id])
  })
})
