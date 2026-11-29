import type { McpServer } from "@modelcontextprotocol/server"
import { RESOURCE_MIME_TYPE, registerAppResource, registerAppTool } from "@modelcontextprotocol/ext-apps/server"
import { ZodError } from "zod"
import { checkAnswerOutput, listVerbsOutput, startPracticeOutput, TRAINER_RESOURCE_URI, type StartPracticeOutput } from "./contract"
import {
  checkAnswer,
  checkAnswerInput,
  getVerbInput,
  listVerbs,
  listVerbsInput,
  lookupVerb,
  startPractice,
  startPracticeInput,
  ToolInputError,
} from "./tools"
import { SITE } from "@/lib/site"
import { ICON_96_DATA_URI } from "./icon-data"
import { readTrainerHtml } from "./widget-html"

/** Every tool only reads the bundled verb list: safe to call without confirmation. */
const READ_ONLY = { readOnlyHint: true, destructiveHint: false, idempotentHint: true, openWorldHint: false } as const

/**
 * Icons let ChatGPT/Claude show our logo next to the connector. Claude only uses an inline PNG/JPEG
 * data URI (64-128 px, under 10 KB) and drops SVG; other hosts may fetch the URLs.
 */
export const SERVER_INFO = {
  name: "zo-zin",
  title: SITE.name,
  version: "0.1.0",
  websiteUrl: SITE.url,
  icons: [
    { src: ICON_96_DATA_URI, mimeType: "image/png", sizes: ["96x96"] },
    { src: `${SITE.url}/icons/icon-192.png`, mimeType: "image/png", sizes: ["192x192"] },
    { src: `${SITE.url}/icons/icon-512.png`, mimeType: "image/png", sizes: ["512x512"] },
    { src: `${SITE.url}/icon.svg`, mimeType: "image/svg+xml", sizes: ["any"] },
  ],
}

export const SERVER_INSTRUCTIONS = `ZoZin is a trainer for Dutch strong (irregular) verbs: past tense singular and plural, past participle and the auxiliary (hebben/zijn) of the perfect tense.
To quiz the user: call start_practice. It opens an interactive trainer in the chat where the user types the answers and gets them checked. While it is open, do not quiz in chat as well; reply in one short sentence and wait. The trainer reports the result to you when the user finishes.
Only if the user says they cannot see the trainer, or your client cannot show apps, quiz in chat: one verb at a time, ask for its forms, then call check_answer.
Never reveal or hint at the forms of a verb the user is practising before they have answered, not even as a "format example".
For a quick lookup ("what is the past tense of zwemmen?") use get_verb.`

/** Structured result for widgets plus a text version for the model (JSON unless a custom text is given). */
function ok<T extends Record<string, unknown>>(data: T, text: (data: T) => string = d => JSON.stringify(d)) {
  return { content: [{ type: "text" as const, text: text(data) }], structuredContent: data }
}

/** Turns bad input into a readable tool error instead of a protocol error, so the model can recover. */
function safe<I, T extends Record<string, unknown>>(fn: (input: I) => T, text?: (data: T) => string) {
  return (input: I) => {
    try {
      return ok(fn(input), text)
    } catch (error) {
      if (error instanceof ToolInputError || error instanceof ZodError) {
        return { content: [{ type: "text" as const, text: error.message }], isError: true }
      }
      throw error
    }
  }
}

/** What the model reads after start_practice: steer it away from quizzing in parallel to the widget. */
export function practiceText({ cards }: StartPracticeOutput): string {
  const list = cards.map(c => (c.hint ? `${c.id} (${c.hint})` : c.id)).join(", ")
  return [
    `The ZoZin trainer is now shown to the user with ${cards.length} verbs: ${list}.`,
    "The user answers inside the trainer. Do NOT quiz in chat and do NOT write any verb forms or examples of forms. Reply with one short encouraging sentence; the trainer sends you the result when the user finishes.",
    "Only if the user says they cannot see the trainer: quiz in chat one verb at a time and check each answer with check_answer.",
  ].join("\n")
}

export function registerTools(server: McpServer): void {
  // The trainer widget: one self-contained HTML file built from widget/ (pnpm build:widget).
  registerAppResource(
    server,
    "ZoZin trainer",
    TRAINER_RESOURCE_URI,
    { description: "Interactive trainer for Dutch strong verbs", mimeType: RESOURCE_MIME_TYPE },
    async () => ({
      contents: [{ uri: TRAINER_RESOURCE_URI, mimeType: RESOURCE_MIME_TYPE, text: await readTrainerHtml() }],
    })
  )

  registerAppTool(
    server,
    "start_practice",
    {
      title: "Start practising Dutch strong verbs",
      description:
        "Opens the interactive ZoZin trainer in the chat with verbs to practise (B1 or all, a number of verbs, or specific verb ids from list_verbs). The user can also change the selection inside the trainer. Returns the verbs WITHOUT the answers.",
      inputSchema: startPracticeInput,
      outputSchema: startPracticeOutput,
      annotations: { ...READ_ONLY, idempotentHint: false },
      _meta: { ui: { resourceUri: TRAINER_RESOURCE_URI } },
    },
    safe(input => startPractice(input), practiceText)
  )

  server.registerTool(
    "check_answer",
    {
      title: "Check the user's answer",
      description:
        "Checks the user's past tense singular/plural, past participle and auxiliary for one verb. Returns per-form correctness, all accepted spellings and the perfect tense. Alternatives separated by '/' are all accepted; for verbs that take both auxiliaries, choosing one is correct but 'partial'. Call it only with the user's own answer.",
      inputSchema: checkAnswerInput,
      outputSchema: checkAnswerOutput,
      annotations: READ_ONLY,
    },
    safe(checkAnswer)
  )

  server.registerTool(
    "get_verb",
    {
      title: "Look up a Dutch strong verb",
      description:
        "Returns all forms of a Dutch strong verb: past tense singular/plural, past participle, auxiliary and perfect tense. Homonyms (e.g. zweren) return several entries with a meaning hint.",
      inputSchema: getVerbInput,
      annotations: READ_ONLY,
    },
    safe(lookupVerb)
  )

  server.registerTool(
    "list_verbs",
    {
      title: "List Dutch strong verbs",
      description: "Lists verb ids and infinitives, optionally only B1 verbs or filtered by a search query. The ids are valid verbIds for start_practice.",
      inputSchema: listVerbsInput,
      outputSchema: listVerbsOutput,
      annotations: READ_ONLY,
    },
    safe(listVerbs)
  )
}
