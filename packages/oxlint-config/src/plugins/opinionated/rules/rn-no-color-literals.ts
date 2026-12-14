import { defineRule } from "@oxlint/plugins"
import type { ESTree, Rule } from "@oxlint/plugins"

import { objectKeyName } from "../shared/property-name.ts"
import { isInStyle } from "../shared/react-native-styles.ts"

const stringLiterals = (expression: ESTree.Node): Array<ESTree.Node> => {
  if (expression.type === "ConditionalExpression") {
    return [...stringLiterals(expression.consequent), ...stringLiterals(expression.alternate)]
  }

  if (expression.type === "LogicalExpression") {
    return [...stringLiterals(expression.left), ...stringLiterals(expression.right)]
  }

  const isString =
    (expression.type === "Literal" && /^["']/u.test(expression.raw ?? "")) ||
    (expression.type === "TemplateLiteral" && expression.expressions.length === 0)

  return isString ? [expression] : []
}

export const rnNoColorLiteralsRule: Rule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Disallow color string literals in React Native styles; read colors from the theme." },
    messages: {
      colorLiteral: "Replace the `{{key}}` literal with a named color from the theme.",
    },
  },
  createOnce(context) {
    return {
      ObjectExpression(node) {
        if (!isInStyle(node)) {
          return
        }

        for (const property of node.properties) {
          const key = property.type === "Property" ? objectKeyName(property) : null

          if (property.type === "Property" && key !== null && /color/iu.test(key)) {
            for (const literal of stringLiterals(property.value)) {
              context.report({ node: literal, messageId: "colorLiteral", data: { key } })
            }
          }
        }
      },
    }
  },
})
