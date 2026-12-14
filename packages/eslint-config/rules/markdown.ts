import eslintPluginMarkdown from "@eslint/markdown";
import { defineConfig } from "eslint/config";
import { docPlugin } from "../plugins/doc";
import { GLOB_MARKDOWN } from "../utils/globs";
import { name } from "../utils/name";

/**
@returns `@eslint/markdown`

@see https://github.com/eslint/markdown
*/
export function _markdown() {
  return defineConfig([
    {
      files: [GLOB_MARKDOWN],
      language: "markdown/gfm",
      languageOptions: {
        frontmatter: "yaml",
      },
      name: name("markdown"),
      plugins: {
        doc: docPlugin,
        markdown: eslintPluginMarkdown,
      },
      rules: {
        /**
        em dash（`—`）による装飾を禁止する。
        */
        "doc/no-em-dash": "error",

        /**
        番号付きリスト（`1.` `2.`）を禁止し、`-` の箇条書きを促す。
        */
        "doc/no-ordered-list": "error",

        /**
        `https://.../%E3%81%82` のようなエンコード済み URL の直貼りを禁止し、`[ラベル](URL)` 形式での記述を促す。
        */
        "doc/no-raw-encoded-url": "error",

        /**
        太字（`**...**`）による装飾を禁止する。
        */
        "doc/no-strong": "error",
      },
    },
  ]);
}
