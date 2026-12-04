import { describe, expect, it } from "vitest"
import { usesPastForm } from "@/core/verb-example"
import { exampleIds, getVerbExample, getVerbImage, imageIds, verbImageSources } from "./verb-examples"
import { getVerb } from "./verb-repository"
import style from "../scripts/illustrations/style.json"

describe("verb examples", () => {
  it("belong to existing verbs and practise their imperfectum", () => {
    for (const id of exampleIds()) {
      const verb = getVerb(id)
      const example = getVerbExample(id)
      expect(verb, id).toBeDefined()
      expect(usesPastForm(example!.sentence, verb!.pastSingular), `${id}: ${example!.sentence}`).toBe(true)
    }
  })

  it("only use characters that have a card, and every text is filled in", () => {
    for (const id of exampleIds()) {
      const example = getVerbExample(id)!
      for (const name of example.cast) expect(Object.keys(style.cards), `${id}: ${name}`).toContain(name)
      for (const text of [example.sentence, example.meaning, example.gloss, example.scene]) expect(text.trim(), id).not.toBe("")
    }
  })

  it("has a sentence for every picture (it is the alt text)", () => {
    for (const id of imageIds()) {
      expect(getVerbExample(id), id).toBeDefined()
      expect(getVerbImage(id)!.width / getVerbImage(id)!.height, id).toBeCloseTo(1.5)
    }
  })

  it("builds the picture paths", () => {
    expect(verbImageSources("bakken")).toEqual({
      avif: "/verbs/bakken-768.avif 768w, /verbs/bakken-1536.avif 1536w",
      webp: "/verbs/bakken-768.webp 768w, /verbs/bakken-1536.webp 1536w",
      fallback: "/verbs/bakken-768.webp",
    })
    expect(getVerbExample("bestaatniet")).toBeUndefined()
  })
})
