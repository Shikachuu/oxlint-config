import { execFileSync } from "node:child_process"
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { dirname, join } from "node:path"
import { fileURLToPath, pathToFileURL } from "node:url"

import { z } from "zod/mini"

import { customPluginNames, generatedNotice, headingAnchor, packageRoot } from "./rules.ts"

const severitySchema = z.enum(["allow", "warn", "deny"])

const rulesSchema = z.record(z.string(), z.union([severitySchema, z.tuple([severitySchema], z.unknown())]))

const printedConfigSchema = z.object({
  jsPlugins: z.array(z.object({ name: z.string(), specifier: z.string() })),
  rules: rulesSchema,
  overrides: z.array(z.object({ files: z.array(z.string()), rules: z.optional(rulesSchema) })),
})

const builtinRulesSchema = z.array(z.object({ scope: z.string(), value: z.string(), docs_url: z.string() }))

const pluginModuleSchema = z.object({
  default: z.object({
    rules: z.record(
      z.string(),
      z.object({ meta: z.optional(z.object({ docs: z.optional(z.object({ url: z.optional(z.string()) })) })) }),
    ),
  }),
})

const packageManifestSchema = z.object({
  homepage: z.optional(z.string()),
  repository: z.optional(
    z.union([
      z.string(),
      z.pipe(
        z.object({ url: z.string() }),
        z.transform((repository) => repository.url),
      ),
    ]),
  ),
})

type PrintedConfig = z.infer<typeof printedConfigSchema>

type Rules = z.infer<typeof rulesSchema>

type Row = {
  rule: string
  severity: string
  options: Array<unknown>
  files: Array<string>
}

type Ruleset = {
  heading: string
  summary: string
  config: string
  baseline?: string
}

const severityNames = { allow: "off", warn: "warn", deny: "error" } as const

const sourceUrl = (file: string) => JSON.stringify(pathToFileURL(join(packageRoot, "src", file)).href)

const presetRuleset = (name: string, entry: string): Ruleset => ({
  heading: name,
  summary: `\`import { ${name} } from "@shikachuu/oxlint-config/${entry}"\``,
  config: `export { ${name} as default } from ${sourceUrl(`${entry}.ts`)}`,
})

const rulesets: Array<Ruleset> = [
  presetRuleset("core", "core"),
  presetRuleset("hono", "hono"),
  presetRuleset("honoJsx", "hono-jsx"),
  presetRuleset("react", "react"),
  presetRuleset("reactNative", "react-native"),
  {
    heading: "withPlaywright",
    summary:
      '`import { withPlaywright } from "@shikachuu/oxlint-config/playwright"` adds these rules on top of any preset. The table shows what it adds to `core` with the default `files`.',
    config: `import { core } from ${sourceUrl("core.ts")}\nimport { withPlaywright } from ${sourceUrl("playwright.ts")}\nexport default withPlaywright(core)`,
    baseline: "core",
  },
]

const oxlint = (args: Array<string>) =>
  execFileSync(join(packageRoot, "node_modules/.bin/oxlint"), args, {
    cwd: packageRoot,
    encoding: "utf8",
    maxBuffer: 64 * 1024 * 1024,
  })

const oxlintVersion = () =>
  oxlint(["--version"])
    .replace(/^Version:/u, "")
    .trim()

const printConfig = (directory: string, config: string): PrintedConfig => {
  const path = join(directory, "oxlint.config.ts")

  writeFileSync(path, `${config}\n`)

  return printedConfigSchema.parse(JSON.parse(oxlint(["-c", path, "--print-config"])))
}

const qualifiedName = (rule: string) => {
  const separator = rule.lastIndexOf("/")

  if (separator === -1) {
    return `eslint/${rule}`
  }

  return `${rule.slice(0, separator).replaceAll("_", "-")}${rule.slice(separator)}`
}

const toRows = (rules: Rules, files: Array<string>): Array<Row> =>
  Object.entries(rules).map(([rule, value]) => {
    const [severity, ...options] = Array.isArray(value) ? value : [value]

    return { rule: qualifiedName(rule), severity: severityNames[severity], options, files }
  })

const byRule = (left: Row, right: Row) => Number(left.rule > right.rule) - Number(left.rule < right.rule)

const configRows = (config: PrintedConfig) =>
  [
    ...toRows(config.rules, []),
    ...config.overrides.flatMap((override) => toRows(override.rules ?? {}, override.files)),
  ].toSorted(byRule)

const rowKey = (row: Row) => JSON.stringify(row)

const builtinDocs = () =>
  new Map(
    builtinRulesSchema
      .parse(JSON.parse(oxlint(["--rules", "--format", "json"])))
      .map((rule) => [`${rule.scope.replaceAll("_", "-")}/${rule.value}`, rule.docs_url]),
  )

const repositoryUrl = (repository: string) =>
  repository
    .replace(/^git\+/u, "")
    .replace(/^git:\/\//u, "https://")
    .replace(/\.git$/u, "")

const packageHomepage = (entry: string): string => {
  const manifestPath = join(entry, "package.json")

  if (existsSync(manifestPath)) {
    const manifest = packageManifestSchema.parse(JSON.parse(readFileSync(manifestPath, "utf8")))

    if (manifest.homepage !== undefined) {
      return manifest.homepage
    }

    if (manifest.repository !== undefined) {
      return repositoryUrl(manifest.repository)
    }
  }

  if (dirname(entry) === entry) {
    throw new Error(`No package.json with a homepage or repository above ${entry}`)
  }

  return packageHomepage(dirname(entry))
}

const pluginDocs = async (specifier: string) => {
  const path = specifier.startsWith("file:") ? fileURLToPath(specifier) : specifier
  const plugin = pluginModuleSchema.parse(await import(pathToFileURL(path).href))
  const fallback = packageHomepage(dirname(path))

  return new Map(Object.entries(plugin.default.rules).map(([name, rule]) => [name, rule.meta?.docs?.url ?? fallback]))
}

const createDocsResolver = () => {
  const builtins = builtinDocs()
  const plugins = new Map<string, Promise<Map<string, string>>>()

  return async (row: Row, jsPlugins: PrintedConfig["jsPlugins"]) => {
    const separator = row.rule.lastIndexOf("/")
    const scope = row.rule.slice(0, separator)
    const name = row.rule.slice(separator + 1)
    const builtin = builtins.get(row.rule)

    if (builtin !== undefined) {
      return builtin
    }

    if (customPluginNames.includes(scope)) {
      return `RULES.md#${headingAnchor(row.rule)}`
    }

    const specifier = jsPlugins.find((plugin) => plugin.name === scope)?.specifier

    if (specifier === undefined) {
      throw new Error(`No documentation source for ${row.rule}`)
    }

    const docs = plugins.get(specifier) ?? pluginDocs(specifier)

    plugins.set(specifier, docs)

    const url = (await docs).get(name)

    if (url === undefined) {
      throw new Error(`${scope} does not define ${name}`)
    }

    return url
  }
}

const cell = (text: string) => text.replaceAll("|", String.raw`\|`)

const code = (text: string) => {
  if (text === "") {
    return ""
  }

  const fence = "`".repeat(Math.max(0, ...(text.match(/`+/gu) ?? []).map((run) => run.length)) + 1)

  const padding = text.startsWith("`") || text.endsWith("`") ? " " : ""

  return `${fence}${padding}${cell(text)}${padding}${fence}`
}

const optionsCell = (options: Array<unknown>) => {
  if (options.length === 0) {
    return ""
  }

  return code(JSON.stringify(options.length === 1 ? options[0] : options))
}

const tableRow = (row: Row, url: string) =>
  `| [${row.rule}](${url}) | ${row.severity} | ${optionsCell(row.options)} | ${code(row.files.join(", "))} |`

const renderSection = async (
  ruleset: Ruleset,
  configs: Map<string, PrintedConfig>,
  resolveDocs: ReturnType<typeof createDocsResolver>,
) => {
  const config = configs.get(ruleset.heading)
  const baselineConfig = ruleset.baseline === undefined ? undefined : configs.get(ruleset.baseline)

  if (config === undefined) {
    throw new Error(`${ruleset.heading} was not resolved`)
  }

  const baseline = new Set(baselineConfig === undefined ? [] : configRows(baselineConfig).map((row) => rowKey(row)))
  const rows = configRows(config).filter((row) => !baseline.has(rowKey(row)))
  const lines = await Promise.all(rows.map(async (row) => tableRow(row, await resolveDocs(row, config.jsPlugins))))

  return [
    `## ${ruleset.heading}\n`,
    `${ruleset.summary}\n`,
    "| Rule | Severity | Options | Files |",
    "| ---- | -------- | ------- | ----- |",
    ...lines,
    "",
  ].join("\n")
}

export const renderRulesets = async (): Promise<string> => {
  const directory = mkdtempSync(join(tmpdir(), "oxlint-config-rulesets-"))

  try {
    const configs = new Map(rulesets.map((ruleset) => [ruleset.heading, printConfig(directory, ruleset.config)]))
    const resolveDocs = createDocsResolver()
    const sections = await Promise.all(rulesets.map((ruleset) => renderSection(ruleset, configs, resolveDocs)))

    return [
      "# Rulesets\n",
      `${generatedNotice("rulesets.ts")}\n`,
      `Every rule each preset sets, resolved with \`oxlint --print-config\` from oxlint ${oxlintVersion()}. This includes the rules the enabled categories turn on. A rule with files comes from an override that applies only to those globs.\n`,
      ...rulesets.map((ruleset) => `- [${ruleset.heading}](#${headingAnchor(ruleset.heading)})`),
      "",
      ...sections,
    ].join("\n")
  } finally {
    rmSync(directory, { recursive: true, force: true })
  }
}

if (import.meta.main) {
  writeFileSync(join(packageRoot, "RULESETS.md"), await renderRulesets())
}
