import eslintPluginJsxA11yX from "eslint-plugin-jsx-a11y-x";
import { defineConfig } from "eslint/config";
import { GLOB_SRC } from "../utils/globs";
import { name } from "../utils/name";

/**
@returns eslint-plugin-jsx-a11y-x

@see https://github.com/es-tooling/eslint-plugin-jsx-a11y-x
*/
export function jsxA11yX() {
  return defineConfig([
    {
      ...eslintPluginJsxA11yX.configs.recommended,
      files: [GLOB_SRC],
      name: name("jsx-a11y-x"),
    },
  ]);
}
