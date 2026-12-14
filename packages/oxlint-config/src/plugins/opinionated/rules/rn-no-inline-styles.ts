import { defineRule } from "@oxlint/plugins"
import type { ESTree, Rule } from "@oxlint/plugins"

import { isStyleAttribute } from "../shared/react-native-styles.ts"

const inlineObjects = (expression: ESTree.Expression): Array<ESTree.ObjectExpression> => {
  if (expression.type === "ObjectExpression") {
    return [expression]
  }

  if (expression.type === "ArrayExpression") {
    return expression.elements.flatMap((element) =>
      element === null || element.type === "SpreadElement" ? [] : inlineObjects(element),
    )
  }

  if (expression.type === "ConditionalExpression") {
    return [...inlineObjects(expression.consequent), ...inlineObjects(expression.alternate)]
  }

  if (expression.type === "LogicalExpression") {
    return [...inlineObjects(expression.left), ...inlineObjects(expression.right)]
  }

  if (expression.type === "TSAsExpression" || expression.type === "TSSatisfiesExpression") {
    return inlineObjects(expression.expression)
  }

  if (expression.type === "ArrowFunctionExpression" && expression.expression) {
    return expression.body.type === "BlockStatement" ? [] : inlineObjects(expression.body)
  }

  return []
}

export const rnNoInlineStylesRule: Rule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Disallow object literals in React Native style props; declare them in `StyleSheet.create`." },
    messages: {
      inlineStyle: "Move this style object into `StyleSheet.create` and reference it by key.",
    },
  },
  createOnce(context) {
    return {
      JSXAttribute(node) {
        if (!isStyleAttribute(node) || node.value?.type !== "JSXExpressionContainer") {
          return
        }

        const { expression } = node.value

        if (expression.type === "JSXEmptyExpression") {
          return
        }

        for (const object of inlineObjects(expression)) {
          context.report({ node: object, messageId: "inlineStyle" })
        }
      },
    }
  },
})
