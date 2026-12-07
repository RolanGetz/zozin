import type { MarkedWord } from "@/core/verb-page"

/** A word with its changing vowel in the contrasting primary text colour: zw<e>mmen. */
export function Marked({ word }: { word: MarkedWord }) {
  return (
    <>
      {word.before}
      <span className="text-primary-text">{word.vowel}</span>
      {word.after}
    </>
  )
}

/** "zwemmen → zwom → gezwommen" with the changing vowel highlighted in each form. */
export function VowelChange({ forms }: { forms: readonly MarkedWord[] }) {
  return (
    <span className="font-semibold" lang="nl">
      {forms.map((word, index) => (
        <span key={index}>
          {index > 0 && <span className="font-normal text-muted-foreground"> → </span>}
          <Marked word={word} />
        </span>
      ))}
    </span>
  )
}

/**
 * `text` with `word` highlighted where it first occurs: "ik heb gezwommen", "vroor / vroos – vroren".
 * Marked words are first alternatives, so they come first in the text. Plain text if it is missing.
 */
export function MarkedIn({ text, word }: { text: string; word: MarkedWord }) {
  const full = word.before + word.vowel + word.after
  const start = text.indexOf(full)
  if (start === -1) return text
  return (
    <>
      {text.slice(0, start)}
      <Marked word={word} />
      {text.slice(start + full.length)}
    </>
  )
}
