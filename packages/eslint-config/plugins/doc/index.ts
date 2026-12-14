import type { ESLint } from "eslint";
import { noEmDash } from "./no-em-dash";
import { noOrderedList } from "./no-ordered-list";
import { noRawEncodedUrl } from "./no-raw-encoded-url";
import { noStrong } from "./no-strong";

export const docPlugin: ESLint.Plugin = {
  meta: {
    name: "@nozomiishii/eslint-plugin-doc",
  },
  rules: {
    "no-em-dash": noEmDash,
    "no-ordered-list": noOrderedList,
    "no-raw-encoded-url": noRawEncodedUrl,
    "no-strong": noStrong,
  },
};
