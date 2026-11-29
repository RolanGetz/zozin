import { describe, expect, it } from "vitest"
import { withBodyLimit } from "./body-limit"

const echo = withBodyLimit(async req => new Response(await req.text()), 10)

function streamed(text: string): Request {
  // A streamed body has no Content-Length, like a chunked upload.
  const body = new ReadableStream<Uint8Array>({
    start(controller) {
      for (const ch of text) controller.enqueue(new TextEncoder().encode(ch))
      controller.close()
    },
  })
  return new Request("https://zozin.be/api/mcp", { method: "POST", body, duplex: "half" } as RequestInit)
}

describe("withBodyLimit", () => {
  it("passes small bodies through unchanged", async () => {
    const res = await echo(new Request("https://zozin.be/api/mcp", { method: "POST", body: "hello" }))
    expect(res.status).toBe(200)
    expect(await res.text()).toBe("hello")
  })

  it("passes requests without a body", async () => {
    const res = await echo(new Request("https://zozin.be/api/mcp"))
    expect(res.status).toBe(200)
  })

  it("rejects a declared Content-Length over the limit", async () => {
    const res = await echo(new Request("https://zozin.be/api/mcp", { method: "POST", body: "x".repeat(11) }))
    expect(res.status).toBe(413)
    expect(await res.json()).toMatchObject({ jsonrpc: "2.0", error: { code: -32600 } })
  })

  it("counts streamed bodies without Content-Length", async () => {
    expect((await echo(streamed("1234567890"))).status).toBe(200)
    expect((await echo(streamed("12345678901"))).status).toBe(413)
  })

  it("keeps method and headers", async () => {
    const check = withBodyLimit(req => Promise.resolve(new Response(`${req.method} ${req.headers.get("accept")}`)), 10)
    const res = await check(
      new Request("https://zozin.be/api/mcp", { method: "POST", body: "{}", headers: { accept: "text/event-stream" } })
    )
    expect(await res.text()).toBe("POST text/event-stream")
  })
})
