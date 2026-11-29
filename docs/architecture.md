# Architecture

A light version of clean architecture: a framework-free **core** in the middle, adapters
around it, and thin Next.js routes on the outside. The point is that the same core serves the
website and the MCP server (ChatGPT / Claude), without copying logic.

```mermaid
flowchart TB
  subgraph Delivery["Delivery (Next.js)"]
    routes["app/ — routes, metadata, manifest, /sw.js"]
    mcp["app/api/mcp + mcp/ — MCP server"]
  end
  subgraph Features["features/ — UI per use case (React)"]
    trainer["trainer/ — selector, verb card, summary, useTrainer"]
    list["verb-list/ — three-column list"]
  end
  subgraph Adapters
    data["data/ — verbs.json + verb-repository (parse & validate)"]
    infra["infrastructure/ — progress-store (localStorage), service worker source"]
  end
  core["core/ — Verb model, answer checking, session reducer, search<br/>pure TypeScript, no React / Next / browser APIs"]

  routes --> trainer & list
  mcp --> core & data
  trainer --> core & data & infra
  list --> core & data
  data --> core
  infra --> core
```

## Dependency rule

Arrows point inwards only. `core/` imports nothing from the project except itself; this is
enforced by ESLint (`no-restricted-imports` in `eslint.config.mjs`).

| Layer | Folder | May import | Tested with |
|---|---|---|---|
| Core | `core/` | itself | unit tests (`*.test.ts`) |
| Data | `data/` | core | unit + data-integrity tests |
| Infrastructure | `infrastructure/` | core, data | unit tests with an in-memory storage |
| Features | `features/` | core, data, infrastructure, `components/ui`, `lib` | integration tests (planned) |
| Delivery | `app/` | features (web), core + data (MCP) | e2e (planned) |
| Shared UI | `components/ui`, `lib/` | — | — |

## Core in one paragraph

`core/verb.ts` defines `Verb` (stable string `id`, forms with `/`-separated alternatives,
explicit `auxiliary`). `core/answer.ts` checks one card: each form against its alternatives,
and the auxiliary (for verbs that take both, choosing just one counts as correct but is marked
`partial` so the UI can say "ook zijn is mogelijk"). `core/session.ts` is a reducer
(`check / next / skip / finish`) plus `orderVerbs` with an injectable random source and
`updateMistakeIds` for the persistent mistake list. `core/search.ts` does accent-insensitive search.

## Data

`data/verbs.json` is the single source of truth. `parseVerbs` validates it at import time, so a
broken edit fails the build. `data/verb-repository.test.ts` additionally checks every verb
(whitespace, `/` vs space, auxiliary matches the perfect tense, homonyms have a `hint`).

Ids are permanent: progress in `localStorage` and MCP tool calls refer to them.
`data/legacy-index.json` maps the positions used by the first version to ids and is only used
by the one-time migration in `infrastructure/progress-store.ts`. Never reorder it.

## Commands

```bash
pnpm dev         # local server
pnpm check       # typecheck + lint + unit tests
pnpm build       # production build
```
