# @nozomiishii/commitlint-config

English | [日本語](./README.ja.md)

Shared [commitlint](https://commitlint.js.org) config.

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/487L0pNZKONFN01oHO/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via Locaweb on GIPHY</small>
</div>
<br>

## Install

```bash
pnpm add -D @commitlint/cli @nozomiishii/commitlint-config
```

Create `commitlint.config.ts`:

```ts
export default { extends: ["@nozomiishii/commitlint-config"] };
```

## Defaults

- `type-enum`: only `feat` / `fix` / `chore` / `revert` are allowed.
- `scope-empty`: scope must be empty by default. `feat: subject` passes; `feat(api): subject` is rejected.
- `commit-message-ascii-only`: header / body / footer / notes must all be ASCII (write commit messages in English).
- `breaking-change-requires-bang`: declare breaking changes with `!` in the header. A `BREAKING CHANGE:` footer alone (no `!` in the header) is rejected, since GitHub collapses the footer in squash commits.

### Overriding rules

Override rules in `commitlint.config.ts`:

```ts
// commitlint.config.ts
export default {
  extends: ["@nozomiishii/commitlint-config"],
  rules: {
    "scope-empty": [0, "always"],
    // Optional: pin an allow-list
    "scope-enum": [2, "always", ["api", "ui", "infra"]],
  },
};
```

## Usage

```sh
# Lint the most recent commit
pnpm exec commitlint --last --verbose

# Lint a specific commit-msg file
pnpm exec commitlint --edit .git/COMMIT_EDITMSG
```

To wire it into a commit-msg git hook, see
[`@nozomiishii/lefthook-config`](../lefthook-config).
