import type { Preset } from "unified";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkLint from "remark-lint";
import remarkLintFencedCodeFlag from "remark-lint-fenced-code-flag";
import { noEmDash } from "./rules/no-em-dash";
import { noOrderedList } from "./rules/no-ordered-list";
import { noRawEncodedUrl } from "./rules/no-raw-encoded-url";
import { noStrong } from "./rules/no-strong";

/**
Shared remark preset for Markdown linting.

remark-lint には `--fix` が無くチェック専用のため、ルールはすべて error（fatal）にして
CLI 側で `--frail` を付けずに終了コード 1 で落ちるようにする。
unified-lint-rule は `"error"` 単体ではなく配列 `["error"]` で渡す必要がある。
*/
const preset: Preset = {
  plugins: [
    remarkFrontmatter,
    remarkGfm,
    remarkLint,
    [remarkLintFencedCodeFlag, ["error"]],
    [noEmDash, ["error"]],
    [noOrderedList, ["error"]],
    [noRawEncodedUrl, ["error"]],
    [noStrong, ["error"]],
  ],
};

export default preset;

export { noEmDash } from "./rules/no-em-dash";

export { noOrderedList } from "./rules/no-ordered-list";

export { noRawEncodedUrl } from "./rules/no-raw-encoded-url";

export { noStrong } from "./rules/no-strong";

export { default as remarkLintFencedCodeFlag } from "remark-lint-fenced-code-flag";
