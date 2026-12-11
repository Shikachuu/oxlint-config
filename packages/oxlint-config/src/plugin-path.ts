import { extname, join } from "node:path"
import { fileURLToPath } from "node:url"

export const localPlugin = (name: string) =>
  join(import.meta.dirname, "plugins", name, `index${extname(import.meta.filename)}`)

export const packagePlugin = (specifier: string) => fileURLToPath(import.meta.resolve(specifier))
