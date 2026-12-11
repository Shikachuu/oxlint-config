import { Hono } from "hono"

export const routes = new Hono<{ Bindings: { GREETING: string } }>().get("/", (c) => c.text(c.env.GREETING))
