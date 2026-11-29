import { readFile } from "node:fs/promises"
import path from "node:path"

/** Built by `pnpm build:widget`; traced into the serverless function via next.config.ts. */
export const TRAINER_HTML_PATH = path.join(process.cwd(), "widget", "dist", "trainer.html")

let cached: string | undefined

export async function readTrainerHtml(): Promise<string> {
  if (cached) return cached
  try {
    cached = await readFile(TRAINER_HTML_PATH, "utf8")
    return cached
  } catch {
    // Don't cache: in development the widget may be built after the server started.
    return `<!doctype html><meta charset="utf-8"><p style="font-family:sans-serif">ZoZin trainer is not built yet. Run <code>pnpm build:widget</code>.</p>`
  }
}
