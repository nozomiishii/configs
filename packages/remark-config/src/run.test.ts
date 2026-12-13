import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { Writable } from "node:stream";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";
import { runCli } from "./run";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const packageEntry = path.join(packageRoot, "dist/index.js");

function createMemoryStream() {
  let output = "";
  const stream = new Writable({
    write(chunk, _encoding, callback) {
      output += String(chunk);
      callback();
    },
  });

  return {
    getText: () => output,
    stream,
  };
}

async function withTempDir<T>(run: (dir: string) => Promise<T>): Promise<T> {
  const dir = mkdtempSync(path.join(tmpdir(), "nozo-remark-run-"));

  try {
    return await run(dir);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
}

describe("runCli", () => {
  test("--help と --version を標準出力に書き出して終了コード 0 を返す", async () => {
    const manifest = JSON.parse(readFileSync(path.join(packageRoot, "package.json"), "utf-8")) as {
      version: string;
    };
    const helpOut = createMemoryStream();
    const versionOut = createMemoryStream();

    const helpCode = await runCli(["--help"], { streamOut: helpOut.stream });
    const versionCode = await runCli(["--version"], { streamOut: versionOut.stream });

    expect(helpCode).toBe(0);
    expect(helpOut.getText()).toContain("Usage: nozo-remark");
    expect(versionCode).toBe(0);
    expect(versionOut.getText()).toBe(`${manifest.version}\n`);
  });

  test("--verbose 指定時は問題のないファイルも報告する", async () => {
    const { code, stderr } = await withTempDir(async (dir) => {
      writeFileSync(path.join(dir, "README.md"), "- valid\n");
      const err = createMemoryStream();
      const exitCode = await runCli(["--verbose"], {
        color: false,
        cwd: dir,
        streamError: err.stream,
      });

      return { code: exitCode, stderr: err.getText() };
    });

    expect(code).toBe(0);
    expect(stderr).toContain("README.md: no issues found");
  });

  test("--rc-path package.json で remarkConfig フィールドを読み込む", async () => {
    const { code, stderr } = await withTempDir(async (dir) => {
      writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({
          name: "fixture",
          remarkConfig: {
            plugins: [packageEntry],
          },
        }),
      );
      writeFileSync(path.join(dir, "README.md"), "1. ordered\n");
      const err = createMemoryStream();
      const exitCode = await runCli(["--rc-path", "package.json"], {
        color: false,
        cwd: dir,
        streamError: err.stream,
      });

      return { code: exitCode, stderr: err.getText() };
    });

    expect(code).toBe(1);
    expect(stderr).toContain("no-ordered-list");
  });

  test("--config エイリアスと個別ファイル・ディレクトリ指定で検査できる", async () => {
    const code = await withTempDir(async (dir) => {
      mkdirSync(path.join(dir, "docs"));
      writeFileSync(path.join(dir, "custom.mjs"), "export default { plugins: [] };\n");
      writeFileSync(path.join(dir, "docs/guide.md"), "1. ordered\n");
      const err = createMemoryStream();

      return runCli(["--config", "custom.mjs", "docs/guide.md"], {
        color: false,
        cwd: dir,
        streamError: err.stream,
      });
    });

    expect(code).toBe(0);
  });

  test("--ignore-path で除外されたファイルの番号付きリストを無視する", async () => {
    const code = await withTempDir(async (dir) => {
      writeFileSync(path.join(dir, ".remarkignore"), "ignored.md\n");
      writeFileSync(path.join(dir, "ignored.md"), "1. ignored\n");
      writeFileSync(path.join(dir, "README.md"), "- ok\n");
      const err = createMemoryStream();

      return runCli(["--ignore-path", ".remarkignore"], {
        color: false,
        cwd: dir,
        streamError: err.stream,
      });
    });

    expect(code).toBe(0);
  });

  test("対象 Markdown が 0 件でも存在しない --rc-path や --ignore-path は終了コード 1 を返す", async () => {
    const results = await withTempDir(async (dir) => {
      const rcErr = createMemoryStream();
      const ignoreErr = createMemoryStream();

      const rcCode = await runCli(["--rc-path", "missing.js"], {
        cwd: dir,
        streamError: rcErr.stream,
      });
      const ignoreCode = await runCli(["--ignore-path", "missing.ignore"], {
        cwd: dir,
        streamError: ignoreErr.stream,
      });

      return {
        ignoreCode,
        ignoreStderr: ignoreErr.getText(),
        rcCode,
        rcStderr: rcErr.getText(),
      };
    });

    expect(results.rcCode).toBe(1);
    expect(results.rcStderr).toContain("--rc-path");
    expect(results.ignoreCode).toBe(1);
    expect(results.ignoreStderr).toContain("--ignore-path");
  });

  test("壊れた --rc-path 設定の読み込み失敗時に cause を含めてエラー出力する", async () => {
    const { code, stderr } = await withTempDir(async (dir) => {
      writeFileSync(path.join(dir, "broken.mjs"), "export default {;\n");
      writeFileSync(path.join(dir, "README.md"), "- ok\n");
      const err = createMemoryStream();
      const exitCode = await runCli(["--rc-path", "broken.mjs"], {
        color: false,
        cwd: dir,
        streamError: err.stream,
      });

      return { code: exitCode, stderr: err.getText() };
    });

    expect(code).toBe(1);
    expect(stderr).toContain("Cannot parse given file");
    expect(stderr).toContain("Unexpected token");
  });
});
