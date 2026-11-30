/**
 * MCP tool logic as plain functions: zod input schemas -> core calls -> JSON results.
 * No SDK imports here, so everything is unit-testable; mcp/server.ts wires it into MCP.
 */
import { z } from "zod"
import { alternatives, checkAnswers } from "@/core/answer"
import { matchesQuery, searchKey } from "@/core/search"
import { orderVerbs } from "@/core/session"
import { isB1, VERB_FORMS, type Verb } from "@/core/verb"
import { getVerb, verbs } from "@/data/verb-repository"
import type { CheckAnswerOutput, FullVerb, ListVerbsOutput, PracticeCard, StartPracticeOutput } from "./contract"

const MAX_PRACTICE = 50

const levelSchema = z.enum(["all", "B1"]).describe('"B1" for the most important verbs, "all" for the full list')
const answerText = z.string().max(100)

// ---------- schemas ----------

export const startPracticeInput = z.object({
  level: levelSchema.default("all"),
  count: z.number().int().min(1).max(MAX_PRACTICE).default(10).describe("How many verbs to practise"),
  verbIds: z
    .array(z.string().max(60))
    .max(MAX_PRACTICE)
    .optional()
    .describe("Practise exactly these verb ids (e.g. from list_verbs); overrides level and count"),
  order: z.enum(["random", "alphabetical"]).default("random").describe("Order of the verbs: random or alphabetical"),
})

export const checkAnswerInput = z.object({
  verbId: z.string().max(60).describe("Verb id from start_practice or list_verbs"),
  pastSingular: answerText.describe('Past tense singular, e.g. "liep"; empty if the form does not exist'),
  pastPlural: answerText.describe('Past tense plural, e.g. "liepen"'),
  pastParticiple: answerText.describe('Past participle, e.g. "gelopen"'),
  auxiliary: z
    .enum(["hebben", "zijn", "both", "none"])
    .describe('Auxiliary for the perfect tense; "both" if hebben and zijn are possible, "none" only for zullen'),
})

export const getVerbInput = z.object({
  infinitive: z.string().min(1).max(60).describe('Dutch infinitive, e.g. "zwemmen" (accents optional)'),
})

export const listVerbsInput = z.object({
  level: levelSchema.default("all"),
  query: z.string().max(60).optional().describe("Filter by any form or meaning, accent-insensitive"),
  limit: z.number().int().min(1).max(300).default(100).describe("Maximum number of verbs to return"),
})

export type StartPracticeInput = z.input<typeof startPracticeInput>
export type CheckAnswerInput = z.input<typeof checkAnswerInput>

// ---------- results ----------

export class ToolInputError extends Error {}

const card = (verb: Verb): PracticeCard => ({
  id: verb.id,
  infinitive: verb.infinitive,
  ...(verb.hint ? { hint: verb.hint } : {}),
  b1: isB1(verb),
  emptyForms: VERB_FORMS.filter(f => !verb[f]),
  multipleForms: VERB_FORMS.filter(f => alternatives(verb[f]).length > 1),
  auxiliaryOptions: verb.auxiliary === null ? ["none"] : ["hebben", "zijn", "both"],
})

export const fullVerb = (verb: Verb): FullVerb => ({
  id: verb.id,
  infinitive: verb.infinitive,
  ...(verb.hint ? { hint: verb.hint } : {}),
  pastSingular: verb.pastSingular,
  pastPlural: verb.pastPlural,
  pastParticiple: verb.pastParticiple,
  auxiliary: verb.auxiliary ?? "none",
  perfectTense: verb.perfectTense,
  b1: isB1(verb),
})

const byLevel = (level: "all" | "B1") => (level === "B1" ? verbs.filter(isB1) : [...verbs])

// ---------- tools ----------

export function startPractice(raw: StartPracticeInput, random: () => number = Math.random): StartPracticeOutput {
  const input = startPracticeInput.parse(raw)
  let selection: Verb[]
  if (input.verbIds?.length) {
    const unknown = input.verbIds.filter(id => !getVerb(id))
    if (unknown.length) throw new ToolInputError(`Unknown verb ids: ${unknown.join(", ")}. Use list_verbs to find ids.`)
    selection = orderVerbs(
      [...new Set(input.verbIds)].map(id => getVerb(id)!),
      input.order,
      random
    )
  } else {
    selection = orderVerbs(byLevel(input.level), input.order, random).slice(0, input.count)
  }
  return { total: selection.length, cards: selection.map(card) }
}

export function checkAnswer(raw: CheckAnswerInput): CheckAnswerOutput {
  const input = checkAnswerInput.parse(raw)
  const verb = getVerb(input.verbId)
  if (!verb) throw new ToolInputError(`Unknown verb id "${input.verbId}".`)
  const result = checkAnswers(
    verb,
    { pastSingular: input.pastSingular, pastPlural: input.pastPlural, pastParticiple: input.pastParticiple },
    input.auxiliary
  )
  return { ...result, verb: fullVerb(verb) }
}

/** Homonyms (e.g. "zweren") return several entries, each with a hint. */
export function lookupVerb(raw: z.input<typeof getVerbInput>) {
  const { infinitive } = getVerbInput.parse(raw)
  const key = searchKey(infinitive.trim())
  const exact = verbs.filter(v => searchKey(v.infinitive) === key)
  const matches = exact.length ? exact : verbs.filter(v => matchesQuery(v, infinitive)).slice(0, 5)
  return { exact: exact.length > 0, verbs: matches.map(fullVerb) }
}

export function listVerbs(raw: z.input<typeof listVerbsInput>): ListVerbsOutput {
  const input = listVerbsInput.parse(raw)
  const matches = byLevel(input.level).filter(v => !input.query || matchesQuery(v, input.query))
  return {
    total: matches.length,
    verbs: matches.slice(0, input.limit).map(v => ({
      id: v.id,
      infinitive: v.infinitive,
      ...(v.hint ? { hint: v.hint } : {}),
      b1: isB1(v),
    })),
  }
}
