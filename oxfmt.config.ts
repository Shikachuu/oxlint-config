import { defineConfig } from "oxfmt"

export default defineConfig({
  printWidth: 120,
  tabWidth: 2,
  useTabs: false,
  endOfLine: "lf",
  bracketSpacing: true,
  singleQuote: false,
  semi: false,
  trailingComma: "all",
  sortImports: {
    groups: ["builtin", "external", ["internal", "subpath"], ["parent", "sibling", "index"], "unknown"],
    newlinesBetween: false,
    partitionByNewline: true,
  },
  ignorePatterns: ["pnpm-lock.yaml", "mise.lock", "**/dist/**"],
})
