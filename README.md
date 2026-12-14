# @shikachuu/oxlint-config

Strict oxlint and oxfmt presets for core TypeScript, Hono, hono/jsx, React, React Native and Playwright. [packages/oxlint-config](packages/oxlint-config/README.md) documents the presets and rules, and [PLAN.md](PLAN.md) records the design decisions.

## Development

mise installs Node and pnpm from `mise.toml`.

```sh
mise install
pnpm install
```

| Command      | What it does                                                                               |
| ------------ | ------------------------------------------------------------------------------------------ |
| `pnpm lint`  | Fixes lint errors, formats, and typechecks                                                 |
| `pnpm check` | Runs format, lint and typecheck without writing                                            |
| `pnpm test`  | Runs the rule and fixture tests                                                            |
| `pnpm build` | Bundles the package with tsdown, runs publint and attw, and smoke-tests the packed tarball |

## Layout

- `packages/oxlint-config` is the published package.
- `fixtures/<preset>` are private workspaces that use one preset each. `valid/` must lint clean. Each file in `invalid/` is named `<plugin>__<rule>` and must trigger that rule. Fixture checks lint everything except `invalid/`.
- `packages/oxlint-config/src/__snapshots__` holds the resolved config of every fixture. An upstream bump shows up as a diff there. Run `pnpm --filter @shikachuu/oxlint-config exec vitest run -u` to accept it.

## Releases

Add a changeset with `pnpm changeset` in every PR that changes a preset or rule. A change that can make a passing lint fail is a `major` changeset. On `main`, the release workflow opens a version PR and publishes to npm through trusted publishing once that PR merges. npm only lets you add a trusted publisher to a package that already exists, so publish the first version by hand with `pnpm release` after `npm login`. Then add `Shikachuu/oxlint-config` with `release.yml` as the trusted publisher on npmjs.com.
