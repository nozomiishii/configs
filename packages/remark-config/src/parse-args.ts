export type ParsedArgs =
  | {
      ignorePath: string | undefined;
      kind: "run";
      rcPath: string | undefined;
      targets: string[];
      verbose: boolean;
    }
  | { kind: "help" }
  | { kind: "version" };

/**
`nozo-remark` の CLI 引数を解析する。
*/
export function parseArgs(argv: readonly string[]): ParsedArgs {
  const targets: string[] = [];
  let rcPath: string | undefined;
  let ignorePath: string | undefined;
  let isVerbose = false;
  let isPositionalOnly = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];

    if (arg === undefined) {
      continue;
    }

    if (isPositionalOnly) {
      targets.push(arg);

      continue;
    }

    if (arg === "--") {
      isPositionalOnly = true;

      continue;
    }

    if (arg === "-h" || arg === "--help") {
      return { kind: "help" };
    }

    if (arg === "-V" || arg === "--version") {
      return { kind: "version" };
    }

    if (arg === "-v" || arg === "--verbose") {
      isVerbose = true;

      continue;
    }

    if (arg === "--rc-path" || arg === "--config") {
      rcPath = readOptionValue(argv, i, arg);
      i++;

      continue;
    }

    if (arg.startsWith("--rc-path=")) {
      const value = arg.slice("--rc-path=".length);

      if (!value) {
        throw new Error("Missing value for --rc-path");
      }

      rcPath = value;

      continue;
    }

    if (arg.startsWith("--config=")) {
      const value = arg.slice("--config=".length);

      if (!value) {
        throw new Error("Missing value for --config");
      }

      rcPath = value;

      continue;
    }

    if (arg === "--ignore-path") {
      ignorePath = readOptionValue(argv, i, arg);
      i++;

      continue;
    }

    if (arg.startsWith("--ignore-path=")) {
      const value = arg.slice("--ignore-path=".length);

      if (!value) {
        throw new Error("Missing value for --ignore-path");
      }

      ignorePath = value;

      continue;
    }

    if (arg.startsWith("-")) {
      throw new Error(`Unknown option: ${arg}`);
    }

    targets.push(arg);
  }

  return {
    ignorePath,
    kind: "run",
    rcPath,
    targets,
    verbose: isVerbose,
  };
}

function readOptionValue(argv: readonly string[], index: number, flag: string): string {
  const value = argv[index + 1];

  if (value === undefined || value === "" || value.startsWith("-")) {
    throw new Error(`Missing value for ${flag}`);
  }

  return value;
}
