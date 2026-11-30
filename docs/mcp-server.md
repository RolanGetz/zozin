# MCP server

ZoZin is also an MCP app: in ChatGPT and Claude the trainer opens as an interactive widget in the
chat, and the model can look up verbs with a few read-only tools. Connector URL:
`https://zozin.be/api/mcp` (no authentication). User-facing instructions: <https://zozin.be/chat>.

## Topology (Vercel)

```mermaid
flowchart LR
  subgraph Hosts
    chatgpt["ChatGPT<br/>(Apps SDK)"]
    claude["Claude<br/>(connector)"]
  end

  subgraph Vercel["Vercel · region fra1"]
    direction TB
    subgraph Next["Next.js app (one deployment)"]
      web["Website<br/>/ · /oefenen · /lijst · /chat"]
      route["/api/mcp<br/>Streamable HTTP, stateless<br/>(Vercel Function)"]
      widget["ui://zo-zin/trainer.html<br/>self-contained HTML widget<br/>(built from widget/)"]
    end
    core["core/ + data/verbs.json<br/>(bundled into the function)"]
  end

  chatgpt -- "HTTPS JSON-RPC: tools/call, resources/read" --> route
  claude -- "HTTPS JSON-RPC" --> route
  route --> core
  route -- "serves as MCP resource" --> widget
  widget -. "runs in a sandboxed iframe in the chat;<br/>calls tools back through the host bridge" .-> chatgpt
  widget -.-> claude
```

- **One deployment.** The MCP endpoint is a route of the same Next.js app, so it shares `core/`
  and `data/verbs.json` with the website, and every deploy updates both.
- **Stateless.** Every request carries everything it needs (verb ids, answers). No database, no
  sessions.
- **No authentication, no personal data.** All data is public and read-only; the server stores
  nothing.
- **Abuse limits.** Request bodies over 64 KB get `413` before parsing (`mcp/body-limit.ts`).
  The request rate is limited by one Vercel Firewall rule (Hobby allows one): path starts with
  `/api/mcp`, fixed window 60 s, key IP, 600 requests, action 429. The limit is generous on
  purpose: ChatGPT and Claude call from a few shared egress IPs, so one IP can be many users.

## Request flow

```mermaid
sequenceDiagram
  actor U as User
  participant H as ChatGPT / Claude
  participant S as /api/mcp
  participant W as Trainer widget (iframe)

  U->>H: "Help me practise Dutch strong verbs, B1"
  H->>S: tools/call start_practice {level: "B1", count: 10}
  S-->>H: verb cards without answers + ui://zo-zin/trainer.html
  H->>S: resources/read ui://zo-zin/trainer.html
  S-->>H: HTML widget
  H->>W: render with the cards
  U->>W: types answers, presses Enter
  W->>H: tools/call check_answer
  H->>S: forward call
  S-->>W: result (same core/answer.ts as the website)
  W-->>U: green/red fields, next verb
  W->>H: summary of the set (updateModelContext)
```

## Tools

All tools are read-only (`readOnlyHint: true, destructiveHint: false, openWorldHint: false`).
Inputs are validated with zod (`mcp/tools.ts`) before they reach the core.

| Tool | Input | Output |
|---|---|---|
| `start_practice` | `level` (`all` / `B1`), `count` 1–50, `verbIds?`, `order` (`random` / `alphabetical`) | verb cards **without** answers; opens the widget |
| `check_answer` | `verbId`, `pastSingular`, `pastPlural`, `pastParticiple`, `auxiliary` | per-form result, all accepted spellings, perfect tense |
| `get_verb` | `infinitive` (accents optional) | all forms; several entries for homonyms such as *zweren* |
| `list_verbs` | `level`, `query?`, `limit` | ids, infinitives, hints |

`start_practice` never returns the answers, and its text result tells the model that the trainer
is visible: the model must not quiz in chat or write out verb forms (see `practiceText` and
`SERVER_INSTRUCTIONS` in `mcp/server.ts`).

## Widget

- `widget/` is a separate Vite entry that builds into **one self-contained HTML file**
  (`widget/dist/trainer.html`, inlined JS and CSS), so it makes no external requests and fits the
  hosts' content security policy. `pnpm dev` and `pnpm build` rebuild it.
- It talks to the server through the MCP Apps bridge (`@modelcontextprotocol/ext-apps`). Outside
  a host (`/widget-preview`) it falls back to plain HTTP calls (`widget/backend.ts`).
- **Kiezen** in the widget changes the selection (B1 / all / own choice, count, order): the widget
  calls `list_verbs` and `start_practice` itself.
- Nothing is stored. At the end the widget offers **Bewaar fouten op de website**, which opens
  `https://zozin.be/oefenen?fouten=id1,id2`; the site merges those ids into "Mijn fouten" in
  `localStorage` and removes the parameter from the address bar.

## Code layout

```
app/api/mcp/route.ts        handler (mcp-handler), only wiring
mcp/tools.ts                tool inputs (zod) and plain functions over core/ + data/
mcp/contract.ts             output schemas shared by server and widget
mcp/server.ts               tool registration, descriptions, server info and instructions
mcp/widget-html.ts          reads the built widget for the MCP resource
mcp/body-limit.ts           413 for request bodies over 64 KB
widget/                     trainer widget (React, Vite)
```

`mcp/tools.ts` has no transport code, so it is unit-tested directly (`mcp/tools.test.ts`).

## Testing locally

```bash
pnpm dev
npx @modelcontextprotocol/inspector   # connect to http://localhost:3000/api/mcp (Streamable HTTP)
```

## Official MCP Registry

The server is listed in the [official MCP Registry](https://registry.modelcontextprotocol.io) as `be.zozin/zozin`;
directories such as Glama read it from there. The listing is `server.json` in the repository root.

- The `be.zozin` namespace is proven by HTTP: `public/.well-known/mcp-registry-auth` holds the Ed25519
  public key. The private key is kept outside the repository by the maintainer.
- To publish a new version: bump `version` in `server.json`, then
  `mcp-publisher login http --domain zozin.be --private-key <hex>` and `mcp-publisher publish`.
- Do not change the remote URL `https://zozin.be/api/mcp`: connectors and directories point to it.
