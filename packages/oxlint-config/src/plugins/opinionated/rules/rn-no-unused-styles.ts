import { defineRule } from "@oxlint/plugins"
import type { Rule } from "@oxlint/plugins"
import type { ESTree, Variable } from "@oxlint/plugins"

import { memberPropertyName, objectKeyName } from "../shared/property-name.ts"
import { isStyleSheetCreate } from "../shared/react-native-styles.ts"

const declaredStyles = (object: ESTree.ObjectExpression): Map<string, ESTree.Node> | null => {
  const styles = new Map<string, ESTree.Node>()

  for (const property of object.properties) {
    if (property.type !== "Property") {
      return null
    }

    const key = objectKeyName(property)

    if (key === null) {
      return null
    }

    styles.set(key, property)
  }

  return styles
}

const readStyleKeys = (variable: Variable): Set<string> | null => {
  const used = new Set<string>()

  for (const reference of variable.references.filter((candidate) => !candidate.init)) {
    const { parent } = reference.identifier

    if (parent.type !== "MemberExpression" || parent.object !== reference.identifier) {
      return null
    }

    const key = memberPropertyName(parent)

    if (key === null) {
      return null
    }

    used.add(key)
  }

  return used
}

export const rnNoUnusedStylesRule: Rule = defineRule({
  meta: {
    type: "suggestion",
    docs: { description: "Disallow `StyleSheet.create` entries that the file never reads." },
    messages: {
      unusedStyle: "Delete the unused style `{{key}}`.",
    },
  },
  createOnce(context) {
    return {
      VariableDeclarator(node) {
        const init =
          node.init?.type === "TSAsExpression" || node.init?.type === "TSSatisfiesExpression"
            ? node.init.expression
            : node.init

        if (node.id.type !== "Identifier" || init === null || !isStyleSheetCreate(init)) {
          return
        }

        if (node.parent.type === "VariableDeclaration" && node.parent.parent.type === "ExportNamedDeclaration") {
          return
        }

        const [definition] = init.arguments

        if (definition?.type !== "ObjectExpression") {
          return
        }

        const styles = declaredStyles(definition)
        const [variable] = context.sourceCode.getDeclaredVariables(node)

        if (styles === null || variable === undefined) {
          return
        }

        const used = readStyleKeys(variable)

        if (used === null) {
          return
        }

        for (const [key, property] of styles) {
          if (!used.has(key)) {
            context.report({ node: property, messageId: "unusedStyle", data: { key } })
          }
        }
      },
    }
  },
})
