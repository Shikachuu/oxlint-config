import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"

import type { PluginEntry } from "./merge.ts"

export const localPlugin = (name: string): string =>
  join(import.meta.dirname, "plugins", name, `index${extname(import.meta.filename)}`)

const packageList = new Intl.ListFormat("en", { type: "conjunction" })

export const peerPlugins = (entry: string, plugins: Record<string, string>): Array<PluginEntry> => {
  const found: Array<PluginEntry> = []
  const missing: Array<string> = []

  for (const [name, specifier] of Object.entries(plugins)) {
    try {
      found.push({ name, specifier: fileURLToPath(import.meta.resolve(specifier)) })
    } catch (error) {
      if (!(error instanceof Error && "code" in error && error.code === "ERR_MODULE_NOT_FOUND")) {
        throw error
      }

      missing.push(specifier)
    }
  }

  if (missing.length > 0) {
    throw new Error(
      `@shikachuu/oxlint-config/${entry} needs ${packageList.format(missing)}. Add ${missing.length === 1 ? "it" : "them"} to your devDependencies.`,
    )
  }

  return found
}
