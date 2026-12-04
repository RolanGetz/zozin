import { describe, expect, it } from "vitest"
import { buildVerbPages, vowelGroups } from "@/core/verb-page"
import { makeVerb } from "@/core/test-verbs"
import { isRow, isUnique, overviewAnswer, overviewDescription, verbCount } from "./vowel-groups-text"

const groups = vowelGroups(
  buildVerbPages([
    makeVerb({ id: "rijden", infinitive: "rijden", pastSingular: "reed", pastParticiple: "gereden", levels: ["B1"] }),
    makeVerb({ id: "blijven", infinitive: "blijven", pastSingular: "bleef", pastParticiple: "gebleven", levels: ["B1"] }),
    makeVerb({ id: "kijken", infinitive: "kijken", pastSingular: "keek", pastParticiple: "gekeken" }),
    makeVerb({ id: "zwemmen", infinitive: "zwemmen", pastSingular: "zwom", pastParticiple: "gezwommen" }),
    makeVerb({ id: "trekken", infinitive: "trekken", pastSingular: "trok", pastParticiple: "getrokken" }),
    makeVerb({ id: "doen", infinitive: "doen", pastSingular: "deed", pastParticiple: "gedaan" }),
    makeVerb({ id: "bakken", infinitive: "bakken", pastSingular: "bakte", pastParticiple: "gebakken" }),
  ])
)

describe("klinkerwisseling copy", () => {
  it("explains the rows and names the largest one", () => {
    expect(overviewAnswer(groups)).toContain(
      "Hier staan 5 werkwoorden in 2 rijtjes; het grootste is ij – ee – ee (rijden, blijven, kijken…) met 3 werkwoorden."
    )
  })

  it("only explains when there is no row with a change", () => {
    expect(overviewAnswer([])).not.toContain("Hier staan")
  })

  it("lists the largest rows in the description, without rows that keep the vowel", () => {
    expect(overviewDescription(groups)).toBe(
      "Sterke werkwoorden per klinkerwisseling: ij – ee – ee (rijden, blijven), e – o – o (trekken, zwemmen) en meer. Leer ze per rijtje en oefen gratis met ZoZin."
    )
  })

  it("tells rows from verbs with a vowel change of their own", () => {
    expect(groups.filter(isRow).map(g => g.id)).toEqual(["ij-ee-ee", "e-o-o"])
    expect(groups.filter(isUnique).map(g => g.id)).toEqual(["oe-ee-aa"])
  })

  it("counts verbs in Dutch", () => {
    expect(verbCount(1)).toBe("1 werkwoord")
    expect(verbCount(46)).toBe("46 werkwoorden")
  })
})
