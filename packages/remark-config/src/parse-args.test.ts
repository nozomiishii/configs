import { describe, expect, test } from "vitest";
import { parseArgs } from "./parse-args";

describe("parseArgs", () => {
  test("引数なしの既定値を返す", () => {
    expect(parseArgs([])).toStrictEqual({
      ignorePath: undefined,
      kind: "run",
      rcPath: undefined,
      targets: [],
      verbose: false,
    });
  });

  test("--rc-path・--config・--ignore-path・--verbose を解析する", () => {
    expect(
      parseArgs([
        "--rc-path",
        ".remarkrc.js",
        "--ignore-path=.remarkignore",
        "--verbose",
        "README.md",
      ]),
    ).toStrictEqual({
      ignorePath: ".remarkignore",
      kind: "run",
      rcPath: ".remarkrc.js",
      targets: ["README.md"],
      verbose: true,
    });

    expect(parseArgs(["--config=custom.js", "-v", "docs/"])).toStrictEqual({
      ignorePath: undefined,
      kind: "run",
      rcPath: "custom.js",
      targets: ["docs/"],
      verbose: true,
    });
  });

  test("--help と --version を解析する", () => {
    expect(parseArgs(["--help"])).toStrictEqual({ kind: "help" });
    expect(parseArgs(["-h"])).toStrictEqual({ kind: "help" });
    expect(parseArgs(["--version"])).toStrictEqual({ kind: "version" });
    expect(parseArgs(["-V"])).toStrictEqual({ kind: "version" });
  });

  test("-- 以降のハイフン始まり引数をパスとして扱う", () => {
    expect(parseArgs(["--", "-weird.md"])).toStrictEqual({
      ignorePath: undefined,
      kind: "run",
      rcPath: undefined,
      targets: ["-weird.md"],
      verbose: false,
    });
  });

  test("不明なオプションや値欠落でエラーを投げる", () => {
    expect(() => parseArgs(["--unknown"])).toThrow("Unknown option: --unknown");
    expect(() => parseArgs(["--rc-path"])).toThrow("Missing value for --rc-path");
    expect(() => parseArgs(["--rc-path", "--verbose"])).toThrow("Missing value for --rc-path");
    expect(() => parseArgs(["--rc-path="])).toThrow("Missing value for --rc-path");
    expect(() => parseArgs(["--config="])).toThrow("Missing value for --config");
    expect(() => parseArgs(["--ignore-path"])).toThrow("Missing value for --ignore-path");
  });
});
