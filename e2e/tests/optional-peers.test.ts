import { describe, expect, it } from "vitest"

import { peerFixture, runBin } from "./fixtures.ts"

describe("a project without the optional peers", () => {
  it.each(["core.oxlint.config.ts", "hono.oxlint.config.ts"])("lints with %s, which needs none of them", (config) => {
    const { status, output } = runBin(peerFixture, "oxlint", ["-c", config, "--format", "unix", "src"])

    expect({ status, output }).toEqual({ status: 0, output: "" })
  })

  it("typechecks every entry except oxfmt without @types/node", () => {
    const { status, output } = runBin(peerFixture, "tsc", ["-p", "."])

    expect({ status, output }).toEqual({ status: 0, output: "" })
  })

  it.each([
    {
      config: "react-native.oxlint.config.ts",
      message:
        "@shikachuu/oxlint-config/react-native needs @react-native/eslint-plugin and eslint-plugin-expo. Add them to your devDependencies.",
    },
    {
      config: "playwright.oxlint.config.ts",
      message: "@shikachuu/oxlint-config/playwright needs eslint-plugin-playwright. Add it to your devDependencies.",
    },
  ])("names the missing peers when loading $config", ({ config, message }) => {
    const { status, output } = runBin(peerFixture, "oxlint", ["-c", config, "src"])

    expect({ status, output }).toEqual({ status: 1, output: expect.stringContaining(message) })
  })
})
