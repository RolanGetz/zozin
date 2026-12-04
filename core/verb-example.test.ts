import { describe, expect, it } from "vitest"
import { markPastForm, usesPastForm } from "./verb-example"

const marked = (sentence: string, past: string) =>
  markPastForm(sentence, past)
    .map(p => (p.form ? `[${p.text}]` : p.text))
    .join("")

describe("markPastForm", () => {
  it("marks a simple past form", () => {
    expect(marked("Lies bakte een taart.", "bakte")).toBe("Lies [bakte] een taart.")
  })

  it("marks the particle of a separable verb at the end", () => {
    expect(marked("Tom deed zijn jas aan.", "deed aan")).toBe("Tom [deed] zijn jas [aan].")
    expect(marked("Sara kwam om acht uur aan.", "kwam aan")).toBe("Sara [kwam] om acht uur [aan].")
  })

  it("uses the first alternative and ignores case", () => {
    expect(marked("Bakte Lies een taart?", "bakte/bakten")).toBe("[Bakte] Lies een taart?")
  })

  it("marks the last particle after the verb, not an earlier word", () => {
    expect(marked("Aan tafel deed hij de lamp aan.", "deed aan")).toBe("Aan tafel [deed] hij de lamp [aan].")
  })

  it("returns the plain sentence when the form is missing", () => {
    expect(markPastForm("Lies bakt een taart.", "bakte")).toEqual([{ text: "Lies bakt een taart.", form: false }])
  })
})

describe("usesPastForm", () => {
  it("needs every word of the form", () => {
    expect(usesPastForm("Tom deed zijn jas aan.", "deed aan")).toBe(true)
    expect(usesPastForm("Tom deed zijn jas uit.", "deed aan")).toBe(false)
    expect(usesPastForm("Lies bakt een taart.", "bakte")).toBe(false)
  })
})
