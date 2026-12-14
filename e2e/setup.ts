import { spawnSync } from "node:child_process"
import { cpSync, mkdirSync, mkdtempSync, rmSync } from "node:fs"
import { tmpdir } from "node:os"
import { basename, join } from "node:path"

import type { TestProject } from "vitest/node"

import { fixtureNames, sourceRoot, tarballPath } from "./tests/fixtures.ts"

const repositoryRoot = join(sourceRoot, "..")

const pnpm = (args: Array<string>, cwd: string) => {
  const result = spawnSync("pnpm", args, { cwd, encoding: "utf8", timeout: 300_000 })

  if (result.status !== 0) {
    throw new Error(`pnpm ${args.join(" ")} failed in ${cwd}:\n${result.stdout}${result.stderr}`, {
      cause: result.error,
    })
  }
}

export const setup = (project: TestProject) => {
  const stagingRoot = mkdtempSync(join(tmpdir(), "oxlint-config-e2e-"))

  mkdirSync(join(stagingRoot, ".pack"))
  pnpm(["--filter", "@shikachuu/oxlint-config", "build"], repositoryRoot)
  pnpm(["pack", "--out", join(stagingRoot, tarballPath)], join(repositoryRoot, "packages/oxlint-config"))
  cpSync(join(sourceRoot, "fixtures"), join(stagingRoot, "fixtures"), {
    recursive: true,
    filter: (path) => basename(path) !== "node_modules",
  })

  for (const fixture of fixtureNames) {
    pnpm(
      ["install", "--ignore-workspace", "--prefer-offline", "--config.lockfile=false"],
      join(stagingRoot, "fixtures", fixture),
    )
  }

  project.provide("stagingRoot", stagingRoot)

  return () => {
    rmSync(stagingRoot, { recursive: true, force: true })
  }
}
