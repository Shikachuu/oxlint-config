import type { ExternalPluginEntry, OxlintConfig, OxlintOverride } from "oxlint"

export type Rules = NonNullable<OxlintConfig["rules"]>

export type Plugins = NonNullable<OxlintConfig["plugins"]>

export type PluginEntry = { name: string; specifier: string }

export type Preset = OxlintConfig & {
  plugins: Plugins
  jsPlugins: Array<ExternalPluginEntry>
  ignorePatterns: Array<string>
  rules: Rules
  overrides: Array<OxlintOverride>
}

const uniqueJsPlugins = (entries: Array<ExternalPluginEntry>) => [
  ...new Map(entries.map((entry) => [JSON.stringify(entry), entry])).values(),
]

export const toPreset = (config: OxlintConfig): Preset => ({
  ...config,
  plugins: config.plugins ?? [],
  jsPlugins: config.jsPlugins ?? [],
  ignorePatterns: config.ignorePatterns ?? [],
  rules: config.rules ?? {},
  overrides: config.overrides ?? [],
})

export const mergeConfigs = (base: Preset, layer: OxlintConfig): Preset => ({
  ...base,
  ...layer,
  plugins: [...new Set([...base.plugins, ...(layer.plugins ?? [])])],
  jsPlugins: uniqueJsPlugins([...base.jsPlugins, ...(layer.jsPlugins ?? [])]),
  ignorePatterns: [...new Set([...base.ignorePatterns, ...(layer.ignorePatterns ?? [])])],
  categories: { ...base.categories, ...layer.categories },
  env: { ...base.env, ...layer.env },
  globals: { ...base.globals, ...layer.globals },
  options: { ...base.options, ...layer.options },
  rules: { ...base.rules, ...layer.rules },
  overrides: [...base.overrides, ...(layer.overrides ?? [])],
})

const omitRules = (rules: Rules, isOmitted: (name: string) => boolean): Rules =>
  Object.fromEntries(Object.entries(rules).filter(([name]) => !isOmitted(name)))

export const pickRules = (rules: Rules, isPicked: (name: string) => boolean): Rules =>
  Object.fromEntries(Object.entries(rules).filter(([name]) => isPicked(name)))

export const withoutPlugins = (preset: Preset, plugins: Plugins, isPluginRule: (name: string) => boolean): Preset => ({
  ...preset,
  plugins: preset.plugins.filter((plugin) => !plugins.includes(plugin)),
  rules: omitRules(preset.rules, isPluginRule),
  overrides: preset.overrides.map((override) => ({
    ...override,
    rules: override.rules === undefined ? undefined : omitRules(override.rules, isPluginRule),
  })),
})
