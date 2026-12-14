import { upstreamJsxRules } from "./core.ts"
import { hono } from "./hono.ts"
import { legacyClassComponentRules, reactCompilerRules, sharedJsxRules } from "./jsx-rules.ts"
import type { Preset } from "./merge.ts"
import { mergeConfigs, pickRules } from "./merge.ts"

const reactOnlyRules = new Set([...reactCompilerRules, ...legacyClassComponentRules])

export const honoJsx: Preset = mergeConfigs(hono, {
  plugins: ["react", "jsx-a11y"],
  rules: {
    ...pickRules(upstreamJsxRules, (name) => !reactOnlyRules.has(name)),
    ...Object.fromEntries([...reactOnlyRules].map((name) => [name, "off"])),
    ...sharedJsxRules,
  },
})
