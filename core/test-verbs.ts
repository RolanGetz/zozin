import type { Verb } from "./verb"

/** Builds a verb for tests; override only the fields a test cares about. */
export function makeVerb(overrides: Partial<Verb> = {}): Verb {
  return {
    id: "lopen",
    infinitive: "lopen",
    pastSingular: "liep",
    pastPlural: "liepen",
    pastParticiple: "gelopen",
    auxiliary: "hebben",
    perfectTense: "ik heb gelopen",
    levels: [],
    ...overrides,
  }
}
