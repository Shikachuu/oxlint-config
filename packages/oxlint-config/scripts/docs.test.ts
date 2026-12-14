import { readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, it } from "vitest"

import { packageRoot, renderRules } from "./rules.ts"
import { renderRulesets } from "./rulesets.ts"

const committed = (file: string) => readFileSync(join(packageRoot, file), "utf8")

it("RULES.md matches the bundled plugins, run `pnpm generate:docs` to update it", () => {
  expect(renderRules()).toBe(committed("RULES.md"))
})

it("RULESETS.md matches the resolved presets, run `pnpm generate:docs` to update it", { timeout: 60_000 }, async () => {
  expect(await renderRulesets()).toBe(committed("RULESETS.md"))
})
