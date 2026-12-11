import { defineConfig } from "oxlint"

import { core } from "./src/core.ts"

export default defineConfig({
  ...core,
  ignorePatterns: [...core.ignorePatterns, "dist/**"],
  overrides: [
    ...core.overrides,
    {
      files: ["src/plugins/*/index.ts"],
      rules: { "import/no-default-export": "off" },
    },
    {
      files: ["src/plugins/rule-tester.ts"],
      rules: { "vitest/valid-describe-callback": "off", "vitest/valid-title": "off" },
    },
  ],
})
