import { RuleTester } from "oxlint/plugins-dev"
import { it, suite } from "vitest"

RuleTester.describe = (text, method) => {
  suite(text, method)
}

RuleTester.it = it

export const tester: RuleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "ts" } } })

export const tsxTester: RuleTester = new RuleTester({ languageOptions: { parserOptions: { lang: "tsx" } } })
