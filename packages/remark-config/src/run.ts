import markdownExtensions from "markdown-extensions";
import { lstat, readdir } from "node:fs/promises";
import path from "node:path";
import { remark } from "remark";
import { engine } from "unified-engine";
import { VFile } from "vfile";
import preset from ".";

export interface RunRemarkOptions {
  args: readonly string[];
  color?: boolean;
  cwd?: string;
  stdin?: NodeJS.ReadableStream;
  streamError?: NodeJS.WritableStream;
  streamOut?: NodeJS.WritableStream;
}

interface ParsedArgs {
  files: string[];
  isHelp: boolean;
  isStdin0: boolean;
  isVerbose: boolean;
}

const MARKDOWN_EXTS = new Set(markdownExtensions.map((ext) => `.${ext}`));
const SKIPPED_DIRS = new Set([".git", "node_modules"]);
const USAGE = [
  "Usage: nozo-remark [options] [path ...]",
  "",
  "Options:",
  "  --stdin0    Read NUL-delimited file paths from stdin",
  "  --verbose   Print clean files as well as errors",
  "  -h, --help  Show this help message",
  "",
].join("\n");

/**
Run remark linting with `@nozomiishii/remark-config` as the fallback preset.

リポジトリに `.remarkrc.*` が無いときは同梱プリセットを既定として使い、
ルートやサブフォルダに `.remarkrc.*` があるファイルではそちらの設定をそのまま優先する。
CI（`run-remark.sh`）と揃え、ファイル・ディレクトリ探索の双方でシンボリックリンクを除外する。
*/
export async function runRemark(options: RunRemarkOptions): Promise<0 | 1> {
  const cwd = options.cwd ?? process.cwd();
  const streamError = options.streamError ?? process.stderr;
  const streamOut = options.streamOut ?? process.stdout;
  const stdin = options.stdin ?? process.stdin;

  let parsed: ParsedArgs;

  try {
    parsed = parseArgs(options.args);
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    streamError.write(`${message}\n`);

    return 1;
  }

  if (parsed.isHelp) {
    streamOut.write(USAGE);

    return 0;
  }

  let targetFiles: (string | VFile)[];

  if (parsed.isStdin0) {
    if (parsed.files.length > 0) {
      streamError.write("Cannot combine --stdin0 with positional file arguments.\n");

      return 1;
    }

    const rawFiles = await readNullSeparatedPaths(stdin);
    targetFiles = await collectRegularVFiles(rawFiles, cwd);
  } else {
    const entries = parsed.files.length === 0 ? ["."] : parsed.files;
    targetFiles = await resolvePositionalTargets(entries, cwd);
  }

  if (targetFiles.length === 0) {
    return 0;
  }

  const isTty = "isTTY" in streamError && streamError.isTTY === true;
  const result = await engine({
    color: options.color ?? isTty,
    cwd,
    defaultConfig: preset,
    detectConfig: true,
    detectIgnore: true,
    extensions: [...markdownExtensions],
    files: targetFiles,
    ignoreName: ".remarkignore",
    out: false,
    packageField: "remarkConfig",
    pluginPrefix: "remark",
    processor: remark,
    quiet: !parsed.isVerbose,
    rcName: ".remarkrc",
    silentlyIgnore: true,
    streamError,
    streamOut,
  });

  return result.code;
}

/**
ディレクトリ配下の Markdown 通常ファイルを再帰収集する。
`unified-engine` のディレクトリ探索は `fs.stat` でシンボリックリンクを追跡するため、
自前で `withFileTypes` を使ってシンボリックリンク（壊れたリンクを含む）を除外する。
*/
async function collectMarkdownInDir(dirPath: string): Promise<VFile[]> {
  const collected: VFile[] = [];
  const entries = await readdir(dirPath, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isSymbolicLink()) {
      continue;
    }

    const fullPath = path.join(dirPath, entry.name);

    if (entry.isDirectory()) {
      if (SKIPPED_DIRS.has(entry.name)) {
        continue;
      }

      collected.push(...(await collectMarkdownInDir(fullPath)));
      continue;
    }

    if (entry.isFile() && MARKDOWN_EXTS.has(path.extname(entry.name).toLowerCase())) {
      collected.push(new VFile({ path: fullPath }));
    }
  }

  return collected;
}

/**
`--stdin0` で渡されたパスから通常ファイルだけを `VFile` に包んで返す。
`VFile` で渡すことで `[id].md` や `(group)/README.md` のような glob メタ文字を含む
実ファイルパスが `unified-engine` 側で glob 誤解釈されるのを防ぐ。
*/
async function collectRegularVFiles(entries: readonly string[], cwd: string): Promise<VFile[]> {
  const kept: VFile[] = [];

  for (const entry of entries) {
    const resolved = path.resolve(cwd, entry);

    try {
      const stat = await lstat(resolved);

      if (stat.isFile()) {
        kept.push(new VFile({ path: resolved }));
      }
    } catch {
      // ステージ後に削除されたパスなどは静かにスキップする
    }
  }

  return kept;
}

function parseArgs(args: readonly string[]): ParsedArgs {
  const files: string[] = [];
  let isHelp = false;
  let isStdin0 = false;
  let isVerbose = false;
  let isPositionalOnly = false;

  for (const arg of args) {
    if (isPositionalOnly) {
      files.push(arg);
      continue;
    }

    if (arg === "--") {
      isPositionalOnly = true;
      continue;
    }

    if (arg === "-h" || arg === "--help") {
      isHelp = true;
      continue;
    }

    if (arg === "--stdin0") {
      isStdin0 = true;
      continue;
    }

    if (arg === "--verbose") {
      isVerbose = true;
      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }

    files.push(arg);
  }

  return { files, isHelp, isStdin0, isVerbose };
}

async function readNullSeparatedPaths(stream: NodeJS.ReadableStream): Promise<string[]> {
  const chunks: Buffer[] = [];

  for await (const chunk of stream) {
    chunks.push(typeof chunk === "string" ? Buffer.from(chunk, "utf-8") : Buffer.from(chunk));
  }

  return Buffer.concat(chunks)
    .toString("utf-8")
    .split("\0")
    .filter((entry) => entry.length > 0);
}

/**
位置引数を解決する。
- シンボリックリンクは除外する
- 通常ファイルは `VFile` で渡して glob メタ文字の誤解釈を防ぐ
- ディレクトリはシンボリックリンクを辿らない再帰探索で Markdown を集める
- 未存在パス・glob パターンは文字列のまま `unified-engine` に委ねる
*/
async function resolvePositionalTargets(
  entries: readonly string[],
  cwd: string,
): Promise<(string | VFile)[]> {
  const targets: (string | VFile)[] = [];

  for (const entry of entries) {
    const resolved = path.resolve(cwd, entry);

    try {
      const stat = await lstat(resolved);

      if (stat.isSymbolicLink()) {
        continue;
      }

      if (stat.isDirectory()) {
        targets.push(...(await collectMarkdownInDir(resolved)));
        continue;
      }

      if (stat.isFile()) {
        targets.push(new VFile({ path: resolved }));
        continue;
      }
    } catch {
      // glob パターンや未存在パスは unified-engine に渡して展開・エラー報告させる
    }

    targets.push(entry);
  }

  return targets;
}
