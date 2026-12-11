import { RuleTester } from "oxlint/plugins-dev"
import { it, suite } from "vitest"

RuleTester.describe = (text, method) => {
  suite(text, method)
}

RuleTester.it = it

export const tester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } })

export const tsxTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } })
