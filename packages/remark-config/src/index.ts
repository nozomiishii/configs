import type { PluggableList, Preset } from "unified";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkLint from "remark-lint";
import { noOrderedList } from "./rules/no-ordered-list";

// custom rule を 1 ディレクトリ 1 module にまとめ、ここで集約する。
// remark-lint には `--fix` が無くチェック専用のため、ルールはすべて error（fatal）にして
// CLI 側で `--frail` を付けずに終了コード 1 で落ちるようにする。
const customRules = [noOrderedList] as const;
const customRulePlugins: PluggableList = customRules.map((rule) => [rule, ["error"]]);

/**
Shared remark preset for Markdown linting.
*/
const preset: Preset = {
  plugins: [[remarkFrontmatter, ["yaml", "toml"]], remarkGfm, remarkLint, ...customRulePlugins],
};

export default preset;

export { noOrderedList } from "./rules/no-ordered-list";
