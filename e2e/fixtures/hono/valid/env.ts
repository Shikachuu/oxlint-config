import type { Context } from "hono"

export type Bindings = {
  GREETING: string
}

export const greetingFrom = (c: Context<{ Bindings: Bindings }>) => c.env.GREETING
