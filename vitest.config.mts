import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    // Unit tests cover framework-free code only, so plain Node is enough.
    environment: "node",
    include: ["{core,data,features,infrastructure,lib,mcp,widget}/**/*.test.ts"],
    // `pnpm test:coverage`: the vowel-change rules must stay fully covered (every line and branch).
    coverage: {
      provider: "v8",
      // Terminal table only: no HTML report files to lint or commit.
      reporter: ["text"],
      include: ["core/verb-page.ts", "features/verb-page/verb-page-text.ts", "features/trainer/vowel-hint.ts", "features/vowel-groups/vowel-groups-text.ts", "core/verb-example.ts", "data/verb-examples.ts"],
      thresholds: { 100: true },
    },
  },
})
