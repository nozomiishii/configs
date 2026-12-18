# @nozomiishii/lefthook-config

English | [日本語](./README.ja.md)

Shared [lefthook](https://github.com/evilmartians/lefthook) config.

This package follows a preset + fragments layout: a thin preset
(`recommended.yaml`) that `extends` reusable fragments
(`hooks/<hook>/<job>.yaml`). Consumers can either pull the whole preset
or cherry-pick individual fragments.

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/US7vLRTU5sAPcQcEHx/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Danielle Chenette on GIPHY</small>
</div>
<br>

## Install

```sh
pnpm add -D lefthook @nozomiishii/lefthook-config
```

Each hook invokes the underlying CLI from the consumer's `node_modules/.bin` (for example `@commitlint/cli` and `remark-cli`). Add the CLI packages for the hooks you use to your `devDependencies`.

## Use the full preset

`recommended.yaml` runs `commitlint` and `remark`, so install `@commitlint/cli` (with `commitlint.config.*`) and `remark-cli` (with `.remarkrc.*`) in your `devDependencies`.

`lefthook.yaml`:

```yaml
extends:
  - node_modules/@nozomiishii/lefthook-config/recommended.yaml
```

Then:

```sh
pnpx lefthook install
```

## Cherry-pick fragments

`lefthook.yaml`:

```yaml
extends:
  - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml
  - node_modules/@nozomiishii/lefthook-config/hooks/post-merge/update-node-modules.yaml
```

## Available fragments

- `hooks/commit-msg/commitlint.yaml`: runs `commitlint` (requires `@commitlint/cli` in the consumer's `devDependencies` and a `commitlint.config.*` file)
- `hooks/post-merge/update-node-modules.yaml`: pnpm > bun > npm > yarn
- `hooks/pre-commit/remark.yaml`: runs `remark` on staged `.md` files (requires `remark-cli` in the consumer's `devDependencies` and a `.remarkrc.*` file)
- `hooks/pre-commit/yaml.yaml`: fails the commit when staged files use the `.yml` extension (enforces `.yaml`)

## Authoring rules (important)

These rules exist because of [evilmartians/lefthook#1258](https://github.com/evilmartians/lefthook/issues/1258) and other monorepo footguns. Please keep them.

### Rule 1: extends paths start with `node_modules/<pkg>/...`

Lefthook does not change `root` during recursive `extends`. File-relative paths inside fragments resolve from the consumer git root and silently get ignored.

- ❌ `extends: - ./hooks/commit-msg/commitlint.yaml`
- ❌ `extends: - ../_shared/common.yaml`
- ✅ `extends: - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml`

### Rule 2: do not extend the preset and a fragment that the preset already extends

Lefthook errors with `possible recursion in extends: path X is specified multiple times`.

```yaml
# bad — preset already pulls in commitlint.yaml, listing it again triggers recursion
extends:
  - node_modules/@nozomiishii/lefthook-config/recommended.yaml
  - node_modules/@nozomiishii/lefthook-config/hooks/commit-msg/commitlint.yaml
```

Pick either the preset or cherry-picked fragments, not both.
