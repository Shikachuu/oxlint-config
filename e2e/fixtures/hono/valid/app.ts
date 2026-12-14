import { Hono } from "hono"
import { validator } from "hono/validator"

import { greetingFrom } from "./env.ts"
import type { Bindings } from "./env.ts"

const app = new Hono<{ Bindings: Bindings }>()

const nameFrom = (value: Record<string, string | Array<string>>) => {
  const { name } = value

  return { name: Array.isArray(name) ? name.join(" ") : (name ?? "") }
}

export const routes = app.get("/greet", validator("query", nameFrom), (c) =>
  c.text(`${greetingFrom(c)}, ${c.req.valid("query").name}`),
)
