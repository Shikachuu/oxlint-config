# @shikachuu/oxlint-config

Strict oxlint and oxfmt presets for core TypeScript, Hono, hono/jsx, React, React Native and Playwright. [packages/oxlint-config](packages/oxlint-config/README.md) documents the presets and rules, and [PLAN.md](PLAN.md) records the design decisions.

## Development

mise installs Node and pnpm from `mise.toml`.

```sh
mise install
pnpm install
```

| Command      | What it does                                                                                      |
| ------------ | ------------------------------------------------------------------------------------------------- |
| `pnpm lint`  | Fixes lint errors, formats, and typechecks                                                        |
| `pnpm check` | Runs format, lint and typecheck without writing                                                   |
| `pnpm test`  | Runs the rule tests, then builds and packs the package and runs the e2e tests against the tarball |
| `pnpm build` | Bundles the package with tsdown and runs publint and attw                                         |

## Layout

- `packages/oxlint-config` is the published package.
- `e2e` holds the end-to-end tests. Its global setup builds and packs the package, copies the tarball and `e2e/fixtures` to `oxlint-config-e2e` in the system temp directory, and installs every fixture there from the tarball. Nothing above that directory has a `node_modules`, so a dependency the package forgets to declare fails the tests the same way it would for a user.
- Each preset fixture uses one preset. Everything except `invalid/` must lint clean and typecheck against the published types. Each file in `invalid/` is named `<plugin>__<rule>` and must trigger that rule.
- `e2e/fixtures/without-optional-peers` installs only `oxlint` and `oxlint-tsgolint`. The hono preset must lint there, and the react-native and playwright presets must fail with the message that names the missing plugins.
- Fixture dependencies use exact versions because they install outside the workspace. A test fails when they differ from the catalog in `pnpm-workspace.yaml`.
- `e2e/tests/__snapshots__` holds the resolved config of every preset fixture. An upstream bump shows up as a diff there. Run `pnpm --filter @shikachuu/oxlint-config-e2e exec vitest run -u` to accept it.

## Releases

Add a changeset with `pnpm changeset` in every PR that changes a preset or rule. A change that can make a passing lint fail is a `major` changeset. On `main`, the release workflow opens a version PR and publishes to npm through trusted publishing once that PR merges. npm only lets you add a trusted publisher to a package that already exists, so publish the first version by hand with `pnpm release` after `npm login`. Then add `Shikachuu/oxlint-config` with `release.yml` as the trusted publisher on npmjs.com.
