import eslintPluginRegexp from "eslint-plugin-regexp";
import { defineConfig } from "eslint/config";
import { GLOB_SRC } from "../utils/globs";
import { name } from "../utils/name";

/**
@returns eslint-plugin-regexp

@see https://github.com/ota-meshi/eslint-plugin-regexp
*/
export function regexp() {
  return defineConfig([
    {
      ...eslintPluginRegexp.configs["flat/recommended"],
      files: [GLOB_SRC],
      name: name("regexp"),
    },
  ]);
}
