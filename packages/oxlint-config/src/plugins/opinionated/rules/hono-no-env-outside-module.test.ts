import { tester } from "../../rule-tester.ts"
import { honoNoEnvOutsideModuleRule } from "./hono-no-env-outside-module.ts"

const envAccess = (object: string) => ({ messageId: "envAccess", data: { object } })

tester.run("opinionated/hono-no-env-outside-module", honoNoEnvOutsideModuleRule, {
  valid: [
    "const url = env.DATABASE_URL",
    "const mode = import.meta.env.MODE",
    "const home = process.env.HOME",
    "const { HOME } = process.env",
    "const { env } = process",
    "const value = config['env']",
    "const { req } = c",
    "const spawnEnv = options.env",
    "const { env } = config",
    "const bindings = Bun.env",
  ],
  invalid: [
    { name: "member access", code: "const db = c.env.DB", errors: [envAccess("c")] },
    { name: "whole bindings", code: "const bindings = ctx.env", errors: [envAccess("ctx")] },
    { name: "destructured bindings", code: "const { DB } = c.env", errors: [envAccess("c")] },
    { name: "destructured env", code: "const { env } = c", errors: [envAccess("c")] },
    { name: "context name", code: "const db = context.env.DB", errors: [envAccess("context")] },
  ],
})
