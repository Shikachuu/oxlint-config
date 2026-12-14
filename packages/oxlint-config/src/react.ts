import { core, upstreamJsxRules } from "./core.ts"
import { sharedJsxRules } from "./jsx-rules.ts"
import type { Preset } from "./merge.ts"
import { mergeConfigs } from "./merge.ts"

export const react: Preset = mergeConfigs(core, {
  plugins: ["react", "jsx-a11y"],
  rules: {
    ...upstreamJsxRules,
    ...sharedJsxRules,
    "eslint/no-restricted-imports": [
      "error",
      {
        patterns: [{ group: ["hono/jsx", "hono/jsx/*"], message: "React apps render with React, not hono/jsx." }],
      },
    ],
    "react/only-export-components": ["error", { allowConstantExport: true }],
  },
})
