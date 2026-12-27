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

const ASSERTION = "typescript(consistent-type-assertions)";
const NON_NULL = "typescript(no-non-null-assertion)";

// Just the type assertion rules: the snippets aren't whole tests
for (const path of [
  "src/a_test.ts",
  "scripts/a_test.ts",
  "snapshots/a_test.ts",
]) {
  test(`type assertions fail in ${path}`, () => {
    const code = "const a: unknown = 1;\nconst b = a as number;\nb!;\n";

    const result = lint(path, code).filter(
      (c) => c === ASSERTION || c === NON_NULL,
    );

    deepStrictEqual(result, [ASSERTION, NON_NULL]);
  });
}

test("as const passes in a test", () => {
  const result = lint("src/a_test.ts", "const a = [1] as const;\n").filter(
    (c) => c === ASSERTION,
  );

  deepStrictEqual(result, []);
});

test("an angle-bracket assertion fails in a test", () => {
  const code = "const a: unknown = 1;\nconst b = <number>a;\n";

  const result = lint("src/a_test.ts", code).filter((c) => c === ASSERTION);

  deepStrictEqual(result, [ASSERTION]);
});

test("a type assertion outside tests passes", () => {
  const code = "const a: unknown = 1;\nexport const b = a as number;\n";

  const result = lint("src/a.ts", code);

  deepStrictEqual(result, []);
});

const TRIPLE_SLASH = "typescript(triple-slash-reference)";

// Each would bring globals into the engine typecheck, directly or through an
// `import type` of the file
for (const path of ["src/engine/a.ts", "src/ui/a.ts"]) {
  for (const reference of [
    'lib="dom"',
    'types="bun"',
    'path="../ui/globals.d.ts"',
  ]) {
    test(`a reference ${reference} fails in ${path}`, () => {
      const code = `/// <reference ${reference} />\nexport type A = number;\n`;

      const result = lint(path, code);

      deepStrictEqual(result, [TRIPLE_SLASH]);
    });
  }
}

test("a type import from a package fails in the engine", () => {
  const code = 'import type { VNode } from "preact";\nexport type A = VNode;\n';

  const result = lint("src/engine/a.ts", code);

  deepStrictEqual(result, ["preposterus(engine-imports)"]);
});
