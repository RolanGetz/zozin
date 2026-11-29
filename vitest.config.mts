import { fileURLToPath } from "node:url"
import { defineConfig } from "vitest/config"

export default defineConfig({
  resolve: {
    alias: { "@": fileURLToPath(new URL(".", import.meta.url)) },
  },
  test: {
    // Unit tests cover framework-free code only, so plain Node is enough.
    environment: "node",
    include: ["{core,data,infrastructure,lib,mcp,widget}/**/*.test.ts"],
  },
})
