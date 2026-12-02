import { describe, expect, it } from "vitest"
import { getVerb } from "@/data/verb-repository"
import { vowelHint } from "./vowel-hint"

const verb = (id: string) => {
  const found = getVerb(id)
  if (!found) throw new Error(`no verb ${id}`)
  return found
}
const plain = (hint: ReturnType<typeof vowelHint>) => hint?.forms.map(w => `${w.before}[${w.vowel}]${w.after}`)

describe("vowelHint", () => {
  it("marks the vowel and lists verbs that change the same way", () => {
    const hint = vowelHint(verb("zwemmen"))
    expect(plain(hint)).toEqual(["zw[e]mmen", "zw[o]m", "gezw[o]mmen"])
    expect(hint?.changes).toBe(true)
    expect(hint?.similar).toHaveLength(3)
    expect(hint?.similar).not.toContain("zwemmen")
  })

  it("keeps a homonym's own pattern", () => {
    const zwoer = vowelHint(verb("zweren-eed"))
    const zwoor = vowelHint(verb("zweren-etteren"))
    expect(plain(zwoer)?.[1]).toBe("zw[oe]r")
    expect(plain(zwoor)?.[1]).toBe("zw[oo]r")
  })

  it("says the vowel stays for mixed verbs", () => {
    expect(vowelHint(verb("bakken"))?.changes).toBe(false)
  })

  it("shows nothing for zullen", () => {
    expect(vowelHint(verb("zullen"))).toBeNull()
  })
})
