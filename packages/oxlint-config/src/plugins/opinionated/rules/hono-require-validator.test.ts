import { tester } from "../../rule-tester.ts"
import { honoRequireValidatorRule } from "./hono-require-validator.ts"

const unvalidated = (reader: string) => ({ messageId: "unvalidated", data: { reader } })

tester.run("opinionated/hono-require-validator", honoRequireValidatorRule, {
  valid: [
    "app.post('/', validator('json', parse), (c) => c.json(c.req.valid('json')))",
    "app.get('/:id', (c) => c.text(c.req.param('id')))",
    "app.get('/', (c) => c.text(c.req.header('accept') ?? ''))",
    "app.get('/', (c) => c.text(c.req.url))",
    "const body = await response.json()",
    "const body = await request.json()",
    "c.req.raw.headers.get('x')",
  ],
  invalid: [
    {
      name: "json body",
      code: "app.post('/', async (c) => c.json(await c.req.json()))",
      errors: [unvalidated("json")],
    },
    { name: "text body", code: "const body = await c.req.text()", errors: [unvalidated("text")] },
    { name: "form data", code: "const form = await ctx.req.formData()", errors: [unvalidated("formData")] },
    { name: "parse body", code: "const body = await c.req.parseBody()", errors: [unvalidated("parseBody")] },
    { name: "array buffer", code: "const bytes = await c.req.arrayBuffer()", errors: [unvalidated("arrayBuffer")] },
    { name: "blob", code: "const file = await c.req.blob()", errors: [unvalidated("blob")] },
    { name: "query", code: "const page = c.req.query('page')", errors: [unvalidated("query")] },
    { name: "queries", code: "const tags = c.req.queries('tag')", errors: [unvalidated("queries")] },
    { name: "raw request", code: "const body = await c.req.raw.json()", errors: [unvalidated("json")] },
    { name: "computed reader", code: "const body = await c.req['json']()", errors: [unvalidated("json")] },
    { name: "computed req", code: "const body = await c['req'].json()", errors: [unvalidated("json")] },
  ],
})
