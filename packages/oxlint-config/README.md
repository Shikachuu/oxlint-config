# @shikachuu/oxlint-config

Strict oxlint and oxfmt presets for TypeScript code written with AI agents. Each preset targets one stack: plain TypeScript, Hono, hono/jsx, React and React Native. Playwright rules are an overlay that goes on top of any preset.

## Install

```sh
pnpm add -D @shikachuu/oxlint-config oxlint oxlint-tsgolint
```

Some presets load extra plugins. Install them next to the package:

| Preset         | Extra dev dependencies                              |
| -------------- | --------------------------------------------------- |
| `react-native` | `@react-native/eslint-plugin`, `eslint-plugin-expo` |
| `playwright`   | `eslint-plugin-playwright`                          |
| `oxfmt`        | `oxfmt`                                             |

## Usage

oxlint uses the nearest config file and does not merge it with a parent config, so every linted workspace needs its own `oxlint.config.ts`.

```ts
import { defineConfig } from "oxlint"

import { react } from "@shikachuu/oxlint-config/react"

export default defineConfig(react)
```

To change a preset, spread it. oxlint's `extends` drops `jsPlugins`, `categories` and `ignorePatterns`, so it loses most of a preset.

```ts
import { defineConfig } from "oxlint"

import { hono } from "@shikachuu/oxlint-config/hono"

export default defineConfig({
  ...hono,
  ignorePatterns: [...hono.ignorePatterns, "worker-configuration.d.ts"],
  overrides: [...hono.overrides, { files: ["src/logger.ts"], rules: { "eslint/no-console": "off" } }],
})
```

Add Playwright rules to any preset with `withPlaywright`. The rules apply to `e2e/**/*.ts` unless you pass other globs.

```ts
import { defineConfig } from "oxlint"

import { honoJsx } from "@shikachuu/oxlint-config/hono-jsx"
import { withPlaywright } from "@shikachuu/oxlint-config/playwright"

export default defineConfig(withPlaywright(honoJsx, { files: ["tests/e2e/**/*.ts"] }))
```

Run oxlint with type-aware rules and treat warnings as errors:

```sh
oxlint --type-aware --deny-warnings
```

### Formatter

`@shikachuu/oxlint-config/oxfmt` exports `formatter`: 120 columns, two spaces, no semicolons, double quotes, trailing commas, sorted imports and sorted Tailwind classes.

```ts
import { defineConfig } from "oxfmt"

import { formatter } from "@shikachuu/oxlint-config/oxfmt"

export default defineConfig({
  ...formatter,
  sortTailwindcss: { ...formatter.sortTailwindcss, stylesheet: "src/styles.css" },
})
```

## Presets

### core

- Every rule in [`@cloudflare/oxlint-config`](https://github.com/cloudflare/oxlint-config), which builds on [`@nkzw/oxlint-config`](https://github.com/nkzw-tech/oxlint-config). The React and jsx-a11y rules are removed; the JSX presets add them back.
- The `correctness`, `suspicious`, `perf` and `pedantic` categories at error.
- No default exports, no namespace imports, no `process.env`, `type` over `interface`, `await` over `.then()`, at most 500 lines per file and 100 lines per function.
- The `opinionated` and `anti-slop` rules listed below.
- Config files (`*.config.{ts,mts,js,mjs}`) may use default exports and `process.env`.
- Test files keep Cloudflare's relaxed type-safety rules.

### hono

core, plus:

- `react` and `react-dom` imports are errors.
- `src/index.{ts,tsx}` and `src/worker.{ts,tsx}` may default export the app.
- `opinionated/hono-require-validator` and `opinionated/hono-no-env-outside-module`. Files named `env.ts` may read `c.env` and `process.env`.

### hono-jsx

hono, plus the JSX rules that apply to hono/jsx and `jsx-a11y`. The React Compiler rules and the rules for class components are off. `react/no-unknown-property` stays on, so JSX uses `className` and `htmlFor`, which hono/jsx renders as `class` and `for`.

### react

core, plus nkzw's React rule set, `jsx-a11y`, `react/only-export-components` and `react/no-danger`. Importing `hono/jsx` is an error.

### react-native

react without `jsx-a11y`, the React DOM rules (`no-unknown-property`, `button-has-type`, `jsx-no-target-blank` and others) and the class-component rules, plus:

- `@react-native/eslint-plugin`: `no-deep-imports`, `platform-colors`.
- `eslint-plugin-expo`: `no-dynamic-env-var`, `no-env-var-destructuring`, `use-dom-exports`.
- `opinionated/rn-no-inline-styles`, `rn-no-unused-styles` and `rn-no-color-literals`.
- Expo Router files in `app/**` and `src/app/**` may default export and may export `unstable_settings` and `generateStaticParams` next to the component.
- Files named `env.ts` or `env.*.ts` may read `process.env`.
- `__DEV__` is a known global.

### playwright

Every `eslint-plugin-playwright` rule except `no-hooks`, `no-restricted-*`, `require-hook`, `require-soft-assertions`, `require-tags`, `prefer-lowercase-title` and `no-template-literal-title`.

## Custom rules

The `opinionated` plugin:

| Rule                         | Reports                                                                                                                                                                                        |
| ---------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-function`                | `function` declarations and expressions. Generators and methods are allowed.                                                                                                                   |
| `no-enum`                    | Every `enum`, including `const enum` and `declare enum`.                                                                                                                                       |
| `no-delete`                  | Every `delete` expression.                                                                                                                                                                     |
| `no-barrel-file`             | Value re-exports. Type-only re-exports are allowed.                                                                                                                                            |
| `no-useless-else`            | An `else` after branches that all return, throw, break or continue.                                                                                                                            |
| `hono-require-validator`     | `<x>.req.json()`, `text()`, `formData()`, `parseBody()`, `arrayBuffer()`, `blob()`, `query()` and `queries()`, also through `<x>.req.raw`. Read input through a validator and `c.req.valid()`. |
| `hono-no-env-outside-module` | `c.env`, `ctx.env`, `context.env` and `const { env } = c` on those names.                                                                                                                      |
| `rn-no-inline-styles`        | Object literals in any prop whose name ends in `style`, including inside arrays, conditionals, `as` casts and style functions.                                                                 |
| `rn-no-unused-styles`        | `StyleSheet.create` entries that the file never reads. Exported style sheets are skipped.                                                                                                      |
| `rn-no-color-literals`       | String literals in `*color*` keys inside `StyleSheet.create` or a style prop, including both branches of a conditional or fallback.                                                            |

JS plugins get no type information, so the Hono and React Native rules match syntax. `hono-require-validator` reports any `.req.json()` call, whatever object holds `req`. `hono-no-env-outside-module` only knows the context by its name. Neither Hono rule follows `req` or `env` once it is destructured into a local or a handler parameter.

The `anti-slop` plugin is a fork of [dmmulroy/anti-slop](https://github.com/dmmulroy/anti-slop). nkzw ships 12 of its rules as `quality/*`, so this package keeps the other 6:

| Rule                                        | Reports                                                                                                                                                                                     |
| ------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `no-runtime-typeof`                         | `typeof` checks other than `typeof x === "undefined"`. Parse input with a schema at the boundary.                                                                                           |
| `no-unknown-parameters`                     | Parameters typed `unknown`, except `cause` and type-predicate subjects.                                                                                                                     |
| `require-safety-comment-for-type-assertion` | An `as` assertion without a `SAFETY:` comment next to it.                                                                                                                                   |
| `require-readable-spacing`                  | Missing blank lines between statement groups. `oxlint --fix` adds them.                                                                                                                     |
| `no-module-mocking`                         | `vi.mock`, `vi.doMock`, `jest.mock` and `jest.unstable_mockModule`.                                                                                                                         |
| `no-shape-in-symbol-names`                  | Symbol names that contain "shape". Names you don't control (member properties, `z.ZodRawShape`, JSX attributes) are skipped; alias an imported one with `import { ZodRawShape as Fields }`. |

## Versioning

A release that can make a passing `oxlint` run fail is a major release. That includes a new rule, a stricter option and an upstream config bump that adds rules.

## License

MIT. The `anti-slop` plugin keeps the MIT notices of anti-slop and ESLint Stylistic in `dist/plugins/anti-slop/LICENSE`.
