import { runRemark } from "./run";

try {
  process.exitCode = await runRemark({ args: process.argv.slice(2) });
} catch (error) {
  const message = error instanceof Error ? (error.stack ?? error.message) : String(error);
  process.stderr.write(`${message}\n`);
  process.exitCode = 1;
}
