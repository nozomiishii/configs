import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { expect, test } from "vitest";
import { init } from ".";

interface PackageJson {
  devDependencies?: Record<string, string>;
}

// 一時ディレクトリで init を実行し、更新後の package.json を読み取る。
async function runInit(): Promise<PackageJson> {
  const tmpDir = mkdtempSync(path.join(tmpdir(), "nozo-remark-init-"));
  writeFileSync(
    path.join(tmpDir, "package.json"),
    `${JSON.stringify({ name: "fixture", version: "1.0.0" }, null, 2)}\n`,
  );

  try {
    await init({ cwd: tmpDir });

    return JSON.parse(readFileSync(path.join(tmpDir, "package.json"), "utf-8")) as PackageJson;
  } finally {
    rmSync(tmpDir, { force: true, recursive: true });
  }
}

test("init は @nozomiishii/remark-config を devDependencies に追加する", async () => {
  const pkg = await runInit();

  expect(pkg.devDependencies?.["@nozomiishii/remark-config"]).toMatch(/^\d+\.\d+\.\d+$/);
});
