import { Hono } from "hono"

export const routes = new Hono().get("/greet", (c) => c.text(c.req.query("name") ?? ""))
