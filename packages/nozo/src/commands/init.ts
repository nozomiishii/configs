import * as p from "@clack/prompts";
import { init as initCommitlint } from "@nozomiishii/commitlint-config/init";
import { init as initEslint, type PresetId } from "@nozomiishii/eslint-config/init";
import { init as initLefthook } from "@nozomiishii/lefthook-config/init";
import { init as initOxfmt } from "@nozomiishii/oxfmt-config/init";
import { init as initPostinstall } from "@nozomiishii/postinstall/init";
import { init as initPrettier } from "@nozomiishii/prettier-config/init";
import { init as initRemark } from "@nozomiishii/remark-config/init";
import { defineCommand } from "citty";
import { execFile } from "node:child_process";
import { promisify } from "node:util";
import {
  type Agent,
  detect,
  type DetectOptions,
  getUserAgent,
  resolveCommand,
} from "package-manager-detector";

const exec = promisify(execFile);

interface Tool {
  configure?: () => Promise<null | ToolConfig>;
  description: string;
  label: string;
  run: ToolInit;
}

interface ToolConfig {
  monorepo: boolean;
  preset: PresetId;
}

type ToolInit = (options: { cwd: string; monorepo?: boolean; preset?: PresetId }) => Promise<void>;

export const tools = {
  commitlint: {
    description: "Commit-message linting via commitlint",
    label: "@nozomiishii/commitlint-config",
    run: initCommitlint,
  },
  eslint: {
    configure: async () => {
      const preset = await p.select<PresetId>({
        initialValue: "nextjs",
        message: "Which ESLint preset?",
        options: [
          { hint: "React / Next.js web app", label: "nextjs", value: "nextjs" },
          {
            hint: "React / TanStack Start (Vite) web app",
            label: "tanstack-start",
            value: "tanstack-start",
          },
          { hint: "CLI / library (Node.js)", label: "node", value: "node" },
        ],
      });

      if (p.isCancel(preset)) {
        return null;
      }

      const monorepo = await p.select<boolean>({
        initialValue: false,
        message: "Is this a per-package config in a monorepo?",
        options: [
          {
            hint: "one eslint.config for the whole repo",
            label: "single repo",
            value: false,
          },
          {
            hint: "each package has its own; sets tsconfigRootDir",
            label: "monorepo (per-package)",
            value: true,
          },
        ],
      });

      if (p.isCancel(monorepo)) {
        return null;
      }

      return { monorepo, preset };
    },
    description: "JS/TS linting via ESLint",
    label: "@nozomiishii/eslint-config",
    run: initEslint,
  },
  lefthook: {
    description: "Git hooks via lefthook",
    label: "@nozomiishii/lefthook-config",
    run: initLefthook,
  },
  oxfmt: {
    description: "Code formatting via oxfmt",
    label: "@nozomiishii/oxfmt-config",
    run: initOxfmt,
  },
  postinstall: {
    description: "Repo bootstrap via @nozomiishii/postinstall",
    label: "@nozomiishii/postinstall",
    run: initPostinstall,
  },
  prettier: {
    description: "Code formatting via Prettier",
    label: "@nozomiishii/prettier-config",
    run: initPrettier,
  },
  remark: {
    description: "Markdown linting via remark",
    label: "@nozomiishii/remark-config",
    run: initRemark,
  },
} as const satisfies Record<string, Tool>;

export type ToolId = keyof typeof tools;

export const toolIds = Object.keys(tools) as ToolId[];

export const defaultToolIds = toolIds.filter((id) => id !== "prettier");

export async function resolvePackageManager(
  cwd: string,
  // 探索の終端。省略時はファイルシステムのルートまで遡る。
  stopDir?: DetectOptions["stopDir"],
): Promise<{ agent: Agent; source: "project" | "runner" }> {
  const detected = await detect(stopDir === undefined ? { cwd } : { cwd, stopDir });

  if (detected !== null) {
    return { agent: detected.agent, source: "project" };
  }

  // lockfile も packageManager フィールドも無い → nozo を起動したランナーを使う
  const runner = getUserAgent();

  if (runner !== null) {
    return { agent: runner, source: "runner" };
  }

  throw new Error(
    "Could not determine a package manager. Run nozo through a package manager such as `pnpm dlx nozo init`, `npx nozo init`, or `bunx nozo init`.",
  );
}

const initCommand = defineCommand({
  meta: {
    description: "Initialize a project with nozo configs",
    name: "init",
  },
  async run() {
    p.intro("nozo init");

    const selected = await p.multiselect<ToolId>({
      initialValues: defaultToolIds,
      message: "Which tools do you want to set up?",
      options: toolIds.map((id) => ({
        hint: tools[id].description,
        label: id,
        value: id,
      })),
      required: true,
    });

    if (p.isCancel(selected)) {
      p.cancel("Cancelled.");

      return;
    }

    // 追加設定が要るツールは install 前にまとめて尋ねる
    const configs: Partial<Record<ToolId, ToolConfig>> = {};

    for (const id of selected) {
      const tool = tools[id];

      if (!("configure" in tool)) {
        continue;
      }

      const configured = await tool.configure();

      if (configured === null) {
        p.cancel("Cancelled.");

        return;
      }

      configs[id] = configured;
    }

    const cwd = process.cwd();
    const { agent, source } = await resolvePackageManager(cwd);
    p.log.info(
      source === "project"
        ? `Detected package manager: ${agent}`
        : `No package manager configured; using ${agent} from the current runner`,
    );

    for (const id of selected) {
      const tool = tools[id];
      const spinner = p.spinner();
      spinner.start(`Installing ${tool.label}`);

      try {
        const config = configs[id];
        await tool.run(config === undefined ? { cwd } : { cwd, ...config });
        spinner.stop(`${tool.label}: ok`);
      } catch (error) {
        spinner.stop(`${tool.label}: failed`);
        p.cancel(error instanceof Error ? error.message : String(error));

        return;
      }
    }

    const installSpinner = p.spinner();
    installSpinner.start(`Installing devDependencies with ${agent}`);

    try {
      const resolved = resolveCommand(agent, "install", []);

      if (resolved === null) {
        throw new Error(`Unsupported package manager: ${agent}`);
      }

      await exec(resolved.command, resolved.args, { cwd });
      installSpinner.stop("Installed");
    } catch (error) {
      installSpinner.stop("Install failed");
      p.cancel(error instanceof Error ? error.message : String(error));

      return;
    }

    p.outro("done");
  },
});

export default initCommand;
