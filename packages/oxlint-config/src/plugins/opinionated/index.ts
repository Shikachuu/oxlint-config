import { eslintCompatPlugin } from "@oxlint/plugins"
import type { Plugin } from "@oxlint/plugins"

import { honoNoEnvOutsideModuleRule } from "./rules/hono-no-env-outside-module.ts"
import { honoRequireValidatorRule } from "./rules/hono-require-validator.ts"
import { noBarrelFileRule } from "./rules/no-barrel-file.ts"
import { noDeleteRule } from "./rules/no-delete.ts"
import { noEnumRule } from "./rules/no-enum.ts"
import { noFunctionRule } from "./rules/no-function.ts"
import { noUselessElseRule } from "./rules/no-useless-else.ts"
import { rnNoColorLiteralsRule } from "./rules/rn-no-color-literals.ts"
import { rnNoInlineStylesRule } from "./rules/rn-no-inline-styles.ts"
import { rnNoUnusedStylesRule } from "./rules/rn-no-unused-styles.ts"

const opinionatedPlugin: Plugin = eslintCompatPlugin({
  meta: { name: "opinionated" },
  rules: {
    "hono-no-env-outside-module": honoNoEnvOutsideModuleRule,
    "hono-require-validator": honoRequireValidatorRule,
    "no-barrel-file": noBarrelFileRule,
    "no-delete": noDeleteRule,
    "no-enum": noEnumRule,
    "no-function": noFunctionRule,
    "no-useless-else": noUselessElseRule,
    "rn-no-color-literals": rnNoColorLiteralsRule,
    "rn-no-inline-styles": rnNoInlineStylesRule,
    "rn-no-unused-styles": rnNoUnusedStylesRule,
  },
})

export default opinionatedPlugin
