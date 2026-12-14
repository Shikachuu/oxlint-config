import cloudflare from "@cloudflare/oxlint-config"

import { ignorePatterns } from "./ignore-patterns.ts"
import type { Preset, Rules } from "./merge.ts"
import { mergeConfigs, pickRules, toPreset, withoutPlugins } from "./merge.ts"
import { localPlugin } from "./plugin-path.ts"

const isJsxRule = (name: string) =>
  name.startsWith("react/") || name.startsWith("jsx-a11y/") || name === "@nkzw/require-use-effect-arguments"

const upstream = toPreset(cloudflare)

export const upstreamJsxRules: Rules = pickRules(upstream.rules, isJsxRule)

export const core: Preset = mergeConfigs(withoutPlugins(upstream, ["react", "jsx-a11y"], isJsxRule), {
  ignorePatterns,
  plugins: ["eslint", "typescript", "unicorn", "oxc", "import", "promise", "node", "vitest"],
  jsPlugins: [
    { name: "anti-slop", specifier: localPlugin("anti-slop") },
    { name: "opinionated", specifier: localPlugin("opinionated") },
  ],
  categories: {
    correctness: "error",
    suspicious: "error",
    perf: "error",
    pedantic: "error",
  },
  rules: {
    "eslint/default-case-last": "error",
    "eslint/max-lines": ["error", { max: 500 }],
    "eslint/max-lines-per-function": ["error", { max: 100 }],
    "eslint/no-extra-label": "error",
    "eslint/no-label-var": "error",
    "eslint/no-labels": "error",
    "eslint/no-lone-blocks": "error",
    "eslint/no-nested-ternary": "error",
    "eslint/no-proto": "error",
    "eslint/no-sequences": "error",
    "eslint/no-template-curly-in-string": "error",
    "eslint/no-use-before-define": ["error", { functions: false, classes: false, variables: false }],
    "eslint/no-useless-computed-key": "error",
    "eslint/prefer-exponentiation-operator": "error",
    "eslint/prefer-numeric-literals": "error",
    "eslint/prefer-regex-literals": "error",
    "eslint/prefer-template": "error",
    "import/max-dependencies": ["error", { max: 20 }],
    "import/no-default-export": "error",
    "import/no-namespace": "error",
    "import/no-unassigned-import": ["error", { allow: ["**/*.css"] }],
    "node/no-process-env": "error",
    "promise/prefer-await-to-then": ["error", { strict: true }],
    "typescript/adjacent-overload-signatures": "error",
    "typescript/consistent-type-definitions": ["error", "type"],
    "typescript/consistent-type-exports": "error",
    "typescript/dot-notation": "error",
    "typescript/no-empty-interface": "error",
    "typescript/no-invalid-void-type": "error",
    "typescript/prefer-function-type": "error",
    "typescript/prefer-optional-chain": "error",
    "typescript/prefer-readonly-parameter-types": "off",
    "unicorn/no-document-cookie": "error",
    "unicorn/no-negated-condition": "error",
    "unicorn/no-new-array": "error",
    "unicorn/prefer-dom-node-text-content": "error",

    "opinionated/no-barrel-file": "error",
    "opinionated/no-delete": "error",
    "opinionated/no-enum": "error",
    "opinionated/no-function": "error",
    "opinionated/no-useless-else": "error",

    "anti-slop/no-module-mocking": "error",
    "anti-slop/no-runtime-typeof": "error",
    "anti-slop/no-shape-in-symbol-names": "error",
    "anti-slop/no-unknown-parameters": "error",
    "anti-slop/require-readable-spacing": "error",
    "anti-slop/require-safety-comment-for-type-assertion": "error",
  },
  overrides: [
    {
      files: ["**/*.config.{ts,mts,js,mjs}"],
      rules: {
        "import/no-default-export": "off",
        "node/no-process-env": "off",
      },
    },
    {
      files: ["**/*.test.{ts,tsx}"],
      rules: {
        "vitest/no-duplicate-hooks": "error",
        "vitest/no-focused-tests": "error",
        "vitest/no-identical-title": "error",
      },
    },
  ],
})
