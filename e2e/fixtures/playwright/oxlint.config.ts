import { defineConfig } from "oxlint"

import { core } from "@shikachuu/oxlint-config/core"
import { withPlaywright } from "@shikachuu/oxlint-config/playwright"

export default defineConfig(withPlaywright(core, { files: ["valid/**/*.ts", "invalid/**/*.ts"] }))
