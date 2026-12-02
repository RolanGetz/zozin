import { describe, expect, it } from "vitest"
import { buildVerbPages } from "@/core/verb-page"
import { makeVerb } from "@/core/test-verbs"
import { auxiliarySentence, pageAnswer, pageDescription, pageName, pageTitle } from "./verb-page-text"

const zwemmen = makeVerb({
  id: "zwemmen",
  infinitive: "zwemmen",
  pastSingular: "zwom",
  pastPlural: "zwommen",
  pastParticiple: "gezwommen",
  auxiliary: "both",
  perfectTense: "ik heb/ben gezwommen",
})
const [zwemmenPage] = buildVerbPages([zwemmen])

describe("verb page copy", () => {
  it("answers the search question in the first sentence", () => {
    expect(pageAnswer(zwemmenPage!)).toBe(
      "De verleden tijd (imperfectum) van zwemmen is zwom (enkelvoud) en zwommen (meervoud). Het voltooid deelwoord is gezwommen."
    )
  })

  it("builds title and description from the forms", () => {
    expect(pageTitle(zwemmenPage!)).toBe("Zwemmen: zwom, gezwommen – imperfectum en perfectum")
    expect(pageDescription(zwemmenPage!)).toBe(
      "Verleden tijd (imperfectum): zwom, zwommen. Voltooid deelwoord: gezwommen. Perfectum: ik heb/ben gezwommen. Oefen de sterke werkwoorden gratis met ZoZin."
    )
  })

  it("explains the auxiliary, also for zullen", () => {
    expect(auxiliarySentence(zwemmen)).toBe(
      "Zwemmen kan in de voltooide tijd zowel met hebben als met zijn: ik heb/ben gezwommen."
    )
    expect(auxiliarySentence(makeVerb({ infinitive: "zullen", auxiliary: null }))).toMatch(/^Zullen heeft geen/)
  })

  it("summarises several meanings and uses the plain spelling as name", () => {
    const [page] = buildVerbPages([
      makeVerb({ id: "voorkomen-gebeuren", infinitive: "vóórkomen", hint: "gebeuren", pastSingular: "kwam voor", pastPlural: "kwamen voor", pastParticiple: "voorgekomen" }),
      makeVerb({ id: "voorkomen-verhinderen", infinitive: "voorkómen", hint: "verhinderen", pastSingular: "voorkwam", pastPlural: "voorkwamen", pastParticiple: "voorkomen" }),
    ])
    expect(pageName(page!)).toBe("voorkomen")
    expect(pageAnswer(page!)).toBe(
      "Voorkomen heeft twee betekenissen met eigen vormen. Gebeuren: kwam voor, kwamen voor, voorgekomen; verhinderen: voorkwam, voorkwamen, voorkomen."
    )
    expect(pageTitle(page!)).toBe("Voorkomen: kwam voor, voorkwam, voorgekomen, voorkomen – imperfectum en perfectum")
  })

  it("uses hebben, zijn or neither", () => {
    expect(auxiliarySentence(makeVerb({ infinitive: "lopen", auxiliary: "hebben", perfectTense: "ik heb gelopen" }))).toBe(
      "Lopen krijgt in de voltooide tijd het hulpwerkwoord hebben: ik heb gelopen."
    )
    expect(auxiliarySentence(makeVerb({ infinitive: "gaan", auxiliary: "zijn", perfectTense: "ik ben gegaan" }))).toBe(
      "Gaan krijgt in de voltooide tijd het hulpwerkwoord zijn: ik ben gegaan."
    )
  })

  it("handles zullen, which has no participle", () => {
    const [page] = buildVerbPages([
      makeVerb({ id: "zullen", infinitive: "zullen", pastSingular: "zou", pastPlural: "zouden", pastParticiple: "", auxiliary: null, perfectTense: "" }),
    ])
    expect(pageAnswer(page!)).toBe("De verleden tijd (imperfectum) van zullen is zou (enkelvoud) en zouden (meervoud). Zullen heeft geen voltooid deelwoord.")
    expect(pageDescription(page!)).toBe(
      "Verleden tijd (imperfectum): zou, zouden. Voltooid deelwoord: —. Zullen heeft geen voltooid deelwoord en dus geen voltooide tijd met hebben of zijn. Oefen de sterke werkwoorden gratis met ZoZin."
    )
  })

  it("describes pages with several meanings and counts beyond four", () => {
    const meanings = ["a", "b", "c", "d", "e"].map(h => makeVerb({ id: `lopen-${h}`, hint: h }))
    const [page] = buildVerbPages(meanings)
    expect(pageAnswer(page!)).toMatch(/^Lopen heeft 5 betekenissen met eigen vormen\. A: liep/)
    expect(pageDescription(page!)).toMatch(/Oefen de sterke werkwoorden gratis met ZoZin\.$/)
  })
})
