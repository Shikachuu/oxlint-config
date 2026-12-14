import { readdirSync } from "node:fs"

import { defineConfig } from "tsdown"
import type { UserConfig } from "tsdown"

const presets = ["core", "hono", "hono-jsx", "react", "react-native", "playwright", "oxfmt"]

const plugins = readdirSync("src/plugins", { withFileTypes: true })
  .filter((entry) => entry.isDirectory())
  .map((entry) => entry.name)

const config: UserConfig = defineConfig({
  entry: {
    ...Object.fromEntries(presets.map((name) => [name, `src/${name}.ts`])),
    ...Object.fromEntries(plugins.map((name) => [`plugins/${name}/index`, `src/plugins/${name}/index.ts`])),
  },
  platform: "node",
  dts: true,
  exports: { devExports: true, exclude: ["plugins/**"] },
  copy: [{ from: "src/plugins/anti-slop/LICENSE", to: "dist/plugins/anti-slop" }],
  publint: true,
  attw: { profile: "esm-only" },
  failOnWarn: true,
})

export default config
