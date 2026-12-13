import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, symlinkSync, unlinkSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { describe, expect, test, vi } from "vitest";
import { collectFiles } from "./collect-files";

function gitAdd(dir: string, ...paths: string[]): void {
  const result = spawnSync("git", ["add", ...paths], { cwd: dir, encoding: "utf-8" });

  if (result.status !== 0) {
    throw new Error(`git add failed: ${result.stderr}`);
  }
}

function initGitRepo(dir: string): void {
  const result = spawnSync("git", ["init", "-q"], { cwd: dir, encoding: "utf-8" });

  if (result.status !== 0) {
    throw new Error(`git init failed: ${result.stderr}`);
  }
}

function withTempDir<T>(run: (dir: string) => T): T {
  const dir = mkdtempSync(path.join(tmpdir(), "nozo-remark-collect-"));

  try {
    return run(dir);
  } finally {
    rmSync(dir, { force: true, recursive: true });
  }
}

describe("collectFiles（Git リポジトリ内）", () => {
  test("tracked・untracked の .md を収集し .gitignore 対象を除外する", () => {
    const files = withTempDir((dir) => {
      initGitRepo(dir);
      writeFileSync(path.join(dir, ".gitignore"), "ignored/\n*.ignored.md\n");
      writeFileSync(path.join(dir, "README.md"), "- ok\n");
      writeFileSync(path.join(dir, "untracked.md"), "- ok\n");
      writeFileSync(path.join(dir, "notes.txt"), "1. not markdown\n");
      writeFileSync(path.join(dir, "skip.ignored.md"), "1. ignored\n");
      mkdirSync(path.join(dir, "ignored"));
      writeFileSync(path.join(dir, "ignored/doc.md"), "1. ignored\n");
      gitAdd(dir, ".gitignore", "README.md");

      return collectFiles([], dir).map((file) => path.relative(dir, file));
    });

    expect(files).toStrictEqual(["README.md", "untracked.md"]);
  });

  test("シンボリックリンク先のファイルとディレクトリを除外する", () => {
    const files = withTempDir((root) => {
      const repo = path.join(root, "repo");
      const external = path.join(root, "external-skill");

      mkdirSync(path.join(repo, "home/.claude/skills"), { recursive: true });
      mkdirSync(external, { recursive: true });
      initGitRepo(repo);

      writeFileSync(path.join(repo, "README.md"), "- ok\n");
      writeFileSync(path.join(external, "SKILL.md"), "1. external ordered list\n");
      symlinkSync(external, path.join(repo, "home/.claude/skills/ext"));
      symlinkSync(path.join(external, "SKILL.md"), path.join(repo, "linked.md"));
      gitAdd(repo, "README.md", "home/.claude/skills/ext", "linked.md");

      return collectFiles([], repo).map((file) => path.relative(repo, file));
    });

    expect(files).toStrictEqual(["README.md"]);
  });

  test("引数にシンボリックリンクやリンク配下のパスを直接渡しても除外する", () => {
    const files = withTempDir((root) => {
      const repo = path.join(root, "repo");
      const subdir = path.join(repo, "subdir");
      const external = path.join(root, "external");

      mkdirSync(subdir, { recursive: true });
      mkdirSync(external, { recursive: true });
      writeFileSync(path.join(external, "SKILL.md"), "1. external\n");
      symlinkSync(external, path.join(repo, "skills"));
      symlinkSync(external, path.join(repo, "..skills"));
      symlinkSync(path.join(external, "SKILL.md"), path.join(repo, "linked.md"));

      return [
        ...collectFiles(["skills", "skills/SKILL.md", "..skills/SKILL.md", "linked.md"], repo),
        ...collectFiles(["../skills/SKILL.md"], subdir),
      ];
    });

    expect(files).toStrictEqual([]);
  });

  test("tracked ディレクトリが未ステージのシンボリックリンクに差し替わっても除外する", () => {
    const files = withTempDir((root) => {
      const repo = path.join(root, "repo");
      const external = path.join(root, "external");

      mkdirSync(path.join(repo, "sub"), { recursive: true });
      mkdirSync(external, { recursive: true });
      initGitRepo(repo);

      writeFileSync(path.join(repo, "README.md"), "- ok\n");
      writeFileSync(path.join(repo, "sub/doc.md"), "- tracked\n");
      gitAdd(repo, "README.md", "sub/doc.md");

      rmSync(path.join(repo, "sub"), { force: true, recursive: true });
      writeFileSync(path.join(external, "doc.md"), "1. external\n");
      symlinkSync(external, path.join(repo, "sub"));

      return collectFiles([], repo).map((file) => path.relative(repo, file));
    });

    expect(files).toStrictEqual(["README.md"]);
  });

  test("node_modules が .gitignore に無くても除外し、GIT_DIR 設定下でもサブディレクトリで .gitignore を効かせる", () => {
    const files = withTempDir((dir) => {
      initGitRepo(dir);
      mkdirSync(path.join(dir, "docs/ignored"), { recursive: true });
      mkdirSync(path.join(dir, "node_modules/pkg"), { recursive: true });
      writeFileSync(path.join(dir, ".gitignore"), "docs/ignored/\n");
      writeFileSync(path.join(dir, "docs/guide.md"), "- ok\n");
      writeFileSync(path.join(dir, "docs/ignored/skip.md"), "1. ignored\n");
      writeFileSync(path.join(dir, "node_modules/pkg/README.md"), "1. third-party\n");

      vi.stubEnv("GIT_DIR", ".git");

      try {
        return {
          all: collectFiles([], dir).map((file) => path.relative(dir, file)),
          sub: collectFiles(["docs"], dir).map((file) => path.relative(dir, file)),
        };
      } finally {
        vi.unstubAllEnvs();
      }
    });

    expect(files).toStrictEqual({
      all: ["docs/guide.md"],
      sub: ["docs/guide.md"],
    });
  });

  test("末尾スラッシュ付きのシンボリックリンク cwd でも配下の .md を収集できる", () => {
    const files = withTempDir((root) => {
      const realRepo = path.join(root, "real-repo");
      const linkRepo = path.join(root, "link-repo");

      mkdirSync(realRepo, { recursive: true });
      writeFileSync(path.join(realRepo, "README.md"), "- ok\n");
      symlinkSync(realRepo, linkRepo);

      return collectFiles([], `${linkRepo}/`).map((file) => path.basename(file));
    });

    expect(files).toStrictEqual(["README.md"]);
  });

  test("削除済みだが git index に残っているファイルをスキップする", () => {
    const files = withTempDir((dir) => {
      initGitRepo(dir);
      writeFileSync(path.join(dir, "keep.md"), "- ok\n");
      writeFileSync(path.join(dir, "deleted.md"), "1. deleted\n");
      gitAdd(dir, "keep.md", "deleted.md");
      unlinkSync(path.join(dir, "deleted.md"));

      return collectFiles([], dir).map((file) => path.relative(dir, file));
    });

    expect(files).toStrictEqual(["keep.md"]);
  });

  test("日本語ファイル名や glob 特殊文字を含むパスを正しく収集する", () => {
    const files = withTempDir((dir) => {
      initGitRepo(dir);
      mkdirSync(path.join(dir, "docs/(group)"), { recursive: true });
      writeFileSync(path.join(dir, "運用ガイド.md"), "- ok\n");
      writeFileSync(path.join(dir, "docs/(group)/[slug].md"), "- ok\n");
      gitAdd(dir, ".");

      return collectFiles([], dir).map((file) => path.relative(dir, file));
    });

    expect(files).toStrictEqual(["docs/(group)/[slug].md", "運用ガイド.md"]);
  });
});

describe("collectFiles（Git リポジトリ外・エラー系）", () => {
  test("git 外では node_modules とシンボリックリンクを除いて .md を収集する", () => {
    const files = withTempDir((root) => {
      const project = path.join(root, "project");
      const external = path.join(root, "external");

      mkdirSync(path.join(project, "docs"), { recursive: true });
      mkdirSync(path.join(project, "node_modules/pkg"), { recursive: true });
      mkdirSync(path.join(project, ".github"), { recursive: true });
      mkdirSync(external, { recursive: true });

      writeFileSync(path.join(project, "docs/guide.md"), "- ok\n");
      writeFileSync(path.join(project, ".github/PULL_REQUEST_TEMPLATE.md"), "- ok\n");
      writeFileSync(path.join(project, "node_modules/pkg/README.md"), "1. ignored\n");
      writeFileSync(path.join(external, "EXT.md"), "1. external\n");
      symlinkSync(external, path.join(project, "ext-link"));

      return collectFiles([], project).map((file) => path.relative(project, file));
    });

    expect(files).toStrictEqual([".github/PULL_REQUEST_TEMPLATE.md", "docs/guide.md"]);
  });

  test("存在しないパスを指定するとエラーを投げる", () => {
    expect(() => withTempDir((dir) => collectFiles(["missing.md"], dir))).toThrow(
      "Path not found: missing.md",
    );
  });
});
