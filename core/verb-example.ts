/**
 * Example sentence with an illustration for a verb page: "Tom deed zijn jas aan." The sentence
 * uses the imperfectum, so the picture and the text practise the same form as the page.
 */
export type VerbExample = {
  /** Dutch, imperfectum, the most common meaning. Also the image's alt text. */
  sentence: string
  /** "Betekenis": a short Dutch explanation at A2–B1 level. */
  meaning: string
  /** English meaning of the sentence, only for the image prompt. */
  gloss: string
  /** What the picture shows, only for the image prompt. */
  scene: string
  /** Recurring characters in the picture (keys of the character cards). */
  cast: string[]
}

export type SentencePart = { text: string; form: boolean }

const WORD = /(\p{L}+)/u

/**
 * Splits the sentence so the verb form stands out: "Tom [deed] zijn jas [aan]." Marks the first
 * word of the (first alternative of the) past form, and the particle of a separable verb at
 * its last occurrence after it. Returns one unmarked part when the form is not in the sentence.
 */
export function markPastForm(sentence: string, pastSingular: string): SentencePart[] {
  const [verb, ...particles] = pastSingular.split("/", 1).join("").trim().toLowerCase().split(/\s+/)
  const tokens = sentence.split(WORD)
  const marked = new Set<number>()
  const verbAt = tokens.findIndex(t => t.toLowerCase() === verb)
  if (verbAt === -1) return [{ text: sentence, form: false }]
  marked.add(verbAt)
  for (const particle of particles) {
    const at = tokens.findLastIndex((t, i) => i > verbAt && t.toLowerCase() === particle)
    if (at !== -1) marked.add(at)
  }
  const parts: SentencePart[] = []
  tokens.forEach((text, i) => {
    if (!text) return
    const form = marked.has(i)
    const last = parts.at(-1)
    if (last && !last.form && !form) last.text += text
    else parts.push({ text, form })
  })
  return parts
}

/** True when every word of the past form is marked: the sentence really practises the form. */
export function usesPastForm(sentence: string, pastSingular: string): boolean {
  const words = pastSingular.split("/", 1).join("").trim().split(/\s+/).length
  return markPastForm(sentence, pastSingular).filter(p => p.form).length === words
}
