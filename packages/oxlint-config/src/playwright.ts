import type { OxlintConfig } from "oxlint"

import { mergeConfigs } from "./merge.ts"
import type { Preset } from "./merge.ts"
import { packagePlugin } from "./plugin-path.ts"

const playwrightRules: NonNullable<OxlintConfig["rules"]> = {
  "playwright/consistent-spacing-between-blocks": "error",
  "playwright/expect-expect": "error",
  "playwright/max-expects": ["error", { max: 8 }],
  "playwright/max-nested-describe": ["error", { max: 2 }],
  "playwright/missing-playwright-await": "error",
  "playwright/no-action-timeout": "error",
  "playwright/no-commented-out-tests": "error",
  "playwright/no-conditional-expect": "error",
  "playwright/no-conditional-in-test": "error",
  "playwright/no-duplicate-hooks": "error",
  "playwright/no-duplicate-slow": "error",
  "playwright/no-element-handle": "error",
  "playwright/no-eval": "error",
  "playwright/no-export": "error",
  "playwright/no-focused-test": "error",
  "playwright/no-force-option": "error",
  "playwright/no-get-by-title": "error",
  "playwright/no-identical-title": "error",
  "playwright/no-magic-timeouts": "error",
  "playwright/no-nested-step": "error",
  "playwright/no-networkidle": "error",
  "playwright/no-nth-methods": "error",
  "playwright/no-page-pause": "error",
  "playwright/no-raw-locators": "error",
  "playwright/no-skipped-test": "error",
  "playwright/no-slowed-test": "error",
  "playwright/no-standalone-expect": "error",
  "playwright/no-test-return-statement": "error",
  "playwright/no-unnecessary-assertions": "error",
  "playwright/no-unsafe-references": "error",
  "playwright/no-unused-locators": "error",
  "playwright/no-useless-await": "error",
  "playwright/no-useless-not": "error",
  "playwright/no-wait-for-navigation": "error",
  "playwright/no-wait-for-selector": "error",
  "playwright/no-wait-for-timeout": "error",
  "playwright/prefer-comparison-matcher": "error",
  "playwright/prefer-ending-with-an-expect": "error",
  "playwright/prefer-equality-matcher": "error",
  "playwright/prefer-hooks-in-order": "error",
  "playwright/prefer-hooks-on-top": "error",
  "playwright/prefer-locator": "error",
  "playwright/prefer-native-locators": "error",
  "playwright/prefer-strict-equal": "error",
  "playwright/prefer-to-be": "error",
  "playwright/prefer-to-contain": "error",
  "playwright/prefer-to-have-count": "error",
  "playwright/prefer-to-have-length": "error",
  "playwright/prefer-web-first-assertions": "error",
  "playwright/require-annotation-reason": "error",
  "playwright/require-to-pass-timeout": "error",
  "playwright/require-to-throw-message": "error",
  "playwright/require-top-level-describe": "error",
  "playwright/valid-describe-callback": "error",
  "playwright/valid-expect": "error",
  "playwright/valid-expect-in-promise": "error",
  "playwright/valid-test-tags": "error",
  "playwright/valid-title": "error",
}

type PlaywrightOptions = {
  files?: Array<string>
}

export const withPlaywright = (preset: Preset, options: PlaywrightOptions = {}) =>
  mergeConfigs(preset, {
    jsPlugins: [{ name: "playwright", specifier: packagePlugin("eslint-plugin-playwright") }],
    overrides: [{ files: options.files ?? ["e2e/**/*.ts"], rules: playwrightRules }],
  })
