# Plan

`@shikachuu/oxlint-config` is a strict oxlint and oxfmt ruleset aimed at code written by AI agents. It ships one package with a preset for each stack.

## Sources

- The core rules start from `packages/lint-config` in she-works-in-flow. That config builds on `@cloudflare/oxlint-config`, which builds on `@nkzw/oxlint-config`.
- skinapp (`kovapatrik/skinapp`, `packages/lint-config`) is the older reference. nkzw ships 12 of its 18 `anti-slop` rules as `quality/*`, so this package keeps the other 6.

## Constraints found while planning

- nkzw enables the `react`, `jsx-a11y` and `vitest` plugins and 36 `react/*` and `jsx-a11y/*` rules for every file. Core removes them, and each JSX preset adds back the set it needs.
- Node does not strip types from files under `node_modules`, so the published package ships compiled JS.
- oxlint `extends` drops `jsPlugins`, `categories` and `ignorePatterns`, so presets are merged in code.
- JS plugins get no type information. Custom rules match syntax only.

## Package

- Name: `@shikachuu/oxlint-config`, published to public npm under the `shikachuu` org.
- License: MIT. The vendored anti-slop and ESLint Stylistic code keeps its MIT notices.
- Exports: `core`, `hono`, `honoJsx`, `react`, `reactNative`, `withPlaywright(preset, { files })` and `oxfmt`. The merge function is internal.
- Inside the repo, `exports` point at `src/*.ts`. `publishConfig.exports` point at `dist/*.js`.
- `@cloudflare/oxlint-config` is pinned to an exact version.
- Framework plugins are optional peer dependencies.

## Presets

core:

- Cloudflare's preset without nkzw's `react/*` and `jsx-a11y/*` rules or the `react` plugin.
- The `correctness`, `suspicious`, `perf` and `pedantic` categories at error.
- The extra rules from she-works-in-flow.
- The `opinionated` plugin: `no-function`, `no-enum`, `no-delete`, `no-barrel-file`, `no-useless-else`.
- The 6 `anti-slop` rules: `no-module-mocking`, `no-runtime-typeof`, `no-shape-in-symbol-names`, `no-unknown-parameters`, `require-readable-spacing`, `require-safety-comment-for-type-assertion`.
- Test files keep Cloudflare's relaxation of 7 type-safety rules.

hono adds to core:

- A ban on `react` and `react-dom` imports.
- `export default` allowed only in worker entry files.
- `opinionated/hono-require-validator` reports `<x>.req.json()`, `text()`, `formData()`, `parseBody()`, `arrayBuffer()`, `blob()`, `query()` and `queries()`. Route params and headers can be read directly.
- `opinionated/hono-no-env-outside-module` reports `c.env`, `ctx.env` and `context.env` outside the env module (`**/env.ts`), which may also read `process.env`.

hono-jsx adds to hono:

- The JSX rules that apply without React, `rules-of-hooks` and `jsx-a11y`.
- `react-in-jsx-scope` and the React Compiler rules stay off.

react adds to core:

- nkzw's full React rule set, `jsx-a11y` and `only-export-components`.
- A ban on `hono/jsx` imports.

react-native builds on react:

- Removes `jsx-a11y`, the React DOM rules and the class-component rules.
- `@react-native/eslint-plugin`: `no-deep-imports`, `platform-colors`.
- `eslint-plugin-expo`: `no-dynamic-env-var`, `no-env-var-destructuring`, `use-dom-exports`.
- `opinionated/rn-no-inline-styles`, `rn-no-unused-styles`, `rn-no-color-literals`, ported from `eslint-plugin-react-native`.
- Expo Router files in `app/**` and `src/app/**` may default export and export `unstable_settings` and `generateStaticParams`. `__DEV__` is a known global.

playwright is an overlay for any preset. It applies she-works-in-flow's `eslint-plugin-playwright` rule list to `e2e/**/*.ts` by default.

## Repo layout

```
mise.toml, mise.lock      node 26 and pnpm 12, nothing else
package.json              root scripts
pnpm-workspace.yaml       package list, catalog, pnpm settings
oxfmt.config.ts
packages/oxlint-config/   the published package
fixtures/<preset>/        private workspaces that lint valid/ and invalid/ samples
```

## Scripts

- `pnpm lint` runs `oxlint --fix` and `tsc` in each workspace, then `oxfmt` on the repo.
- `pnpm check` runs `oxfmt --check`, then `oxlint` and `tsc` in each workspace. It writes nothing.
- `pnpm test` runs RuleTester tests for each custom rule, the fixture tests and the `--print-config` snapshots.
- `pnpm build` compiles to `dist`, packs the tarball, installs it in a temp directory and lints a bad file with every preset.
- CI runs `pnpm check && pnpm test && pnpm build`.

## Tests

- Each fixture's `valid/` must lint clean.
- Each file in `invalid/` is named `<plugin>__<rule>` and must trigger that rule. Other rules may fire too; the config snapshots catch drift.
- A core fixture fails if any `react/*` or `jsx-a11y/*` rule is active.
- `--print-config` snapshots make every upstream bump a reviewable diff.
- A configured rule or plugin name that does not exist fails the test run.

## Releases

- Changesets, published from GitHub Actions with npm trusted publishing and provenance.
- A change that can turn a consumer's `pnpm check` red is a major release: a new rule, a stricter option, or an upstream bump that adds rules.
- GitHub repo: `Shikachuu/oxlint-config`.

## Phases

1. Bootstrap: git, mise, pnpm workspace, root scripts, oxfmt config, license.
2. Core: port she-works-in-flow's config and plugins, rename `swif` to `opinionated`, remove the React rules, add the merge function, lint the repo with core.
3. Presets: hono, hono-jsx, react, react-native, playwright, each with a fixture.
4. Build: `tsc` to `dist`, `publishConfig.exports`, tarball smoke test.
5. CI and release: setup action with `jdx/mise-action` pinned to a SHA, the check workflow, changesets with trusted publishing.
6. Move she-works-in-flow and skinapp to the published package and delete their local `lint-config` packages.
