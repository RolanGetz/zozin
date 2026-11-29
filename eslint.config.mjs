import { defineConfig, globalIgnores } from "eslint/config"
import nextVitals from "eslint-config-next/core-web-vitals"
import nextTs from "eslint-config-next/typescript"
import tseslint from "typescript-eslint"

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  // Type-aware rules: catch `any` leaking in from JSON.parse, untyped libs etc.
  {
    files: ["**/*.{ts,tsx}"],
    extends: [tseslint.configs.recommendedTypeCheckedOnly],
    languageOptions: { parserOptions: { projectService: true, tsconfigRootDir: import.meta.dirname } },
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      "@typescript-eslint/consistent-type-imports": "error",
      "@typescript-eslint/no-misused-promises": ["error", { checksVoidReturn: { attributes: false } }],
    },
  },
  // Architecture: the core stays framework-free so the MCP server can reuse it.
  {
    files: ["core/**"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["react", "react-*", "next", "next/*", "@/components/*", "@/features/*", "@/infrastructure/*", "@/data/*", "@/lib/*"] },
      ],
    },
  },
  // The widget ships to the browser: it must never bundle the verb list (= the answers).
  {
    files: ["widget/**", "mcp/contract.ts"],
    ignores: ["**/*.test.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: ["@/data/*", "@/mcp/tools", "@/mcp/server", "@/mcp/widget-html", "@/infrastructure/*"] },
      ],
    },
  },
  globalIgnores(["widget/dist/**", ".next/**", "node_modules/**", "next-env.d.ts", "components/ui/**"]),
])
