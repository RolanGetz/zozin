import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  // The MCP route reads the built widget from disk; make sure Vercel ships it with the function.
  outputFileTracingIncludes: { "/api/mcp": ["./widget/dist/trainer.html"] },
  // Domain proof for the official MCP Registry (namespace be.zozin): a plain-text public key.
  headers: () =>
    Promise.resolve([
      {
        source: "/.well-known/mcp-registry-auth",
        headers: [{ key: "Content-Type", value: "text/plain; charset=utf-8" }],
      },
    ]),
  // Old URLs (bookmarks, installed PWAs, search results) keep working.
  redirects: () =>
    Promise.resolve([
      { source: "/werkwoorden", destination: "/oefenen", permanent: true },
      { source: "/werkwoorden/lijst", destination: "/lijst", permanent: true },
      // The old Vercel address moves to the own domain, except the API: MCP connectors added
      // with the old URL must keep working (clients don't always follow redirects on POST).
      {
        source: "/:path((?!api/).*)",
        has: [{ type: "host", value: "zo-zin.vercel.app" }],
        destination: "https://zozin.be/:path",
        permanent: true,
      },
    ]),
}

export default nextConfig
