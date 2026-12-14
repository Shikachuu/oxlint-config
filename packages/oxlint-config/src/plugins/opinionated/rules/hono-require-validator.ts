import { defineRule } from "@oxlint/plugins"
import type { ESTree, Rule } from "@oxlint/plugins"

import { memberPropertyName } from "../shared/property-name.ts"

const unvalidatedReaders = new Set(["arrayBuffer", "blob", "formData", "json", "parseBody", "queries", "query", "text"])

const isRequestObject = (expression: ESTree.Expression): boolean => {
  if (expression.type !== "MemberExpression") {
    return false
  }

  const name = memberPropertyName(expression)

  return name === "req" || (name === "raw" && isRequestObject(expression.object))
}

export const honoRequireValidatorRule: Rule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description: "Disallow reading the Hono request body or query directly; parse it with a validator middleware.",
    },
    messages: {
      unvalidated:
        "Read `{{reader}}` input through a validator middleware (`validator()` or `zValidator()`) and `c.req.valid()`.",
    },
  },
  createOnce(context) {
    return {
      CallExpression(node) {
        const { callee } = node

        if (callee.type !== "MemberExpression" || !isRequestObject(callee.object)) {
          return
        }

        const reader = memberPropertyName(callee)

        if (reader !== null && unvalidatedReaders.has(reader)) {
          context.report({ node, messageId: "unvalidated", data: { reader } })
        }
      },
    }
  },
})
