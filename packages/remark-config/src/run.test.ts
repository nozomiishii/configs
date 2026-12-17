import { mkdirSync, mkdtempSync, rmSync, symlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { PassThrough, Readable } from "node:stream";
import { describe, expect, onTestFinished, test } from "vitest";
import { runRemark } from "./run";

function createMemoryStream(): { output: () => string; stream: PassThrough } {
  const stream = new PassThrough();
  const chunks: Buffer[] = [];
  stream.on("data", (chunk: Buffer) => {
    chunks.push(chunk);
  });

  return {
    output: () => Buffer.concat(chunks).toString("utf-8"),
    stream,
  };
}

function createTempDir(): string {
  const dir = mkdtempSync(path.join(tmpdir(), "nozo-remark-test-"));
  onTestFinished(() => {
    rmSync(dir, { force: true, recursive: true });
  });

  return dir;
}

describe("runRemark", () => {
  test(".remarkrc なしでも正常な Markdown は終了コード 0 を返す", async () => {
    const cwd = createTempDir();
    writeFileSync(path.join(cwd, "README.md"), "# Title\n\n- item\n");
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["README.md"],
      color: false,
      cwd,
      streamError: err.stream,
    });

    expect(code).toBe(0);
    expect(err.output()).toBe("");
  });

  test(".remarkrc なしでも同梱プリセット違反（em dash）は終了コード 1 を返す", async () => {
    const cwd = createTempDir();
    writeFileSync(path.join(cwd, "README.md"), "# Title\n\nFoo — bar\n");
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["README.md"],
      color: false,
      cwd,
      streamError: err.stream,
    });

    expect(code).toBe(1);
    expect(err.output()).toContain("no-em-dash");
  });

  test("サブフォルダの .remarkrc.mjs でルールを無効化できる", async () => {
    const cwd = createTempDir();
    const legalDir = path.join(cwd, "docs", "legal");
    mkdirSync(legalDir, { recursive: true });
    writeFileSync(path.join(legalDir, ".remarkrc.mjs"), "export default { plugins: [] };\n");
    writeFileSync(path.join(legalDir, "terms.md"), "# Terms\n\n1. First\n");
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["docs/legal/terms.md"],
      color: false,
      cwd,
      streamError: err.stream,
    });

    expect(code).toBe(0);
    expect(err.output()).toBe("");
  });

  test(".remarkignore に一致するファイルは --stdin0 経由でも静かに無視する", async () => {
    const cwd = createTempDir();
    writeFileSync(path.join(cwd, ".remarkignore"), "ignored.md\n");
    writeFileSync(path.join(cwd, "ignored.md"), "# Ignored\n\n**bold** — bad\n");
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["--stdin0"],
      color: false,
      cwd,
      stdin: Readable.from([Buffer.from("ignored.md\0", "utf-8")]),
      streamError: err.stream,
    });

    expect(code).toBe(0);
    expect(err.output()).toBe("");
  });

  test("--stdin0 は空白・日本語・glob メタ文字を含むパスを検証しシンボリックリンクは除外する", async () => {
    const cwd = createTempDir();
    mkdirSync(path.join(cwd, "docs", "(auth)"), { recursive: true });
    writeFileSync(path.join(cwd, "日本語 ファイル.md"), "# タイトル\n\n本文 — 違反\n");
    writeFileSync(path.join(cwd, "docs", "(auth)", "[id].md"), "# Route\n\n**bold**\n");
    writeFileSync(path.join(cwd, "target.md"), "# Target\n\n**bold**\n");
    symlinkSync(path.join(cwd, "target.md"), path.join(cwd, "link.md"));

    const linkErr = createMemoryStream();
    const linkCode = await runRemark({
      args: ["--stdin0"],
      color: false,
      cwd,
      stdin: Readable.from([Buffer.from("link.md\0", "utf-8")]),
      streamError: linkErr.stream,
    });

    expect(linkCode).toBe(0);
    expect(linkErr.output()).toBe("");

    const globLikeErr = createMemoryStream();
    const globLikeCode = await runRemark({
      args: ["--stdin0"],
      color: false,
      cwd,
      stdin: Readable.from([Buffer.from("docs/(auth)/[id].md\0", "utf-8")]),
      streamError: globLikeErr.stream,
    });

    expect(globLikeCode).toBe(1);
    expect(globLikeErr.output()).toContain("no-strong");

    const spaceErr = createMemoryStream();
    const spaceCode = await runRemark({
      args: ["--stdin0"],
      color: false,
      cwd,
      stdin: Readable.from([Buffer.from("日本語 ファイル.md\0link.md\0", "utf-8")]),
      streamError: spaceErr.stream,
    });

    expect(spaceCode).toBe(1);
    expect(spaceErr.output()).toContain("no-em-dash");
  });

  test("引数なし探索は配下の Markdown を検査しシンボリックリンクと壊れたリンクを除外する", async () => {
    const cwd = createTempDir();
    mkdirSync(path.join(cwd, "docs"), { recursive: true });
    writeFileSync(path.join(cwd, "docs", "clean.md"), "# Clean\n\n- ok\n");

    const outsideDir = createTempDir();
    writeFileSync(path.join(outsideDir, "bad.md"), "# Bad\n\n**bold**\n");
    symlinkSync(path.join(outsideDir, "bad.md"), path.join(cwd, "linked.md"));
    symlinkSync(outsideDir, path.join(cwd, "linked-dir"));
    symlinkSync(path.join(outsideDir, "missing.md"), path.join(cwd, "broken.md"));

    const cleanErr = createMemoryStream();
    const cleanCode = await runRemark({
      args: [],
      color: false,
      cwd,
      streamError: cleanErr.stream,
    });

    expect(cleanCode).toBe(0);
    expect(cleanErr.output()).toBe("");

    writeFileSync(path.join(cwd, "docs", "note.md"), "# Note\n\n**bold**\n");
    const badErr = createMemoryStream();
    const badCode = await runRemark({
      args: [],
      color: false,
      cwd,
      streamError: badErr.stream,
    });

    expect(badCode).toBe(1);
    expect(badErr.output()).toContain("no-strong");
  });

  test("--help は使い方を標準出力へ出して終了コード 0 を返す", async () => {
    const cwd = createTempDir();
    const out = createMemoryStream();
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["--help"],
      color: false,
      cwd,
      streamError: err.stream,
      streamOut: out.stream,
    });

    expect(code).toBe(0);
    expect(out.output()).toContain("Usage: nozo-remark");
    expect(err.output()).toBe("");
  });

  test("未知のオプションは終了コード 1 を返す", async () => {
    const cwd = createTempDir();
    const err = createMemoryStream();

    const code = await runRemark({
      args: ["--unknown-flag"],
      color: false,
      cwd,
      streamError: err.stream,
    });

    expect(code).toBe(1);
    expect(err.output()).toContain("Unknown option: --unknown-flag");
  });
});
