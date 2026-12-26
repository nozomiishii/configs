import { defineMain } from "@storybook/tanstack-react/node";
// Storybook 11 の Node TS ローダーは拡張子なしの相対 import で警告を出すため .ts を明示する
import { baseMain } from "../../../src/storybook/main.ts";

export default defineMain({
  ...baseMain,
  framework: "@storybook/tanstack-react",
});
