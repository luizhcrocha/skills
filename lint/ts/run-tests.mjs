// Runs every RuleTester suite in the pack (anti-slop/, tstack/), one node process each, the .ts run as it is
// (Node strips the types; tsx is not needed), then the landmines fork's suites (landmines/), vitest files that lint
// fixtures with the oxlint binary in node_modules, in $TSTACK_TEST_JOBS workers. The suites run under node, not bun:
// oxlint's RuleTester refuses "other runtimes" (rawTransferSupported). bun installs the pack (bun.lock).
// anti-slop's require-readable-spacing-cli test shells out to `pnpm exec oxlint`;
// it runs only where pnpm is installed.
import { spawnSync } from "node:child_process";
import { existsSync, mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL(".", import.meta.url));

function tests(directory) {
  return readdirSync(directory, { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    if (entry.isDirectory()) return entry.name === "node_modules" ? [] : tests(path);
    return entry.name.endsWith(".test.ts") ? [path] : [];
  });
}

const hasPnpm = spawnSync("pnpm", ["--version"], { stdio: "ignore" }).status === 0;
// Each landmines fixture starts an oxlint that loads the plugin's TypeScript. The cache keeps the compiled modules
// between those starts, which were most of the suite's CPU.
const compileCache = mkdtempSync(join(tmpdir(), "lint-ts-compile-cache-"));
const env = { ...process.env, NODE_COMPILE_CACHE: compileCache };
const failed = [];
let ran = 0;
for (const file of ["anti-slop", "tstack"]
  .map((d) => join(root, d))
  .filter((d) => existsSync(d))
  .flatMap(tests).sort()) {
  const name = relative(root, file);
  if (file.endsWith("-cli.test.ts") && !hasPnpm) {
    console.log(`skip ${name} (needs pnpm)`);
    continue;
  }
  const run = spawnSync("node", [file], { stdio: "inherit", env });
  ran += 1;
  if (run.status !== 0) failed.push(name);
  console.log(`${run.status === 0 ? "ok  " : "FAIL"} ${name}`);
}
// One vitest runs every landmines suite: its workers share vitest's start and the eslint import (--no-isolate).
// no-test-doubles' "through the repository config" case lints with upstream's own .oxlintrc.jsonc, which
// is not vendored: it is filtered out here rather than patched in the fork.
const upstreamOnly = "^(?!.*through the repository config)";
const vitest = join(root, "node_modules", ".bin", "vitest");
const workers = process.env.TSTACK_TEST_JOBS || "4";
const landmines = spawnSync(
  vitest,
  ["run", "--root", root, "--reporter", "dot", "--no-isolate", "--maxWorkers", workers, "-t", upstreamOnly, "landmines"],
  { stdio: "inherit", env },
);
ran += 1;
if (landmines.status !== 0) failed.push("landmines");
console.log(`${landmines.status === 0 ? "ok  " : "FAIL"} landmines`);
rmSync(compileCache, { recursive: true, force: true });
console.log(`${ran - failed.length}/${ran} suites passed`);
process.exit(failed.length === 0 ? 0 : 1);
