import { readTrainerHtml } from "@/mcp/widget-html"

// Development only: open http://localhost:3000/widget-preview to try the MCP widget in a normal
// tab. Outside an iframe it talks to /api/mcp directly (see widget/backend.ts).
export async function GET() {
  if (process.env.NODE_ENV === "production") return new Response("Not found", { status: 404 })
  return new Response(await readTrainerHtml(), { headers: { "content-type": "text/html; charset=utf-8" } })
}
