import { describe, expect, it } from "vitest"
import { makeVerb } from "./test-verbs"
import {
  buildVerbPages,
  markedForms,
  neighbourPages,
  pagePattern,
  pagesWithPattern,
  patternId,
  vowelGroups,
  similarPages,
  verbSlug,
  vowelChanges,
  vowelPattern,
  type MarkedWord,
} from "./verb-page"

describe("verbSlug", () => {
  it("drops accents and keeps lowercase letters", () => {
    expect(verbSlug("vóórkomen")).toBe("voorkomen")
    expect(verbSlug("voldóen")).toBe("voldoen")
    expect(verbSlug("Zwemmen")).toBe("zwemmen")
  })
})

describe("buildVerbPages", () => {
  it("puts homonyms and accented spellings on one page, sorted alphabetically", () => {
    const pages = buildVerbPages([
      makeVerb({ id: "zweren-eed", infinitive: "zweren" }),
      makeVerb({ id: "lopen" }),
      makeVerb({ id: "voorkomen-gebeuren", infinitive: "vóórkomen" }),
      makeVerb({ id: "zweren-etteren", infinitive: "zweren" }),
      makeVerb({ id: "voorkomen-verhinderen", infinitive: "voorkómen" }),
    ])
    expect(pages.map(p => [p.slug, p.verbs.map(v => v.id)])).toEqual([
      ["lopen", ["lopen"]],
      ["voorkomen", ["voorkomen-gebeuren", "voorkomen-verhinderen"]],
      ["zweren", ["zweren-eed", "zweren-etteren"]],
    ])
  })
})

describe("vowelPattern", () => {
  const pattern = (infinitive: string, pastSingular: string, pastParticiple: string) =>
    vowelPattern(makeVerb({ infinitive, pastSingular, pastParticiple }))

  it("reads short and long vowels", () => {
    expect(pattern("zwemmen", "zwom", "gezwommen")).toBe("e – o – o")
    expect(pattern("rijden", "reed", "gereden")).toBe("ij – ee – ee")
    expect(pattern("komen", "kwam", "gekomen")).toBe("oo – a – oo")
  })

  it("ignores the prefix and the particle of separable verbs", () => {
    expect(pattern("aankomen", "kwam aan", "aangekomen")).toBe("oo – a – oo")
  })

  it("uses the first alternative and handles -d/-t participles", () => {
    expect(pattern("vriezen", "vroor/vroos", "gevroren/gevrozen")).toBe("ie – oo – oo")
    expect(pattern("brengen", "bracht", "gebracht")).toBe("e – a – a")
  })

  it("keeps the whole vowel of -oen, -ien and -aaien verbs", () => {
    expect(pattern("doen", "deed", "gedaan")).toBe("oe – ee – aa")
    expect(pattern("zien", "zag", "gezien")).toBe("ie – a – ie")
    expect(pattern("draaien", "draaide", "gedraaid")).toBe("aai – aai – aai")
  })

  it("reads the stem of a weak past, not its -te/-de ending", () => {
    expect(pattern("bakken", "bakte", "gebakken")).toBe("a – a – a")
    expect(pattern("braden", "braadde", "gebraden")).toBe("aa – aa – aa")
  })

  it("returns null when a form is missing or has no vowel", () => {
    expect(pattern("zullen", "zou", "")).toBeNull()
    expect(pattern("pst", "pst", "pst")).toBeNull()
  })
})

describe("vowelChanges", () => {
  it("is false when the vowel stays the same", () => {
    expect(vowelChanges("e – o – o")).toBe(true)
    expect(vowelChanges("a – a – a")).toBe(false)
  })
})

describe("markedForms", () => {
  // Writes the marked vowel in brackets, e.g. "zw[e]mmen".
  const show = (words: MarkedWord[] | null) => words?.map(w => `${w.before}[${w.vowel}]${w.after}`)
  const marked = (infinitive: string, pastSingular: string, pastParticiple: string) =>
    show(markedForms(makeVerb({ infinitive, pastSingular, pastParticiple })))

  it("marks the vowel that changes in each form", () => {
    expect(marked("zwemmen", "zwom", "gezwommen")).toEqual(["zw[e]mmen", "zw[o]m", "gezw[o]mmen"])
    expect(marked("rijden", "reed", "gereden")).toEqual(["r[ij]den", "r[ee]d", "ger[e]den"])
  })

  it("marks the verb, not the particle or the prefix", () => {
    expect(marked("aankomen", "kwam aan", "aangekomen")).toEqual(["aank[o]men", "kw[a]m aan", "aangek[o]men"])
  })

  it("keeps accents and uses the first alternative", () => {
    expect(marked("vóórkomen", "kwam voor", "voorgekomen")).toEqual(["vóórk[o]men", "kw[a]m voor", "voorgek[o]men"])
    expect(marked("vriezen", "vroor/vroos", "gevroren/gevrozen")).toEqual(["vr[ie]zen", "vr[oo]r", "gevr[o]ren"])
  })

  it("handles participles on -d/-t and missing forms", () => {
    expect(marked("brengen", "bracht", "gebracht")).toEqual(["br[e]ngen", "br[a]cht", "gebr[a]cht"])
    expect(marked("bakken", "bakte", "gebakken")).toEqual(["b[a]kken", "b[a]kte", "geb[a]kken"])
    expect(marked("zullen", "zou", "")).toBeUndefined()
    expect(marked("pst", "pst", "pst")).toBeUndefined()
  })
})

describe("similarPages and neighbourPages", () => {
  const pages = buildVerbPages([
    makeVerb({ id: "zwemmen", infinitive: "zwemmen", pastSingular: "zwom", pastParticiple: "gezwommen" }),
    makeVerb({ id: "trekken", infinitive: "trekken", pastSingular: "trok", pastParticiple: "getrokken" }),
    makeVerb({
      id: "uittrekken",
      infinitive: "uittrekken",
      pastSingular: "trok uit",
      pastParticiple: "uitgetrokken",
    }),
    makeVerb({ id: "melken", infinitive: "melken", pastSingular: "molk", pastParticiple: "gemolken", levels: ["B1"] }),
    makeVerb({ id: "treffen", infinitive: "treffen", pastSingular: "trof", pastParticiple: "getroffen" }),
    makeVerb({ id: "lopen" }),
    makeVerb({ id: "zullen", infinitive: "zullen", pastSingular: "zou", pastParticiple: "" }),
  ])
  const page = (slug: string) => pages.find(p => p.slug === slug)!

  it("lists the same vowel change, B1 first, then shorter words", () => {
    expect(pagePattern(page("zwemmen"))).toBe("e – o – o")
    // treffen and trekken: both not B1 and equally long, so alphabetical.
    expect(similarPages(page("zwemmen"), pages).map(p => p.slug)).toEqual(["melken", "treffen", "trekken", "uittrekken"])
  })

  it("finds pages by a verb's own pattern, without the excluded page, up to the limit", () => {
    expect(pagesWithPattern("e – o – o", pages, "melken", 2).map(p => p.slug)).toEqual(["treffen", "trekken"])
    expect(pagesWithPattern("x – y – z", pages, "zwemmen")).toEqual([])
  })

  it("has no similar pages without a vowel change", () => {
    expect(similarPages(page("zullen"), pages)).toEqual([])
  })

  it("groups pages by vowel change, largest group first, best example first", () => {
    const groups = vowelGroups(pages)
    expect(groups.map(g => [g.pattern, g.pages.map(p => p.slug)])).toEqual([
      ["e – o – o", ["melken", "treffen", "trekken", "zwemmen", "uittrekken"]],
      ["oo – ie – oo", ["lopen"]],
    ])
    expect(groups[0]).toMatchObject({ id: "e-o-o", changes: true })
  })

  it("sorts equal groups alphabetically and marks groups without a change", () => {
    const groups = vowelGroups(
      buildVerbPages([
        makeVerb({ id: "bakken", infinitive: "bakken", pastSingular: "bakte", pastParticiple: "gebakken" }),
        makeVerb({ id: "lachen", infinitive: "lachen", pastSingular: "lachte", pastParticiple: "gelachen" }),
        makeVerb({ id: "rijden", infinitive: "rijden", pastSingular: "reed", pastParticiple: "gereden" }),
      ])
    )
    expect(groups.map(g => [g.id, g.changes])).toEqual([["a-a-a", false], ["ij-ee-ee", true]])
    expect(patternId("ie – oo – oo")).toBe("ie-oo-oo")
  })

  it("finds the previous and next page", () => {
    const { previous, next } = neighbourPages(page("melken"), pages)
    expect(previous?.slug).toBe("lopen")
    expect(next?.slug).toBe("treffen")
    expect(neighbourPages(page("lopen"), pages).previous).toBeUndefined()
    expect(neighbourPages({ slug: "onbekend", verbs: [] }, pages)).toEqual({})
  })
})
