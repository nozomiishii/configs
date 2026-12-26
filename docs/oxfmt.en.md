---
title: "oxfmt"
description: "How to use @nozomiishii/config/oxfmt, its ignore patterns, and package.json sorting defaults."
tags:
  - oxfmt
  - formatter
---

`@nozomiishii/config/oxfmt` provides a shared formatter configuration for [Oxfmt](https://oxc.rs/docs/guide/usage/formatter/config-file-reference).

## Config File

Add this to `oxfmt.config.ts`:

```ts
export { default } from "@nozomiishii/config/oxfmt";
```

To extend or override options, spread the config into `defineConfig`:

```ts
import config from "@nozomiishii/config/oxfmt";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
});
```

## Included Options

| Option | Value | Reason |
| --- | --- | --- |
| `ignorePatterns` | `"**/routeTree.gen.ts"` | Auto-generated and overwritten by TanStack Router |
| `ignorePatterns` | `"*.md"`, `"*.mdx"` | Markdown checks are handled by `remark` ([remark](/en/docs/remark)) |
| `ignorePatterns` | `"**/.claude/settings.json"` | Overwritten automatically by Claude Code |
| `sortPackageJson` | `{ sortScripts: true }` | Keeps `package.json` keys and `scripts` deterministically sorted |
