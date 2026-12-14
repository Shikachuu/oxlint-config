import type { OxlintConfig } from "oxlint"

import { core } from "@shikachuu/oxlint-config/core"

const config: OxlintConfig = {
  ...core,
  ignorePatterns: [...core.ignorePatterns, "fixtures/**"],
  overrides: [
    ...core.overrides,
    {
      files: ["tests/fixtures.ts"],
      rules: { "typescript/consistent-type-definitions": "off" },
    },
  ],
}

export default config
