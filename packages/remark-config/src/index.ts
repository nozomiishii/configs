import type { Preset } from "unified";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkLint from "remark-lint";
import { noOrderedList } from "./rules/no-ordered-list";

// custom rule を 1 ディレクトリ 1 module にまとめ、ここで集約する。
// rule 追加時はこの配列に足すだけで preset に登録される。
const customRules = [noOrderedList];

/**
Shared remark preset for Markdown linting.
*/
const preset: Preset = {
  plugins: [[remarkFrontmatter, ["yaml", "toml"]], remarkGfm, remarkLint, ...customRules],
};

export default preset;

export { noOrderedList } from "./rules/no-ordered-list";
