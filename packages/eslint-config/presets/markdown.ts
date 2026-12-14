import gitignore from "eslint-config-flat-gitignore";
import { defineConfig } from "eslint/config";
import { _markdown } from "../rules";
import { GLOB_MARKDOWN } from "../utils/globs";
import { name } from "../utils/name";

/**
Markdown 向け preset。

JS / TS ルールを含めないため、JS 以外の repo でも単体で使える。
`node()` / `nextjs()` / `tanstackStart()` と同じ `eslint.config.ts` に並べて併用もできる。
*/
export function markdown() {
  return defineConfig([
    gitignore({ name: name("markdown/gitignore"), strict: false }),

    {
      files: [GLOB_MARKDOWN],
      linterOptions: { noInlineConfig: true },
      name: name("markdown/linterOptions"),
    },

    _markdown(),
  ]);
}
