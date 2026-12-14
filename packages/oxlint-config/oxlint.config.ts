import type { OxlintConfig } from "oxlint"

import { core } from "./src/core.ts"

const config: OxlintConfig = {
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
}

export default config
