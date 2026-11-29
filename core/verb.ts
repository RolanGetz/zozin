/**
 * Domain model. Pure TypeScript: no React, Next.js or browser APIs, so it can be
 * shared by the web app, tests and the MCP server.
 */

/** Auxiliary used in the perfect tense. `null` for verbs without one (zullen). */
export type Auxiliary = "hebben" | "zijn" | "both"

/** An auxiliary the learner can pick; "none" is the answer for zullen. */
export type AuxiliaryChoice = Auxiliary | "none"

export type Level = "B1"

export type Verb = {
  /** Stable, human-readable id (e.g. "zweren-eed"); never reuse or rename. */
  id: string
  infinitive: string
  /** Short meaning to tell homonyms apart, e.g. "een eed afleggen". */
  hint?: string
  /** Alternatives are separated by "/", e.g. "vroor/vroos". Empty if the form does not exist. */
  pastSingular: string
  pastPlural: string
  pastParticiple: string
  auxiliary: Auxiliary | null
  /** Example sentence fragment, e.g. "ik heb gedaan". */
  perfectTense: string
  levels: Level[]
}

/** The forms the learner types in. */
export type VerbForm = "pastSingular" | "pastPlural" | "pastParticiple"

export const VERB_FORMS: readonly VerbForm[] = ["pastSingular", "pastPlural", "pastParticiple"]

export const isB1 = (verb: Verb): boolean => verb.levels.includes("B1")

export const expectedAuxiliary = (verb: Verb): AuxiliaryChoice => verb.auxiliary ?? "none"
