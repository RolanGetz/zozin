import type { VerbExample } from "@/core/verb-example"
import rawExamples from "./verb-examples.json"
import rawImages from "./verb-images.json"

/**
 * Example sentences and illustrations for the verb pages, by verb id. A separate module from
 * verb-repository: the trainer imports that one in the browser, and doesn't need these.
 */

/** Written by `pnpm illustrations build` for every picture in public/verbs/. */
export type VerbImage = { width: number; height: number }

const examples: Record<string, VerbExample> = rawExamples
const images: Record<string, VerbImage> = rawImages

export const exampleIds = (): string[] => Object.keys(examples)
export const imageIds = (): string[] => Object.keys(images)

export function getVerbExample(id: string): VerbExample | undefined {
  return examples[id]
}

export function getVerbImage(id: string): VerbImage | undefined {
  return images[id]
}

/** Public paths of one picture: AVIF and WebP, 768 and 1536 px wide. */
export function verbImageSources(id: string): { avif: string; webp: string; fallback: string } {
  const set = (ext: string) => `/verbs/${id}-768.${ext} 768w, /verbs/${id}-1536.${ext} 1536w`
  return { avif: set("avif"), webp: set("webp"), fallback: `/verbs/${id}-768.webp` }
}
