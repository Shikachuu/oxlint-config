import { core } from "./core.ts"
import { mergeConfigs } from "./merge.ts"

export const hono = mergeConfigs(core, {
  rules: {
    "eslint/no-restricted-imports": [
      "error",
      {
        patterns: [
          {
            group: ["react", "react/*", "react-dom", "react-dom/*"],
            message: "Hono apps render with hono/jsx; React does not belong here.",
          },
        ],
      },
    ],
    "opinionated/hono-no-env-outside-module": "error",
    "opinionated/hono-require-validator": "error",
  },
  overrides: [
    {
      files: ["src/index.{ts,tsx}", "src/worker.{ts,tsx}"],
      rules: { "import/no-default-export": "off" },
    },
    {
      files: ["**/env.ts"],
      rules: { "node/no-process-env": "off", "opinionated/hono-no-env-outside-module": "off" },
    },
  ],
})
