import { readdirSync } from "node:fs"
import { basename, extname, join } from "node:path"

import { describe, expect, it } from "vitest"
import { z } from "zod/mini"

import { installedDirectory, presetFixtures, runBin, runOxlint } from "./fixtures.ts"

const diagnosticsSchema = z.object({
  diagnostics: z.array(z.object({ code: z.string(), filename: z.string() })),
})

const configSchema = z.looseObject({
  plugins: z.array(z.string()),
  jsPlugins: z.array(z.object({ name: z.string() })),
  rules: z.record(z.string(), z.unknown()),
})

const isJsxName = (name: string) => /^(react|react-hooks|jsx-a11y)(\/|$)/u.test(name)

const expectedCode = (file: string) => {
  const [plugin, rule] = basename(file, extname(file)).split("__")

  return `${plugin}(${rule})`
}

const reportedCodes = (fixture: string) => {
  const report = runOxlint(fixture, ["--type-aware", "--format", "json", "invalid"], diagnosticsSchema)

  const codes = new Map<string, Set<string>>()

  for (const { code, filename } of report.diagnostics) {
    codes.set(basename(filename), (codes.get(basename(filename)) ?? new Set()).add(code))
  }

  return codes
}

const printedConfig = (fixture: string) => {
  const config = runOxlint(fixture, ["--print-config"], configSchema)

  return {
    ...config,
    plugins: config.plugins.toSorted(),
    jsPlugins: config.jsPlugins.map((plugin) => plugin.name).toSorted(),
  }
}

describe.each(presetFixtures)("%s preset", (fixture) => {
  it("lints the valid files clean", () => {
    const { status, output } = runBin(fixture, "oxlint", [
      "--type-aware",
      "--deny-warnings",
      "--format",
      "unix",
      "--ignore-pattern",
      "invalid/**",
    ])

    expect({ status, output }).toEqual({ status: 0, output: "" })
  })

  it("typechecks against the published types", () => {
    const { status, output } = runBin(fixture, "tsc", ["-p", "."])

    expect({ status, output }).toEqual({ status: 0, output: "" })
  })

  it("reports the rule each invalid file is named after", () => {
    const codes = reportedCodes(fixture)
    const files = readdirSync(join(installedDirectory(fixture), "invalid"))

    expect(files).not.toHaveLength(0)
    expect(files.filter((file) => codes.get(file)?.has(expectedCode(file)) !== true)).toEqual([])
  })

  it("prints the same resolved config", async () => {
    await expect(`${JSON.stringify(printedConfig(fixture), null, 2)}\n`).toMatchFileSnapshot(
      `__snapshots__/${fixture}.config.json`,
    )
  })
})

describe.each(["core", "hono", "playwright"])("%s preset without JSX", (fixture) => {
  it("enables no React or jsx-a11y rule", () => {
    const config = printedConfig(fixture)

    expect([...config.plugins, ...Object.keys(config.rules)].filter((name) => isJsxName(name))).toEqual([])
  })
})

describe("react-native preset", () => {
  it("turns off the React DOM and class-component rules", () => {
    const { rules } = printedConfig("react-native")
    const domRules = ["react/button-has-type", "react/no-unknown-property", "react/no-direct-mutation-state"]

    expect(domRules.map((name) => rules[name])).toEqual(["allow", "allow", "allow"])
  })
})
