/** Site-wide facts used by pages, metadata and the MCP server. */
export const SITE = {
  name: "ZoZin",
  /** Canonical origin. zo-zin.vercel.app still serves the same app (old connector URLs). */
  url: "https://zozin.be",
  /** Support and privacy contact (Zimbra mailbox at OVH). */
  contactEmail: "hello@zozin.be",
  /** Public source code. */
  repoUrl: "https://github.com/RolanGetz/zozin",
  /** Listing of the MCP server on Glama (synced from the official MCP Registry). */
  glamaUrl: "https://glama.ai/mcp/connectors/be.zozin/zozin",
  privacyUpdated: "2026-11-29",
} as const
