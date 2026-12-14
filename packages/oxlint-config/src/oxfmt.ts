import type { OxfmtConfig, SortTailwindcssConfig } from "oxfmt"

import { ignorePatterns } from "./ignore-patterns.ts"

type Formatter = Omit<OxfmtConfig, "sortTailwindcss"> & {
  ignorePatterns: Array<string>
  sortTailwindcss: SortTailwindcssConfig
}

export const formatter: Formatter = {
  printWidth: 120,
  tabWidth: 2,
  useTabs: false,
  endOfLine: "lf",
  bracketSpacing: true,
  singleQuote: false,
  semi: false,
  trailingComma: "all",
  sortImports: {
    groups: ["builtin", "external", ["internal", "subpath"], ["parent", "sibling", "index"], "unknown"],
    newlinesBetween: false,
    partitionByNewline: true,
  },
  sortTailwindcss: {
    functions: ["clsx", "cn", "cva", "tw", "twMerge"],
  },
  ignorePatterns,
}
