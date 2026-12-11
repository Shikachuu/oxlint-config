import { defineConfig } from "oxfmt"

import { formatter } from "@shikachuu/oxlint-config/oxfmt"

export default defineConfig({
  ...formatter,
  ignorePatterns: [...formatter.ignorePatterns, "pnpm-lock.yaml", "mise.lock", "**/dist/**", "**/__snapshots__/**"],
})
