import { createMcpHandler } from "mcp-handler"
import { withBodyLimit } from "@/mcp/body-limit"
import { registerTools, SERVER_INFO, SERVER_INSTRUCTIONS } from "@/mcp/server"

// Stateless MCP endpoint (Streamable HTTP). All logic lives in mcp/ and core/.
// Request rate is limited by a Vercel Firewall rule on /api/mcp (see docs/mcp-server.md).
const handler = withBodyLimit(
  createMcpHandler(registerTools, {
    serverInfo: SERVER_INFO,
    instructions: SERVER_INSTRUCTIONS,
  })
)

export { handler as GET, handler as POST, handler as DELETE }
