# @nozomiishii/oxfmt-config

English | [日本語](./README.ja.md)

Shared [oxfmt](https://oxc.rs/docs/guide/usage/formatter) config.

<!-- Main Image -->
<br>
<div align="center">
  <img src="https://media.giphy.com/media/UdnRoDDuL5Ws8/giphy.gif" alt="Coding" width="480" />
</div>
<br>

## Install

```bash
pnpm add -D @nozomiishii/oxfmt-config oxfmt
```

Create `oxfmt.config.ts`:

```typescript
export { default } from "@nozomiishii/oxfmt-config";
```

## Customize

To override settings, rewrite `oxfmt.config.ts` with oxfmt's `defineConfig` to get autocomplete and type checking without type annotations.

```typescript
import config from "@nozomiishii/oxfmt-config";
import { defineConfig } from "oxfmt";

export default defineConfig({
  ...config,
  // Add your overrides here
});
```

## License

MIT
