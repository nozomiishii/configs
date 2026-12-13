import { accessSync, readFileSync } from "node:fs";
import path from "node:path";
import { env } from "node:process";
import { remark } from "remark";
import { engine } from "unified-engine";
import { VFile } from "vfile";
import preset from ".";
import { collectFiles } from "./collect-files";
import { parseArgs } from "./parse-args";

export interface RunCliOptions {
  color?: boolean;
  cwd?: string;
  streamError?: NodeJS.WritableStream;
  streamOut?: NodeJS.WritableStream;
}

const helpText = `Usage: nozo-remark [options] [paths...]

Lint Markdown files using the bundled @nozomiishii/remark-config preset.
Lint-only (never writes files or formatted Markdown to stdout) and exits with
code 1 on any warning or error.

Options:
  --rc-path <path>      Override bundled preset with an explicit remark config
  --config <path>       Alias for --rc-path
  --ignore-path <path>  Path to a remark ignore file
  -v, --verbose         Report all checked files, including clean files
  -V, --version         Print version
  -h, --help            Print help
`;

/**
`nozo-remark` CLI の本体を実行し、終了コード（`0` または `1`）を返す。
*/
export async function runCli(
  argv: readonly string[],
  options: RunCliOptions = {},
): Promise<number> {
  const cwd = path.resolve(options.cwd ?? process.cwd());
  const streamOut = options.streamOut ?? process.stdout;
  const streamError = options.streamError ?? process.stderr;

  try {
    const parsed = parseArgs(argv);

    if (parsed.kind === "help") {
      streamOut.write(helpText);

      return 0;
    }

    if (parsed.kind === "version") {
      streamOut.write(`${readVersion()}\n`);

      return 0;
    }

    if (parsed.rcPath !== undefined) {
      ensureReadableFile(parsed.rcPath, cwd, "--rc-path");
    }

    if (parsed.ignorePath !== undefined) {
      ensureReadableFile(parsed.ignorePath, cwd, "--ignore-path");
    }

    const filePaths = collectFiles(parsed.targets, cwd);

    if (filePaths.length === 0) {
      return 0;
    }

    const vfiles = filePaths.map((filePath) => new VFile({ path: filePath }));
    const shouldColor = options.color ?? (!("NO_COLOR" in env) && isTtyStream(streamError));

    const { code } = await engine({
      color: shouldColor,
      cwd,
      defaultConfig: parsed.rcPath === undefined ? preset : undefined,
      detectConfig: false,
      detectIgnore: false,
      files: vfiles,
      frail: true,
      ignorePath: parsed.ignorePath,
      out: false,
      output: false,
      packageField: "remarkConfig",
      pluginPrefix: "remark",
      processor: remark,
      quiet: !parsed.verbose,
      rcPath: parsed.rcPath,
      silentlyIgnore: parsed.ignorePath !== undefined,
      streamError,
      streamOut,
    });

    return code;
  } catch (error) {
    streamError.write(`nozo-remark: ${formatError(error)}\n`);

    return 1;
  }
}

function ensureReadableFile(filePath: string, cwd: string, optionName: string): void {
  const resolved = path.resolve(cwd, filePath);

  try {
    accessSync(resolved);
  } catch (error) {
    throw new Error(`Cannot read ${optionName} file: ${filePath}`, { cause: error });
  }
}

function formatError(error: unknown): string {
  const messages: string[] = [];
  const seen = new Set<unknown>();
  let current: unknown = error;

  while (current !== undefined && !seen.has(current)) {
    seen.add(current);

    if (current instanceof Error) {
      messages.push(current.message);
      current = current.cause;
    } else if (typeof current === "string") {
      messages.push(current);
      break;
    } else {
      break;
    }
  }

  return messages.join(": ");
}

function isTtyStream(stream: NodeJS.WritableStream): boolean {
  return "isTTY" in stream && Boolean(stream.isTTY);
}

function readVersion(): string {
  const pkgUrl = new URL("../package.json", import.meta.url);
  const pkg = JSON.parse(readFileSync(pkgUrl, "utf-8")) as { version: string };

  return pkg.version;
}
