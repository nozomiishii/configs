import { spawnSync } from "node:child_process";
import {
  existsSync,
  mkdirSync,
  mkdtempSync,
  readFileSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, test } from "vitest";

const packageRoot = fileURLToPath(new URL("..", import.meta.url));
const bin = path.join(packageRoot, "bin/nozo-remark.js");

function publishedBins(): Record<string, string> {
  const manifest = readFileSync(path.join(packageRoot, "package.json"), "utf-8");

  return (JSON.parse(manifest) as { bin: Record<string, string> }).bin;
}

function runBin(dir: string, args: readonly string[] = []) {
  return spawnSync(process.execPath, [bin, ...args], {
    cwd: dir,
    encoding: "utf-8",
  });
}

function withTempDir<T>(run: (dir: string) => T): T {
  const dir = mkdtempSync(path.join(tmpdir(), "nozo-remark-e2e-"));

  try {
    return run(dir);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
}

describe("nozo-remark bin (e2e)", () => {
  test("番号付きリストを検知して終了コード 1 を返し、stdout 出力やファイル書き換えを行わない", () => {
    const original = "# Title\n\n1. first\n2. second\n";
    const { after, result } = withTempDir((dir) => {
      const target = path.join(dir, "README.md");
      writeFileSync(target, original);

      const runResult = runBin(dir);

      return { after: readFileSync(target, "utf-8"), result: runResult };
    });

    expect(result.status).toBe(1);
    expect(result.stdout).toBe("");
    expect(result.stderr).toContain("no-ordered-list");
    expect(after).toBe(original);
  });

  test("箇条書き・コードブロック内番号・局所許可のみのファイルは終了コード 0 を返す", () => {
    const result = withTempDir((dir) => {
      writeFileSync(
        path.join(dir, "README.md"),
        [
          "# Title",
          "",
          "- 箇条書き",
          "",
          "```markdown",
          "1. コードブロック内",
          "```",
          "",
          "<!--lint disable no-ordered-list-->",
          "",
          "1. 条文",
          "",
          "<!--lint enable no-ordered-list-->",
          "",
        ].join("\n"),
      );

      return runBin(dir);
    });

    expect(result.status).toBe(0);
    expect(result.stdout).toBe("");
    expect(result.stderr).toBe("");
  });

  test("対象 Markdown が 0 件のディレクトリでも終了コード 0 で終了する", () => {
    const result = withTempDir((dir) => runBin(dir));

    expect(result.status).toBe(0);
  });

  test("ローカルの .remarkrc.js や package.json の remarkConfig を無視して同梱プリセットで検査する", () => {
    const result = withTempDir((dir) => {
      writeFileSync(path.join(dir, ".remarkrc.js"), "export default { plugins: [] };\n");
      writeFileSync(
        path.join(dir, "package.json"),
        JSON.stringify({ remarkConfig: { plugins: [] } }),
      );
      writeFileSync(path.join(dir, "README.md"), "1. ordered\n");

      return runBin(dir);
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("no-ordered-list");
  });

  test("--rc-path を明示した場合は指定設定で上書きできる", () => {
    const result = withTempDir((dir) => {
      writeFileSync(path.join(dir, "custom.remarkrc.mjs"), "export default { plugins: [] };\n");
      writeFileSync(path.join(dir, "README.md"), "1. ordered\n");

      return runBin(dir, ["--rc-path", "custom.remarkrc.mjs"]);
    });

    expect(result.status).toBe(0);
  });

  test("git リポジトリ内の .gitignore 対象とシンボリックリンク先にある番号付きリストを無視する", () => {
    const result = withTempDir((root) => {
      const repo = path.join(root, "repo");
      const external = path.join(root, "external");

      mkdirSync(repo, { recursive: true });
      mkdirSync(external, { recursive: true });
      spawnSync("git", ["init", "-q"], { cwd: repo });

      writeFileSync(path.join(repo, ".gitignore"), "ignored.md\n");
      writeFileSync(path.join(repo, "README.md"), "- valid\n");
      writeFileSync(path.join(repo, "ignored.md"), "1. ignored\n");
      writeFileSync(path.join(external, "SKILL.md"), "1. external\n");
      symlinkSync(external, path.join(repo, "external-skills"));

      return runBin(repo);
    });

    expect(result.status).toBe(0);
  });

  test("glob 特殊文字を含むファイル名の番号付きリストも検知する", () => {
    const result = withTempDir((dir) => {
      mkdirSync(path.join(dir, "(group)"));
      writeFileSync(path.join(dir, "(group)/[slug].md"), "1. ordered\n");

      return runBin(dir);
    });

    expect(result.status).toBe(1);
    expect(result.stderr).toContain("no-ordered-list");
  });

  test("存在しないパスや不明なオプションでは終了コード 1 を返す", () => {
    const statuses = withTempDir((dir) => [
      runBin(dir, ["missing.md"]).status,
      runBin(dir, ["--unknown"]).status,
    ]);

    expect(statuses).toStrictEqual([1, 1]);
  });
});

describe("公開する bin の契約", () => {
  test("nozo-remark コマンドが公開され実在するファイルを指している", () => {
    const bins = publishedBins();

    expect(bins).toHaveProperty("nozo-remark");

    const missing = Object.entries(bins)
      .filter(([, target]) => !existsSync(path.join(packageRoot, target)))
      .map(([name]) => name);

    expect(missing).toStrictEqual([]);
  });
});
