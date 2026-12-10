# @shikachuu/oxlint-config

Strict oxlint and oxfmt presets for core TypeScript, Hono, hono/jsx, React, React Native and Playwright. See [PLAN.md](PLAN.md) for the design.

## Development

mise installs Node and pnpm from `mise.toml`.

```sh
mise install
pnpm install
```

| Command      | What it does                                            |
| ------------ | ------------------------------------------------------- |
| `pnpm lint`  | Fixes lint errors, formats, and typechecks              |
| `pnpm check` | Runs format, lint and typecheck without writing         |
| `pnpm test`  | Runs the rule and fixture tests                         |
| `pnpm build` | Compiles the package and smoke-tests the packed tarball |
