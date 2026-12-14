# @shikachuu/oxlint-config

Strict and highly opinionated oxlint and oxfmt presets for TypeScript for the modern agentic era of development.
Contains rules for my most use stack be that static sites/APIs/lambdas or mobil applications and Playwright/Vitest rules.

While I'm a huge fan of `biome` their parser is yet to support, comments and other fingrade rules that this pacakge propagates.

The rulesets are heavily opinionated and comes from my roughly ~8 years of experience and preferences working with JS/TS.

## Install

```sh
npm i -D @shikachuu/oxlint-config oxlint oxlint-tsgolint
```

Some presets requires some extra setup:

| Preset         | Extra dev dependencies                                    |
| -------------- | --------------------------------------------------------- |
| `react-native` | `npm i -D @react-native/eslint-plugin eslint-plugin-expo` |
| `playwright`   | `npm i -D eslint-plugin-playwright`                       |
| `oxfmt`        | `npm i -D oxfmt`                                          |

## Usage

### Linter

Choose a ruleset:

| Preset           | Target ecosystem                                                                       |
| ---------------- | -------------------------------------------------------------------------------------- |
| `core`           | strict typescripts/node/vitest setup with anti-slop and opinionated rules              |
| `hono`           | `core` && `hono` lambda/backend setup with validator and env enforced requirements     |
| `honoJsx`        | `core` && `hono` && jsx rules with blocked react/react-dom imports w/ a11y rules       |
| `react`          | `core` && hono-jsx block rules + generic react w/ a11y rules                           |
| `reactNative`    | `core` && expo and @react-native ruleset with no dynamic vars and inline/unused styles |
| `withPlaywright` | merges overrides and playwright rules on top of any above declared preset              |

See the exact rules each set contains in: [RULESETS.md](RULESETS.md).

oxlint uses the nearest config file and does not merge it with a parent config, so every linted workspace needs its own `oxlint.config.ts`.

```ts
import { defineConfig } from "oxlint"

import { react } from "@shikachuu/oxlint-config/react"

export default defineConfig(react)
```

By default oxlint's `extends` drops `jsPlugins`, `categories` and `ignorePatterns`, so prefer spreading to preserve most of the preset.

Use a preset as is:

```ts
import { defineConfig } from "oxlint"

import { honoJsx } from "@shikachuu/oxlint-config/hono-jsx"

export default defineConfig(honoJsx)
```

Or spread it to override parts of it:

```ts
import { defineConfig } from "oxlint"

import { hono } from "@shikachuu/oxlint-config/hono"

export default defineConfig({
  ...hono,
  ignorePatterns: [...hono.ignorePatterns, "worker-configuration.d.ts"],
  overrides: [...hono.overrides, { files: ["src/logger.ts"], rules: { "eslint/no-console": "off" } }],
})
```

Or add Playwright on top:

```ts
import { defineConfig } from "oxlint"

import { withPlaywright } from "@shikachuu/oxlint-config/playwright"
import { react } from "@shikachuu/oxlint-config/react"

export default defineConfig(withPlaywright(react, { files: ["tests/e2e/**/*.ts"] }))
```

Opinionated custom rules are documented in [RULES.md](RULES.md).

### Formatter

`@shikachuu/oxlint-config/oxfmt` exports `formatter`: 120 columns, two spaces, no semicolons, double quotes, trailing commas, sorted imports and sorted Tailwind classes.

```ts
import { defineConfig } from "oxfmt"

import { formatter } from "@shikachuu/oxlint-config/oxfmt"

export default defineConfig({
  ...formatter,
  sortTailwindcss: {
    ...formatter.sortTailwindcss,
    stylesheet: "src/styles.css",
  },
})
```

## Versioning

A release that can make a passing `oxlint` run fail is a major release. That includes a new rule, a stricter option and an upstream config bump that adds rules.

## License

MIT. The `anti-slop` plugin keeps the MIT notices of anti-slop and ESLint Stylistic in `dist/plugins/anti-slop/LICENSE`.
