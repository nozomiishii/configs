import eslintPluginPackageJson from "eslint-plugin-package-json";
import { defineConfig } from "eslint/config";
import { name } from "../utils/name";

/**
@returns eslint-plugin-package-json

@see https://eslint-plugin-package-json.dev/
*/
export function packageJson() {
  return defineConfig([
    {
      files: eslintPluginPackageJson.configs.recommended.files,
      languageOptions: eslintPluginPackageJson.configs.recommended.languageOptions,
      name: name("package-json"),
      plugins: eslintPluginPackageJson.configs.recommended.plugins,
      rules: {
        /**
        パッケージマネージャの宣言先を `devEngines.packageManager` に統一する。

        @see https://eslint-plugin-package-json.dev/rules/consistent-package-manager-declaration/
        */
        "package-json/consistent-package-manager-declaration": ["warn", { prefer: "devEngines" }],

        /**
        private パッケージも含めて `devEngines` の宣言を必須にする。

        @see https://eslint-plugin-package-json.dev/rules/require-properties/require-devEngines/
        */
        "package-json/require-devEngines": ["error", { ignorePrivate: false }],

        /**
        `engines` を禁止し、`devEngines` に統一する。

        @see https://eslint-plugin-package-json.dev/rules/restrict-top-level-properties/
        */
        "package-json/restrict-top-level-properties": [
          "error",
          {
            ban: [
              {
                message: "Use `devEngines` instead.",
                property: "engines",
              },
            ],
          },
        ],

        /**
        `devEngines` の形式を検証する。

        @see https://eslint-plugin-package-json.dev/rules/valid-properties/valid-devEngines/
        */
        "package-json/valid-devEngines": "error",
      },
    },
  ]);
}
