import { execFileSync, spawnSync } from "node:child_process"
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs"
import { tmpdir } from "node:os"
import { join } from "node:path"
import { z } from "zod/mini"

const packageRoot = join(import.meta.dirname, "..")

const presetConfig = (name: string, entry: string) =>
  `import { ${name} } from "@shikachuu/oxlint-config/${entry}"\n\nexport default defineConfig(${name})`

const presetConfigs = [
  presetConfig("core", "core"),
  presetConfig("hono", "hono"),
  presetConfig("honoJsx", "hono-jsx"),
  presetConfig("react", "react"),
  presetConfig("reactNative", "react-native"),
  'import { core } from "@shikachuu/oxlint-config/core"\nimport { withPlaywright } from "@shikachuu/oxlint-config/playwright"\n\nexport default defineConfig(withPlaywright(core))',
]

const requiredPeers = ["oxlint", "oxlint-tsgolint"]

const allPeers = [
  ...requiredPeers,
  "@react-native/eslint-plugin",
  "eslint-plugin-expo",
  "eslint-plugin-playwright",
  "oxfmt",
  "typescript",
]

const presetsWithoutOptionalPeers = [presetConfig("core", "core"), presetConfig("hono", "hono")]

const missingPeerErrors = [
  {
    config: presetConfig("reactNative", "react-native"),
    message:
      "@shikachuu/oxlint-config/react-native needs @react-native/eslint-plugin and eslint-plugin-expo. Add them to your devDependencies.",
  },
]

const manifestSchema = z.object({ version: z.string() })

const packResultSchema = z.object({ filename: z.string(), files: z.array(z.object({ path: z.string() })) })

const installedVersion = (name: string) =>
  manifestSchema.parse(JSON.parse(readFileSync(join(packageRoot, "node_modules", name, "package.json"), "utf8")))
    .version

const run = (command: string, args: Array<string>, cwd: string) =>
  execFileSync(command, args, { cwd, encoding: "utf8" })

const expectedCodes = ["opinionated(no-enum)", "anti-slop(require-safety-comment-for-type-assertion)"]

const lint = (cwd: string, config: string) => {
  writeFileSync(join(cwd, "oxlint.config.ts"), `import { defineConfig } from "oxlint"\n\n${config}\n`)

  return spawnSync(join(cwd, "node_modules/.bin/oxlint"), ["--format", "unix", "bad.ts"], { cwd, encoding: "utf8" })
}

const expectReport = (cwd: string, config: string) => {
  const result = lint(cwd, config)

  if (result.status !== 1 || !expectedCodes.every((code) => result.stdout.includes(code))) {
    throw new Error(`The packed presets did not report ${expectedCodes.join(", ")}:\n${result.stdout}${result.stderr}`)
  }
}

const expectConfigError = (cwd: string, config: string, message: string) => {
  const result = lint(cwd, config)

  if (result.status === 0 || !`${result.stdout}${result.stderr}`.includes(message)) {
    throw new Error(`The packed preset did not fail with "${message}":\n${result.stdout}${result.stderr}`)
  }
}

const consumer = (root: string, tarball: string, peers: Array<string>) => {
  const cwd = mkdtempSync(join(root, "consumer-"))
  const dependencies = Object.fromEntries(peers.map((name) => [name, installedVersion(name)]))

  writeFileSync(
    join(cwd, "package.json"),
    JSON.stringify({
      name: "smoke",
      private: true,
      type: "module",
      devDependencies: { ...dependencies, "@shikachuu/oxlint-config": `file:${tarball}` },
    }),
  )
  run("pnpm", ["install", "--prefer-offline", "--ignore-workspace"], cwd)
  writeFileSync(
    join(cwd, "bad.ts"),
    'export enum Color {\n  Red = 1,\n}\n\nexport const raw = JSON.parse("1") as number\n',
  )

  return cwd
}

const typesProbe = `import { core } from "@shikachuu/oxlint-config/core"
import { hono } from "@shikachuu/oxlint-config/hono"
import { honoJsx } from "@shikachuu/oxlint-config/hono-jsx"
import { formatter } from "@shikachuu/oxlint-config/oxfmt"
import { withPlaywright } from "@shikachuu/oxlint-config/playwright"
import { react } from "@shikachuu/oxlint-config/react"
import { reactNative } from "@shikachuu/oxlint-config/react-native"
import type { OxlintConfig } from "oxlint"

export const configs: Array<OxlintConfig> = [core, hono, honoJsx, react, reactNative, withPlaywright(core)]
export const ignored: Array<string> = formatter.ignorePatterns
`

const typesConfig = {
  compilerOptions: { module: "nodenext", strict: true, noEmit: true, skipLibCheck: false, types: [] },
  files: ["probe.ts"],
}

const expectPackedFile = (files: Array<{ path: string }>, path: string) => {
  if (!files.some((file) => file.path === path)) {
    throw new Error(`The packed tarball is missing ${path}`)
  }
}

const workspace = mkdtempSync(join(tmpdir(), "oxlint-config-smoke-"))

try {
  const { filename, files } = packResultSchema.parse(
    JSON.parse(run("pnpm", ["pack", "--json", "--pack-destination", workspace], packageRoot)),
  )

  expectPackedFile(files, "dist/plugins/anti-slop/LICENSE")

  const full = consumer(workspace, filename, allPeers)

  writeFileSync(join(full, "probe.ts"), typesProbe)
  writeFileSync(join(full, "tsconfig.json"), JSON.stringify(typesConfig))
  run(join(full, "node_modules/.bin/tsc"), ["-p", "."], full)

  run("node", ["--input-type=module", "--eval", 'await import("@shikachuu/oxlint-config/oxfmt")'], full)

  for (const config of presetConfigs) {
    expectReport(full, config)
  }

  const minimal = consumer(workspace, filename, requiredPeers)

  for (const config of presetsWithoutOptionalPeers) {
    expectReport(minimal, config)
  }

  for (const { config, message } of missingPeerErrors) {
    expectConfigError(minimal, config, message)
  }
} finally {
  rmSync(workspace, { recursive: true, force: true })
}
