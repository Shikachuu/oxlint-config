import { isAbsolute } from "node:path"

import { describe, expect, it } from "vitest"

import { peerPlugins } from "./plugin-path.ts"

describe("peerPlugins", () => {
  it("resolves installed plugins to absolute file paths", () => {
    const plugins = peerPlugins("playwright", { playwright: "eslint-plugin-playwright" })

    expect(plugins).toEqual([{ name: "playwright", specifier: expect.stringMatching(/eslint-plugin-playwright/u) }])
    expect(plugins.map((plugin) => isAbsolute(plugin.specifier))).toEqual([true])
  })

  it("names every missing plugin and the preset that needs it", () => {
    expect(() =>
      peerPlugins("react-native", {
        first: "@shikachuu/not-installed",
        playwright: "eslint-plugin-playwright",
        second: "not-installed-either",
        third: "not-installed-at-all",
      }),
    ).toThrow(
      "@shikachuu/oxlint-config/react-native needs @shikachuu/not-installed, not-installed-either, and not-installed-at-all. Add them to your devDependencies.",
    )
  })

  it("uses the singular for one missing plugin", () => {
    expect(() => peerPlugins("playwright", { playwright: "not-installed" })).toThrow(
      "@shikachuu/oxlint-config/playwright needs not-installed. Add it to your devDependencies.",
    )
  })

  it("rethrows resolution errors for installed packages", () => {
    expect(() => peerPlugins("playwright", { broken: "@oxlint/plugins/not-exported" })).toThrow(
      expect.objectContaining({ code: "ERR_PACKAGE_PATH_NOT_EXPORTED" }),
    )
  })
})
