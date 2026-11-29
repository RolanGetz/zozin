import { App } from "@modelcontextprotocol/ext-apps"
import {
  checkAnswerOutput,
  listVerbsOutput,
  startPracticeOutput,
  type CheckAnswerOutput,
  type StartPracticeOutput,
  type VerbListItem,
} from "@/mcp/contract"

export type CheckAnswerArgs = {
  verbId: string
  pastSingular: string
  pastPlural: string
  pastParticiple: string
  auxiliary: "hebben" | "zijn" | "both" | "none"
}

export type StartPracticeArgs = {
  level?: "all" | "B1"
  count?: number
  verbIds?: string[]
  order?: "random" | "alphabetical"
}

/**
 * Everything the widget needs from the outside world. The UI depends only on this,
 * so it runs the same inside ChatGPT/Claude (MCP Apps bridge) and in a plain browser tab
 * during development (HTTP calls to our own /api/mcp).
 */
export type TrainerBackend = {
  /** Called with the verbs to practise (from the start_practice tool result). */
  onPractice(listener: (practice: StartPracticeOutput) => void): void
  /** Called when the host switches between light and dark mode. */
  onTheme(listener: (theme: "light" | "dark") => void): void
  checkAnswer(args: CheckAnswerArgs): Promise<CheckAnswerOutput>
  /** A new practice set chosen inside the widget. */
  startPractice(args: StartPracticeArgs): Promise<StartPracticeOutput>
  /** All verbs (ids and infinitives only) for the custom picker. */
  listVerbs(): Promise<VerbListItem[]>
  /** Opens a URL in the user's browser (the host may ask for confirmation). */
  openLink(url: string): Promise<void>
  /** Lets the model know how the session went, so the user can ask about it in chat. */
  report(summary: string): Promise<void>
}

/** Inside an MCP Apps host (iframe). */
export async function connectMcpAppBackend(): Promise<TrainerBackend> {
  const app = new App({ name: "zo-zin-trainer", version: "0.1.0" }, {}, { autoResize: true })
  let practiceListener: ((p: StartPracticeOutput) => void) | undefined
  let pending: StartPracticeOutput | undefined
  let themeListener: ((t: "light" | "dark") => void) | undefined

  // Handlers must be set before connect(): the host may send the tool result right away.
  app.ontoolresult = ({ structuredContent }) => {
    const parsed = startPracticeOutput.safeParse(structuredContent)
    if (!parsed.success) return
    if (practiceListener) practiceListener(parsed.data)
    else pending = parsed.data
  }
  app.onhostcontextchanged = ctx => {
    if (ctx.theme) themeListener?.(ctx.theme)
  }
  await app.connect()

  async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    const result = await app.callServerTool({ name, arguments: args })
    if (result.isError) throw new Error(textOf(result.content) || `${name} failed`)
    return result.structuredContent
  }

  return {
    onPractice(listener) {
      practiceListener = listener
      if (pending) listener(pending)
    },
    onTheme(listener) {
      themeListener = listener
      const theme = app.getHostContext()?.theme
      if (theme) listener(theme)
    },
    async checkAnswer(args) {
      return checkAnswerOutput.parse(await callTool("check_answer", args))
    },
    async startPractice(args) {
      return startPracticeOutput.parse(await callTool("start_practice", args))
    },
    async listVerbs() {
      return listVerbsOutput.parse(await callTool("list_verbs", { limit: 300 })).verbs
    },
    async openLink(url) {
      const { isError } = await app.openLink({ url })
      if (isError) throw new Error("openLink refused")
    },
    async report(summary) {
      await app.updateModelContext({ content: [{ type: "text", text: summary }] })
    },
  }
}

/** Standalone page in a normal browser tab: talks JSON-RPC to /api/mcp on the same origin. */
export function createHttpBackend(endpoint = "/api/mcp"): TrainerBackend {
  let id = 0
  async function callTool(name: string, args: Record<string, unknown>): Promise<unknown> {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: { "content-type": "application/json", accept: "application/json, text/event-stream" },
      body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method: "tools/call", params: { name, arguments: args } }),
    })
    const raw = await response.text()
    // Streamable HTTP may answer as JSON or as a single SSE event.
    const json = raw.trimStart().startsWith("{") ? raw : (raw.match(/^data: (.*)$/m)?.[1] ?? "{}")
    const message = JSON.parse(json) as { result?: { structuredContent?: unknown; isError?: boolean; content?: unknown } }
    if (!message.result || message.result.isError) throw new Error(textOf(message.result?.content) || `${name} failed`)
    return message.result.structuredContent
  }

  return {
    onPractice(listener) {
      const count = Number(new URLSearchParams(location.search).get("count") ?? 5)
      void callTool("start_practice", { level: "B1", count }).then(r => listener(startPracticeOutput.parse(r)))
    },
    onTheme(listener) {
      const media = matchMedia("(prefers-color-scheme: dark)")
      listener(media.matches ? "dark" : "light")
      media.addEventListener("change", e => listener(e.matches ? "dark" : "light"))
    },
    async checkAnswer(args) {
      return checkAnswerOutput.parse(await callTool("check_answer", args))
    },
    async startPractice(args) {
      return startPracticeOutput.parse(await callTool("start_practice", args))
    },
    async listVerbs() {
      return listVerbsOutput.parse(await callTool("list_verbs", { limit: 300 })).verbs
    },
    openLink(url) {
      window.open(url, "_blank", "noopener")
      return Promise.resolve()
    },
    report(summary) {
      console.info("[report to model]", summary)
      return Promise.resolve()
    },
  }
}

function textOf(content: unknown): string {
  if (!Array.isArray(content)) return ""
  return content
    .map((c: unknown) => (typeof c === "object" && c && "text" in c && typeof c.text === "string" ? c.text : ""))
    .join(" ")
}
