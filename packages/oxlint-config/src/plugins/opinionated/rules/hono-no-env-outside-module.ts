import { defineRule } from "@oxlint/plugins"
import type { Rule } from "@oxlint/plugins"

const contextNames = new Set(["c", "context", "ctx"])

export const honoNoEnvOutsideModuleRule: Rule = defineRule({
  meta: {
    type: "suggestion",
    docs: {
      description:
        "Disallow reading `c.env` (on a context named `c`, `ctx` or `context`) outside the env module, which parses the bindings once with a schema.",
    },
    messages: {
      envAccess: "Read bindings through the parsed env module (`env.ts`) instead of `{{object}}.env`.",
    },
  },
  createOnce(context) {
    return {
      MemberExpression(node) {
        if (node.computed || node.property.type !== "Identifier" || node.property.name !== "env") {
          return
        }

        if (node.object.type === "Identifier" && contextNames.has(node.object.name)) {
          context.report({ node, messageId: "envAccess", data: { object: node.object.name } })
        }
      },
      VariableDeclarator(node) {
        if (node.id.type !== "ObjectPattern" || node.init?.type !== "Identifier") {
          return
        }

        const { name } = node.init

        const destructuresEnv = node.id.properties.some(
          (property) =>
            property.type === "Property" &&
            !property.computed &&
            property.key.type === "Identifier" &&
            property.key.name === "env",
        )

        if (destructuresEnv && contextNames.has(name)) {
          context.report({ node, messageId: "envAccess", data: { object: name } })
        }
      },
    }
  },
})
