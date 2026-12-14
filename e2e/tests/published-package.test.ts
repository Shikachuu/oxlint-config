import { existsSync } from "node:fs"
import { join } from "node:path"

import { describe, expect, it } from "vitest"

import { installedDirectory, runBin } from "./fixtures.ts"

describe("the published package", () => {
  it("ships the license of the vendored anti-slop rules", () => {
    const license = join(
      installedDirectory("core"),
      "node_modules/@shikachuu/oxlint-config/dist/plugins/anti-slop/LICENSE",
    )

    expect(existsSync(license)).toBe(true)
  })

  it("formats with the shared oxfmt config", () => {
    const { status, output } = runBin("core", "oxfmt", ["--check", "valid"])

    expect({ status, output }).toEqual({
      status: 0,
      output: expect.stringContaining("All matched files use the correct format."),
    })
  })
})
