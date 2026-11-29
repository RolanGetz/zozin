/**
 * Our MCP requests are tiny (a tools/call with three short answers is well under 1 KB), so
 * anything bigger is a mistake or abuse. Rejecting it early keeps oversized bodies away from
 * JSON parsing and zod. Request counts are limited separately by a Vercel Firewall rule.
 */
export const MAX_BODY_BYTES = 64 * 1024

const tooLarge = () =>
  Response.json(
    { jsonrpc: "2.0", id: null, error: { code: -32600, message: `Request body larger than ${MAX_BODY_BYTES} bytes` } },
    { status: 413 }
  )

/** Wraps a fetch-style handler so request bodies over `limit` bytes get a 413 without reaching it. */
export function withBodyLimit(
  handler: (request: Request) => Promise<Response>,
  limit = MAX_BODY_BYTES
): (request: Request) => Promise<Response> {
  return async request => {
    if (!request.body) return handler(request)

    // Cheap check first; the header can be missing (chunked) or wrong, so the body is still counted.
    const declared = Number(request.headers.get("content-length"))
    if (declared > limit) return tooLarge()

    const reader = request.body.getReader()
    const chunks: Uint8Array[] = []
    let size = 0
    for (;;) {
      const { done, value } = await reader.read()
      if (done) break
      size += value.byteLength
      if (size > limit) {
        await reader.cancel()
        return tooLarge()
      }
      chunks.push(value)
    }

    const body = new Uint8Array(size)
    let offset = 0
    for (const chunk of chunks) {
      body.set(chunk, offset)
      offset += chunk.byteLength
    }
    // A fresh Request, not `new Request(request, …)`: the original body is already consumed, and
    // newer runtimes (Vercel) reject copying a used Request.
    return handler(new Request(request.url, { method: request.method, headers: request.headers, body, signal: request.signal }))
  }
}
