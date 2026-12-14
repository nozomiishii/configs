import type { PluggableList, Preset } from "unified";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkLint from "remark-lint";
import { noEmDash } from "./rules/no-em-dash";
import { noEmoji } from "./rules/no-emoji";
import { noFrontmatterUpdated } from "./rules/no-frontmatter-updated";
import { noOrderedList } from "./rules/no-ordered-list";
import { noRawEncodedUrl } from "./rules/no-raw-encoded-url";
import { noStrong } from "./rules/no-strong";

// remark-lint には `--fix` が無くチェック専用のため、ルールはすべて error（fatal）にして
// CLI 側で `--frail` を付けずに終了コード 1 で落ちるようにする。
const customRules = [
  noEmDash,
  noEmoji,
  noFrontmatterUpdated,
  noOrderedList,
  noRawEncodedUrl,
  noStrong,
] as const;

const customRulePlugins: PluggableList = customRules.map((rule) => [rule, ["error"]]);

/**
Shared remark preset for Markdown linting.
*/
const preset: Preset = {
  plugins: [remarkFrontmatter, remarkGfm, remarkLint, ...customRulePlugins],
};

export default preset;

export { noEmDash } from "./rules/no-em-dash";

export { noEmoji } from "./rules/no-emoji";

export { noFrontmatterUpdated } from "./rules/no-frontmatter-updated";

export { noOrderedList } from "./rules/no-ordered-list";

export { noRawEncodedUrl } from "./rules/no-raw-encoded-url";

export { noStrong } from "./rules/no-strong";
