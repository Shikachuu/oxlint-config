import { defineRule } from "@oxlint/plugins"
import type { ESTree, Rule } from "@oxlint/plugins"

const FORBIDDEN_SYMBOL_NAME = "shape"

const containsForbiddenSymbolName = (name: string): boolean => {
  return name.toLowerCase().includes(FORBIDDEN_SYMBOL_NAME)
}

const isBorrowedName = (node: ESTree.Node): boolean => {
  const parent = node.parent

  if (parent?.type === "MemberExpression") {
    return parent.property === node && !parent.computed
  }

  if (parent?.type === "ImportSpecifier") {
    return parent.imported === node && parent.local !== node
  }

  if (parent?.type === "TSQualifiedName") {
    return parent.right === node
  }

  return parent?.type === "JSXAttribute"
}

export const noForbiddenTermInSymbolNamesRule: Rule = defineRule({
  meta: {
    type: "problem",
    docs: {
      description:
        'Disallow the case-insensitive substring "shape" in JavaScript, TypeScript, private, and JSX symbol names.',
    },
    messages: {
      forbiddenSymbolName:
        'Rename symbol "{{name}}" for its domain role; "shape" describes structure rather than ownership.',
    },
  },
  createOnce(context) {
    const reportForbiddenSymbolName = (node: ESTree.Node & { name: string }) => {
      if (!containsForbiddenSymbolName(node.name) || isBorrowedName(node)) {
        return
      }

      context.report({
        node,
        messageId: "forbiddenSymbolName",
        data: { name: node.name },
      })
    }

    return {
      Identifier: reportForbiddenSymbolName,
      PrivateIdentifier: reportForbiddenSymbolName,
      JSXIdentifier: reportForbiddenSymbolName,
    }
  },
})
