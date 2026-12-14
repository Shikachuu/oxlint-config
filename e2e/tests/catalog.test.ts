import { readFileSync } from "node:fs"
import { join } from "node:path"

import { expect, it } from "vitest"
import { parse } from "yaml"
import { z } from "zod/mini"

import { fixtureNames, sourceDirectory, tarballSpecifier } from "./fixtures.ts"

const workspaceSchema = z.object({ catalog: z.record(z.string(), z.string()) })

const manifestSchema = z.object({ devDependencies: z.record(z.string(), z.string()) })

const { catalog } = workspaceSchema.parse(
  parse(readFileSync(join(import.meta.dirname, "../../pnpm-workspace.yaml"), "utf8")),
)

it.each(fixtureNames)("%s fixture pins the workspace catalog versions", (fixture) => {
  const { devDependencies } = manifestSchema.parse(
    JSON.parse(readFileSync(join(sourceDirectory(fixture), "package.json"), "utf8")),
  )

  expect(devDependencies["@shikachuu/oxlint-config"]).toBe(tarballSpecifier)

  const pinned = Object.keys(devDependencies).filter((name) => name !== "@shikachuu/oxlint-config")

  expect(Object.fromEntries(pinned.map((name) => [name, devDependencies[name]]))).toEqual(
    Object.fromEntries(pinned.map((name) => [name, catalog[name]])),
  )
})
