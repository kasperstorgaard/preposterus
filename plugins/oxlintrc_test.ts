// What RuleTester can't show: that .oxlintrc.json wires the rules up, and what
// Oxlint itself suppresses. Runs the real CLI on a throwaway copy of the config.
import { deepStrictEqual } from "node:assert/strict";
import { spawnSync } from "node:child_process";
import {
  cpSync,
  mkdirSync,
  mkdtempSync,
  rmSync,
  symlinkSync,
  writeFileSync,
} from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { test } from "node:test";

const root = resolve(import.meta.dirname, "..");

/** The codes Oxlint reports for one file, sorted. */
function lint(path: string, code: string): string[] {
  const dir = mkdtempSync(join(tmpdir(), "preposterus-lint-"));
  cpSync(join(root, ".oxlintrc.json"), join(dir, ".oxlintrc.json"));
  cpSync(join(root, "plugins"), join(dir, "plugins"), { recursive: true });
  symlinkSync(join(root, "node_modules"), join(dir, "node_modules"));
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), code);
  const { stdout } = spawnSync(
    join(root, "node_modules/.bin/oxlint"),
    ["--format", "json", path],
    { cwd: dir, encoding: "utf8" },
  );
  rmSync(dir, { recursive: true, force: true });
  const { diagnostics } = JSON.parse(stdout);
  return diagnostics.map((d: { code: string }) => d.code).toSorted();
}

const ABUSIVE = "unicorn(no-abusive-eslint-disable)";
const REASON = "preposterus(disable-needs-reason)";

test("a disable that names its rule and says why passes", () => {
  const result = lint(
    "src/a.ts",
    "// oxlint-disable-next-line no-debugger -- why\ndebugger;\n",
  );

  deepStrictEqual(result, []);
});

test("a disable without a reason fails", () => {
  const result = lint(
    "src/a.ts",
    "// oxlint-disable-next-line no-debugger\ndebugger;\n",
  );

  deepStrictEqual(result, [REASON]);
});

test("a blanket block disable can't silence itself", () => {
  const result = lint("src/a.ts", "/* oxlint-disable */\ndebugger;\n");

  deepStrictEqual(result, [ABUSIVE]);
});

test("a blanket same-line disable can't silence itself", () => {
  const result = lint("src/a.ts", "debugger; // oxlint-disable-line\n");

  deepStrictEqual(result, [ABUSIVE]);
});
