/**
 * Shapes exchanged between the MCP server and the trainer widget.
 * Must NOT import data/: the widget bundles this file, and the verb list (with all
 * answers) must stay on the server.
 */
import { z } from "zod"

const verbForm = z.enum(["pastSingular", "pastPlural", "pastParticiple"])
const auxiliaryChoice = z.enum(["hebben", "zijn", "both", "none"])

/** A verb as shown before answering: never the forms themselves. */
export const practiceCardSchema = z.object({
  id: z.string(),
  infinitive: z.string(),
  hint: z.string().optional(),
  b1: z.boolean(),
  /** Forms that do not exist (zullen has no participle): leave empty. */
  emptyForms: z.array(verbForm),
  /** Forms with several accepted spellings ("vroor/vroos"), without revealing them. */
  multipleForms: z.array(verbForm),
  auxiliaryOptions: z.array(auxiliaryChoice),
})

export const startPracticeOutput = z.object({
  total: z.number().int(),
  cards: z.array(practiceCardSchema),
})

export const fullVerbSchema = z.object({
  id: z.string(),
  infinitive: z.string(),
  hint: z.string().optional(),
  pastSingular: z.string(),
  pastPlural: z.string(),
  pastParticiple: z.string(),
  auxiliary: auxiliaryChoice,
  perfectTense: z.string(),
  b1: z.boolean(),
})

const formResult = z.object({ correct: z.boolean(), accepted: z.array(z.string()) })

export const checkAnswerOutput = z.object({
  forms: z.object({ pastSingular: formResult, pastPlural: formResult, pastParticiple: formResult }),
  auxiliary: z.object({ correct: z.boolean(), expected: auxiliaryChoice, partial: z.boolean() }),
  perfect: z.boolean(),
  verb: fullVerbSchema,
})

/** One entry of list_verbs: enough to pick verbs, never their forms. */
export const verbListItemSchema = z.object({
  id: z.string(),
  infinitive: z.string(),
  hint: z.string().optional(),
  b1: z.boolean(),
})

export const listVerbsOutput = z.object({
  total: z.number().int(),
  verbs: z.array(verbListItemSchema),
})

export type PracticeCard = z.infer<typeof practiceCardSchema>
export type StartPracticeOutput = z.infer<typeof startPracticeOutput>
export type FullVerb = z.infer<typeof fullVerbSchema>
export type CheckAnswerOutput = z.infer<typeof checkAnswerOutput>
export type VerbListItem = z.infer<typeof verbListItemSchema>
export type ListVerbsOutput = z.infer<typeof listVerbsOutput>

export const TRAINER_RESOURCE_URI = "ui://zo-zin/trainer.html"
