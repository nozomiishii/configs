# @nozomiishii/eslint-config

English | [日本語](./README.ja.md)

Shared [eslint](https://eslint.org/) config.

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/FHEjBpiqMwSuA/giphy.gif" alt="Coding" width="480" />
</div>
<div align="right">
  <small>via GIPHY</small>
</div>
<br>

## Install

Use the [`nozo`](../nozo) CLI:

```bash
pnpx nozo init
```

This adds `@nozomiishii/eslint-config`, `eslint`, and `typescript` to your
`devDependencies` (pinned), adds `eslint` / `lint` / `lint:fix` scripts, and
writes an `eslint.config.ts` that composes the preset you pick.

Pick from these presets:

- `nextjs`: web apps, with React / Next.js / Tailwind / Storybook
- `tanstack-start`: web apps, with React / TanStack Start (Vite) / TanStack Query / Tailwind / Storybook
- `node`: CLI / library projects (Node.js setup without the web layers)

## Presets

Every JS/TS preset builds on a shared `base` (the framework- and runtime-agnostic
language foundation) and appends Prettier last. The generated
`eslint.config.ts` spreads the preset you picked:

```ts
import { defineConfig, node } from "@nozomiishii/eslint-config";

export default defineConfig([...node()]);
```

`base()` is exported as the shared foundation (without Prettier; each preset
adds it).

`markdown()` is exported as a standalone preset independent of `base()` (uses
`@eslint/markdown` with `doc/*` documentation style rules). It works standalone
or alongside `node()` and other presets, and per-file rule exceptions stay in
one place via `files` in `eslint.config.ts` (when combining with a JS/TS preset,
scope JS/TS overrides with `files: [GLOB_SRC]`):

```ts
import { defineConfig, GLOB_SRC, markdown, node } from "@nozomiishii/eslint-config";

export default defineConfig([
  ...node(),
  ...markdown(),
  {
    files: [GLOB_SRC],
    name: "project/overrides",
    rules: {},
  },
  {
    files: ["docs/legal/**/*.md"],
    rules: {
      "doc/no-ordered-list": "off",
    },
  },
]);
```

Rules included in `markdown()`:

- `doc/no-ordered-list`: disallows ordered lists (`1.`, `2.`); use unordered lists (`-`) instead
- `doc/no-strong`: disallows bold (`**...**`) emphasis
- `doc/no-em-dash`: disallows em dashes (`—`)
- `doc/no-emoji`: disallows emoji characters
- `doc/no-raw-encoded-url`: disallows raw percent-encoded URLs; use labeled links `[label](url)`
- `doc/no-frontmatter-updated`: disallows the `updated` field in YAML frontmatter

## Docs

Design notes and troubleshooting are collected in [docs/README.md](./docs/README.md) (Japanese).

## Rule list

Browse the configs and rules enabled by this package via [`@eslint/config-inspector`](https://github.com/eslint/config-inspector):

<https://nozomiishii.github.io/configs/eslint/>

## References

- [sxzz/eslint-config](https://github.com/sxzz/eslint-config)
- [antfu/eslint-config](https://github.com/antfu/eslint-config)
- [azat-io/eslint-config](https://github.com/azat-io/eslint-config)
- [EvgenyOrekhov/eslint-config-hardcore](https://github.com/EvgenyOrekhov/eslint-config-hardcore)
- [kazupon/eslint-config](https://github.com/kazupon/eslint-config)
- [AkaraChen/eslint-config](https://github.com/AkaraChen/eslint-config)
- [eslint-react/examples/next-app](https://github.com/Rel1cx/eslint-react/blob/2.0.0-next/examples/next-app/eslint.config.js)
- [vercel/style-guide](https://github.com/vercel/style-guide)
- [airbnb/javascript](https://github.com/airbnb/javascript)
