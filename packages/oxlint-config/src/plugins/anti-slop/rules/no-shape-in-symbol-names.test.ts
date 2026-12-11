import { tester } from "../../rule-tester.ts"

import { noForbiddenTermInSymbolNamesRule } from "./no-shape-in-symbol-names.ts"

const error = { messageId: "forbiddenSymbolName" }

tester.run("anti-slop/no-shape-in-symbol-names", noForbiddenTermInSymbolNamesRule, {
  valid: [
    "declare const schema: ExternalSchema; const field = schema.shape.id;",
    "declare const outer: External; const value = outer.inner.shape;",
    "declare const schema: ExternalSchema; schema.shape.id.parse('x');",
    "const owner = { id: 1 }; const value = owner.id;",
    "import { ZodRawShape as RawFields } from 'zod'; type Fields = RawFields;",
    "import type { z } from 'zod'; type Fields = z.ZodRawShape;",
    "declare const schema: External; type Fields = typeof schema.shape;",
  ],
  invalid: [
    { code: "const shape = 1;", errors: [error] },
    { code: "function shapeOf() {}", errors: [error] },
    { code: "type PayloadShape = { id: string };", errors: [error] },
    { code: "type Payload = { shape: string };", errors: [error] },
    { code: "import { ZodRawShape } from 'zod'; type Fields = ZodRawShape;", errors: 2 },
    {
      code: "declare const owner: External; const shape = 'field'; const value = owner[shape];",
      errors: 2,
    },
  ],
})
