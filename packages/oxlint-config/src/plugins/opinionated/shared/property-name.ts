import type { ESTree } from "@oxlint/plugins"

export const memberPropertyName = (member: ESTree.MemberExpression): string | null => {
  if (!member.computed) {
    return member.property.type === "Identifier" ? member.property.name : null
  }

  return member.property.type === "Literal" ? String(member.property.value) : null
}

export const objectKeyName = (property: ESTree.ObjectProperty | ESTree.ObjectMethodProperty): string | null => {
  if (property.computed) {
    return null
  }

  if (property.key.type === "Identifier") {
    return property.key.name
  }

  return property.key.type === "Literal" ? String(property.key.value) : null
}
