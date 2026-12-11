import { describe, expect, it } from "vitest"

import { core } from "./core.ts"
import { mergeConfigs, toPreset, withoutPlugins } from "./merge.ts"
import { withPlaywright } from "./playwright.ts"

describe("mergeConfigs", () => {
  it("keeps one entry per JS plugin when a layer repeats it", () => {
    const twice = withPlaywright(withPlaywright(core))
    const playwrightEntries = twice.jsPlugins.filter((entry) => JSON.stringify(entry).includes('"playwright"'))

    expect(playwrightEntries).toHaveLength(1)
  })

  it("lets the later layer win a rule", () => {
    const merged = mergeConfigs(toPreset({ rules: { "eslint/no-console": "error" } }), {
      rules: { "eslint/no-console": "off" },
    })

    expect(merged.rules).toEqual({ "eslint/no-console": "off" })
  })
})

describe("withoutPlugins", () => {
  it("removes the plugin and its rules from the top level and every override", () => {
    const preset = toPreset({
      plugins: ["react", "unicorn"],
      rules: { "react/jsx-key": "error", "unicorn/no-null": "error" },
      overrides: [{ files: ["*.tsx"], rules: { "react/no-danger": "error" } }, { files: ["*.ts"] }],
    })

    const stripped = withoutPlugins(preset, ["react"], (name) => name.startsWith("react/"))

    expect(stripped).toMatchObject({
      plugins: ["unicorn"],
      rules: { "unicorn/no-null": "error" },
      overrides: [
        { files: ["*.tsx"], rules: {} },
        { files: ["*.ts"], rules: undefined },
      ],
    })
  })
})

describe("withPlaywright", () => {
  it("scopes the rules to e2e/**/*.ts by default", () => {
    expect(withPlaywright(core).overrides.at(-1)?.files).toEqual(["e2e/**/*.ts"])
  })
})
