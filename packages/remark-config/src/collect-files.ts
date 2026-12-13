import { spawnSync } from "node:child_process";
import { lstatSync, readdirSync, realpathSync, statSync } from "node:fs";
import path from "node:path";
import { env as processEnv } from "node:process";

const skippedDirectoryNames = new Set([".git", "node_modules"]);
const gitEnvVarsToStrip = ["GIT_DIR", "GIT_WORK_TREE", "GIT_INDEX_FILE", "GIT_COMMON_DIR"];

/**
検査対象の Markdown ファイルの絶対パス一覧を収集する。

- 引数省略時は `cwd` 配下を対象にする。
- ディレクトリは Git リポジトリ内なら `git ls-files` で `.gitignore` 対象を除外し、
  Git 外では `.git` / `node_modules` を除いて再帰走査する。
- シンボリックリンク（ファイル・ディレクトリ双方）は辿らず除外する。
*/
export function collectFiles(targets: readonly string[], cwd: string): string[] {
  const normalizedCwd = path.resolve(cwd);
  const realCwd = safeRealpath(normalizedCwd);
  const resolvedTargets = targets.length > 0 ? targets : ["."];
  const collected = new Set<string>();

  for (const rawTarget of resolvedTargets) {
    const kind = inspectTarget(rawTarget, normalizedCwd, realCwd);

    if (kind === "symlink") {
      continue;
    }

    const absTarget = path.resolve(normalizedCwd, rawTarget);

    if (kind === "file") {
      collected.add(absTarget);

      continue;
    }

    const dirFiles = collectFromGit(absTarget) ?? walkDirectory(absTarget);

    for (const file of dirFiles) {
      collected.add(file);
    }
  }

  return [...collected].toSorted(compareStrings);
}

function buildGitEnv(): NodeJS.ProcessEnv {
  const env: NodeJS.ProcessEnv = { ...processEnv };

  for (const key of gitEnvVarsToStrip) {
    Reflect.deleteProperty(env, key);
  }

  return env;
}

/**
Git 管理下のディレクトリから `.gitignore` 対象とシンボリックリンクを除いた `.md` ファイルを収集する。
Git リポジトリ外、または `git` が利用できない環境では `null` を返す。
*/
function collectFromGit(dir: string): null | string[] {
  const result = spawnSync(
    "git",
    ["ls-files", "-z", "--cached", "--others", "--exclude-standard"],
    {
      cwd: dir,
      encoding: "utf-8",
      env: buildGitEnv(),
      maxBuffer: 50 * 1024 * 1024,
    },
  );

  if (result.error) {
    if (isErrnoException(result.error) && result.error.code === "ENOENT") {
      return null;
    }

    throw result.error;
  }

  if (result.status !== 0) {
    if (/not a git repository/i.test(result.stderr)) {
      return null;
    }

    throw new Error(`git ls-files failed: ${result.stderr.trim()}`);
  }

  const files: string[] = [];
  const dirSymlinkCache = new Map<string, boolean>();

  for (const entry of result.stdout.split("\0")) {
    if (!entry || !isMarkdownFile(entry)) {
      continue;
    }

    if (entry.split("/").includes("node_modules")) {
      continue;
    }

    if (hasSymlinkParent(dir, entry, dirSymlinkCache)) {
      continue;
    }

    const absPath = path.join(dir, entry);

    if (isRegularFile(absPath)) {
      files.push(absPath);
    }
  }

  return files;
}

function compareStrings(a: string, b: string): number {
  if (a < b) {
    return -1;
  }

  if (a > b) {
    return 1;
  }

  return 0;
}

function findCheckBase(target: string, normalizedCwd: string, realCwd: null | string): string {
  const candidates = [normalizedCwd];

  if (realCwd !== null && realCwd !== normalizedCwd) {
    candidates.push(realCwd);
  }

  let bestBase = path.parse(target).root;

  for (const candidate of candidates) {
    const ancestor = longestCommonAncestor(candidate, target);

    if (ancestor.length > bestBase.length) {
      bestBase = ancestor;
    }
  }

  return bestBase;
}

function hasSymlinkParent(baseDir: string, relFile: string, cache: Map<string, boolean>): boolean {
  const segments = relFile.split("/");

  if (segments.length <= 1) {
    return false;
  }

  let current = baseDir;

  const parentSegments = segments.slice(0, -1);

  for (const segment of parentSegments) {
    current = path.join(current, segment);

    const cached = cache.get(current);

    if (cached !== undefined) {
      if (cached) {
        return true;
      }

      continue;
    }

    let isSymlink: boolean;

    try {
      isSymlink = lstatSync(current).isSymbolicLink();
    } catch (error) {
      if (isErrnoException(error) && error.code === "ENOENT") {
        isSymlink = true;
      } else {
        throw error;
      }
    }

    cache.set(current, isSymlink);

    if (isSymlink) {
      return true;
    }
  }

  return false;
}

/**
基準ディレクトリ（`cwd` または共通祖先）から末尾までの各セグメントに
シンボリックリンクが含まれるか調べる。
基準より上位（macOS の /var -> /private/var 等）は検査しない。
*/
function inspectTarget(
  rawTarget: string,
  normalizedCwd: string,
  realCwd: null | string,
): "directory" | "file" | "symlink" {
  const absTarget = path.resolve(normalizedCwd, rawTarget);

  // cwd 自体（`.` や引数省略時）は作業ディレクトリとして辿り、配下の symlink のみ除外する。
  if (absTarget === normalizedCwd || (realCwd !== null && absTarget === realCwd)) {
    const stat = statSync(absTarget);

    return stat.isDirectory() ? "directory" : "file";
  }

  const base = findCheckBase(absTarget, normalizedCwd, realCwd);
  const relative = path.relative(base, absTarget);
  const segments = relative.split(path.sep).filter(Boolean);
  let current = base;

  for (const segment of segments) {
    current = path.join(current, segment);

    const stat = lstatOrNotFound(current, rawTarget);

    if (stat.isSymbolicLink()) {
      return "symlink";
    }

    if (current === absTarget) {
      if (stat.isDirectory()) {
        return "directory";
      }

      if (stat.isFile()) {
        return "file";
      }

      return "symlink";
    }
  }

  const stat = lstatOrNotFound(absTarget, rawTarget);

  if (stat.isSymbolicLink()) {
    return "symlink";
  }

  if (stat.isDirectory()) {
    return "directory";
  }

  if (stat.isFile()) {
    return "file";
  }

  return "symlink";
}

function isErrnoException(error: unknown): error is NodeJS.ErrnoException {
  return error instanceof Error && "code" in error;
}

function isMarkdownFile(filePath: string): boolean {
  return path.extname(filePath).toLowerCase() === ".md";
}

function isRegularFile(filePath: string): boolean {
  try {
    return lstatSync(filePath).isFile();
  } catch (error) {
    if (isErrnoException(error) && error.code === "ENOENT") {
      return false;
    }

    throw error;
  }
}

function longestCommonAncestor(a: string, b: string): string {
  const parsedA = path.parse(a);
  const parsedB = path.parse(b);

  if (parsedA.root !== parsedB.root) {
    return parsedB.root;
  }

  const segmentsA = a.slice(parsedA.root.length).split(path.sep).filter(Boolean);
  const segmentsB = b.slice(parsedB.root.length).split(path.sep).filter(Boolean);
  const common: string[] = [];

  for (const [index, segment] of segmentsA.entries()) {
    if (segment !== segmentsB[index]) {
      break;
    }

    common.push(segment);
  }

  return path.join(parsedA.root, ...common);
}

function lstatOrNotFound(targetPath: string, displayPath: string) {
  try {
    return lstatSync(targetPath);
  } catch (error) {
    if (isErrnoException(error) && error.code === "ENOENT") {
      throw new Error(`Path not found: ${displayPath}`, { cause: error });
    }

    throw error;
  }
}

function safeRealpath(targetPath: string): null | string {
  try {
    return realpathSync(targetPath);
  } catch {
    return null;
  }
}

/**
Git 外のディレクトリを再帰走査して `.md` ファイルを収集する。
シンボリックリンクと `.git` / `node_modules` には入らない。
*/
function walkDirectory(dir: string): string[] {
  const files: string[] = [];
  const entries = readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isSymbolicLink()) {
      continue;
    }

    const fullPath = path.join(dir, entry.name);

    if (entry.isDirectory()) {
      if (skippedDirectoryNames.has(entry.name)) {
        continue;
      }

      files.push(...walkDirectory(fullPath));
    } else if (entry.isFile() && isMarkdownFile(entry.name)) {
      files.push(fullPath);
    }
  }

  return files;
}
