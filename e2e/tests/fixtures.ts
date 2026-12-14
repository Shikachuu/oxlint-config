import { spawnSync } from "node:child_process"
import { readdirSync } from "node:fs"
import { join } from "node:path"

import { inject } from "vitest"
import type { z } from "zod/mini"

declare module "vitest" {
  interface ProvidedContext {
    stagingRoot: string
  }
}

export const sourceRoot = join(import.meta.dirname, "..")

export const tarballPath = ".pack/oxlint-config.tgz"

export const tarballSpecifier = `file:../../${tarballPath}`

export const fixtureNames = readdirSync(join(sourceRoot, "fixtures"), { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

export const peerFixture = "without-optional-peers"

export const presetFixtures = fixtureNames.filter((name) => name !== peerFixture)

export const sourceDirectory = (fixture: string) => join(sourceRoot, "fixtures", fixture)

export const installedDirectory = (fixture: string) => join(inject("stagingRoot"), "fixtures", fixture)

export const runBin = (fixture: string, bin: string, args: Array<string>) => {
  const cwd = installedDirectory(fixture)
  const result = spawnSync(join(cwd, "node_modules/.bin", bin), args, { cwd, encoding: "utf8", timeout: 120_000 })

  if (result.error !== undefined || result.signal !== null) {
    throw new Error(
      `${bin} ${args.join(" ")} did not finish in fixtures/${fixture}: ${result.error?.message ?? result.signal}`,
      { cause: result.error },
    )
  }

  return { status: result.status, output: `${result.stdout}${result.stderr}`, stdout: result.stdout }
}

export const runOxlint = <Output>(fixture: string, args: Array<string>, schema: z.ZodMiniType<Output>): Output => {
  const { output, stdout } = runBin(fixture, "oxlint", args)

  try {
    return schema.parse(JSON.parse(stdout))
  } catch (error) {
    throw new Error(`oxlint ${args.join(" ")} failed in fixtures/${fixture}:\n${output}`, { cause: error })
  }
}
