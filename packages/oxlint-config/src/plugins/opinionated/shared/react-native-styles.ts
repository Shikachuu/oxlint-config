import type { ESTree } from "@oxlint/plugins"

import { memberPropertyName } from "./property-name.ts"

export const isStyleSheetCreate = (node: ESTree.Node): node is ESTree.CallExpression =>
  node.type === "CallExpression" &&
  node.callee.type === "MemberExpression" &&
  node.callee.object.type === "Identifier" &&
  node.callee.object.name === "StyleSheet" &&
  memberPropertyName(node.callee) === "create"

export const isStyleAttribute = (node: ESTree.Node): node is ESTree.JSXAttribute =>
  node.type === "JSXAttribute" && node.name.type === "JSXIdentifier" && /style$/iu.test(node.name.name)

export const isInStyle = (node: ESTree.Node): boolean => {
  if (isStyleSheetCreate(node) || isStyleAttribute(node)) {
    return true
  }

  return node.type !== "Program" && isInStyle(node.parent)
}
