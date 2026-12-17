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

```bash
pnpm add -D @nozomiishii/eslint-config eslint typescript
```

Pick from these presets in `eslint.config.ts`:

- `nextjs`: web apps, with React / Next.js / Tailwind / Storybook
- `tanstack-start`: web apps, with React / TanStack Start (Vite) / TanStack Query / Tailwind / Storybook
- `node`: CLI / library projects (Node.js setup without the web layers)

## Presets

Every preset builds on a shared `base` (the framework- and runtime-agnostic
language foundation) and appends Prettier last. Create `eslint.config.ts` and
spread the preset you picked:

```ts
import { defineConfig, node } from "@nozomiishii/eslint-config";

export default defineConfig([...node()]);
```

`base()` is exported as the shared foundation (without Prettier; each preset
adds it).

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
