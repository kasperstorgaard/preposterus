// Ported from skub's plugins/skub.ts: the rules docs/harness.md lists.

import { existsSync } from "node:fs";
import { basename, dirname, join, posix } from "node:path";

type Context = {
  filename: string;
  sourceCode: { getAllComments(): { value: string }[] };
  report(d: { node: unknown; message: string }): void;
};

// Loose node shape: the rules only read what they match on
// oxlint-disable-next-line typescript/no-explicit-any -- ESTree is untyped here
type Node = { type: string; parent?: Node; [key: string]: any };

export default {
  meta: { name: "preposterus" },
  rules: {
    /** Test files hold only imports and top-level test(...) calls. */
    "test-top-level": {
      create(context: Context) {
        return {
          Program(node: { body: Node[] }) {
            for (const statement of node.body) {
              if (statement.type === "ImportDeclaration") continue;
              if (isTestCall(statement.expression)) continue;
              context.report({
                node: statement,
                message:
                  "Test files hold only imports and top-level test(...) calls.",
              });
            }
          },
        };
      },
    },

    /**
     * No helpers inside a test body: no function declarations and no consts
     * bound to functions. Inline callbacks passed as arguments are fine.
     */
    "test-no-helpers": {
      create(context: Context) {
        const message =
          "Inline the logic in the test instead of a helper function.";
        return {
          FunctionDeclaration(node: Node) {
            if (node.parent?.type === "Program") return;
            context.report({ node, message });
          },
          VariableDeclarator(node: Node) {
            const type = node.init?.type;
            if (
              type !== "ArrowFunctionExpression" &&
              type !== "FunctionExpression"
            ) {
              return;
            }
            if (node.parent?.parent?.type === "Program") return;
            context.report({ node, message });
          },
        };
      },
    },

    /**
     * Exactly one assert call per test (assert* or expect), as the last
     * statement. Only `const` declarations come before it, and the act goes in
     * one: no call or await inside the assert. In snapshots/ the test drives the
     * page and the assert takes a locator call, so only the count holds.
     */
    "test-single-assert": {
      create(context: Context) {
        const isSnapshot = slashed(context.filename).includes("/snapshots/");
        // One entry per open test(...) call
        const tests: { node: Node; asserts: Node[] }[] = [];
        // The assert chain we're inside of: any other call in it is the act
        let chain: Node | null = null;
        const reportAct = (node: Node) => {
          if (isSnapshot || !chain) return;
          context.report({
            node,
            message:
              "The act goes in a const, not inside the assert: `const result = …`.",
          });
        };
        return {
          CallExpression(node: Node) {
            if (isTestCall(node)) tests.push({ node, asserts: [] });
            else if (isAssertCall(node)) {
              tests.at(-1)?.asserts.push(node);
              chain ??= node;
            } else if (isMatcher(node)) chain ??= node;
            else reportAct(node);
          },
          AwaitExpression(node: Node) {
            // `await assertX(…)` sits outside the chain, so it isn't caught
            reportAct(node);
          },
          TaggedTemplateExpression: reportAct,
          "CallExpression:exit"(node: Node) {
            if (chain === node) chain = null;
            const current = tests.at(-1);
            if (current?.node !== node) return;
            tests.pop();

            const fn = node.arguments.at(-1);
            const last =
              fn?.body?.type === "BlockStatement"
                ? fn.body.body.at(-1)?.expression
                : fn?.body;
            const call =
              last?.type === "AwaitExpression" ? last.argument : last;
            const root = chainRoot(call);
            if (current.asserts.length === 1 && current.asserts[0] === root) {
              if (isSnapshot || fn.body.type !== "BlockStatement") return;
              const before: Node[] = fn.body.body.slice(0, -1);
              for (const statement of before) {
                if (statement.kind === "const") continue;
                context.report({
                  node: statement,
                  message:
                    "Only `const` declarations come before the assert: `const result = …`.",
                });
              }
              return;
            }
            context.report({
              node,
              message:
                "A test has exactly one assert call, as its last statement.",
            });
          },
        };
      },
    },

    /**
     * A unit test imports only bun:test, @std/assert and its own module
     * (foo_test.ts -> ./foo.ts). Type-only imports are free.
     */
    "test-unit-imports": {
      create(context: Context) {
        const own = ownModule(context.filename);
        const message = (source: string) =>
          `A unit test imports only bun:test, @std/assert and ${own}: "${source}"`;
        return {
          ImportDeclaration(node: Node) {
            if (node.importKind === "type") return;
            const source = node.source.value;
            if (source === "bun:test" || source === "@std/assert") return;
            if (source.startsWith("@std/assert/")) return;
            if (source === `./${own}`) return;
            context.report({ node: node.source, message: message(source) });
          },
          ImportExpression(node: Node) {
            const source = String(node.source.value);
            if (source === `./${own}`) return;
            context.report({ node, message: message(source) });
          },
        };
      },
    },

    /**
     * A unit test imports its own module as a value, so the module is loaded
     * (and measured by the coverage gate).
     */
    "test-imports-own-module": {
      create(context: Context) {
        const own = ownModule(context.filename);
        let found = false;
        return {
          ImportDeclaration(node: Node) {
            if (node.importKind === "type") return;
            // `import { type A }` alone loads nothing that is measured
            const specifiers: Node[] = node.specifiers;
            if (specifiers.every((s) => s.importKind === "type")) return;
            if (node.source.value === `./${own}`) found = true;
          },
          "Program:exit"(node: Node) {
            if (found) return;
            context.report({
              node,
              message: `A unit test imports its own module ${own}.`,
            });
          },
        };
      },
    },

    /** Every engine module with runtime exports has a sibling <name>_test.ts. */
    "engine-has-test": {
      create(context: Context) {
        const file = slashed(context.filename);
        if (!file.includes("/src/engine/") || !/(?<!_test)\.ts$/.test(file)) {
          return {};
        }
        return {
          Program(node: { body: Node[] }) {
            if (!hasRuntimeExport(node.body)) return;
            const test = join(
              dirname(file),
              `${basename(file, ".ts")}_test.ts`,
            );
            if (existsSync(test)) return;
            context.report({
              node,
              message: `Engine module has no sibling ${basename(test)}.`,
            });
          },
        };
      },
    },

    /**
     * The engine imports only the engine: no UI, no packages (Preact included),
     * no node: or bun: modules. Type imports too: a type import of a file that
     * references the DOM brings its globals back. Tests are held by
     * test-unit-imports instead.
     */
    "engine-imports": {
      create(context: Context) {
        const file = slashed(context.filename);
        const marker = file.lastIndexOf("/src/engine/");
        if (marker === -1 || /_test\.tsx?$/.test(file)) return {};
        const engine = file.slice(0, marker + "/src/engine/".length);
        const check = (node: Node) => {
          const source = node.source?.value;
          if (
            typeof source === "string" &&
            source.startsWith(".") &&
            posix.join(dirname(file), source).startsWith(engine)
          ) {
            return;
          }
          context.report({
            node,
            message: `The engine imports only the engine, types included: "${source ?? "a computed path"}"`,
          });
        };
        return {
          Program(node: Node) {
            if (!file.endsWith(".tsx")) return;
            context.report({
              node,
              message: "The engine holds no JSX: it would import Preact.",
            });
          },
          ImportDeclaration: check,
          ExportNamedDeclaration(node: Node) {
            if (node.source) check(node);
          },
          ExportAllDeclaration: check,
          // `import("…").A` in a type, and `import a = require("…")`
          TSImportType: check,
          TSExternalModuleReference(node: Node) {
            check({ ...node, source: node.expression });
          },
          ImportExpression: check,
        };
      },
    },

    /**
     * No mocks. Unit tests: no mock/spyOn/jest/setSystemTime from bun:test.
     * Playwright: no .route/.routeFromHAR/.routeWebSocket and nothing on .clock.
     */
    "no-mocks": {
      create(context: Context) {
        const file = slashed(context.filename);
        if (/\/(e2e|snapshots)\//.test(file)) {
          return {
            CallExpression(node: Node) {
              const { callee } = node;
              if (callee.type !== "MemberExpression") return;
              if (!BANNED_ROUTES.has(callee.property.name)) return;
              context.report({
                node: callee.property,
                message: `E2E tests do not use ${callee.property.name}(): hit the real app.`,
              });
            },
            MemberExpression(node: Node) {
              if (node.property.name !== "clock" || node.computed) return;
              context.report({
                node: node.property,
                message: "E2E tests do not control the clock.",
              });
            },
          };
        }
        if (!/_test\.tsx?$/.test(file)) return {};
        return {
          ImportDeclaration(node: Node) {
            if (node.source.value !== "bun:test") return;
            for (const specifier of node.specifiers) {
              // A namespace import would carry every mock in with it
              const name =
                specifier.type === "ImportNamespaceSpecifier"
                  ? "* from bun:test"
                  : specifier.imported?.name;
              if (
                specifier.type !== "ImportNamespaceSpecifier" &&
                !BANNED_BUN_MOCKS.has(name)
              ) {
                continue;
              }
              context.report({
                node: specifier,
                message: `Unit tests do not use ${name}: arrange real inputs.`,
              });
            }
          },
        };
      },
    },

    /**
     * Every oxlint-disable comment carries a reason:
     * `// oxlint-disable-next-line <rule> -- <why>`.
     */
    "disable-needs-reason": {
      create(context: Context) {
        return {
          Program() {
            for (const comment of context.sourceCode.getAllComments()) {
              const match = comment.value.match(
                /^\s*(?:oxlint|eslint)-disable(?:-next-line|-line)?\b([^]*)$/,
              );
              if (!match) continue;
              if (match[1].split("--").slice(1).join("--").trim() !== "") {
                continue;
              }
              context.report({
                node: comment,
                message: "A disable comment needs a reason: add `-- <why>`.",
              });
            }
          },
        };
      },
    },

    /**
     * No component tests: no *_test.tsx files, and no component-testing
     * libraries anywhere.
     */
    "no-component-tests": {
      create(context: Context) {
        return {
          Program(node: Node) {
            if (!context.filename.endsWith("_test.tsx")) return;
            context.report({
              node,
              message: "No component tests: test the page in e2e instead.",
            });
          },
          ImportDeclaration(node: Node) {
            const source = node.source.value;
            if (!COMPONENT_TEST_LIBS.some((lib) => lib.test(source))) return;
            context.report({
              node: node.source,
              message: `No component tests: "${source}" is not allowed.`,
            });
          },
        };
      },
    },

    /**
     * Playwright locators are role or label based, page objects included. Also
     * no selector actions on a page or frame (`page.click(selector)`). Those are
     * told apart from locator actions by the receiver's name, and by the first
     * argument: a page method takes a selector there, a locator action takes
     * nothing or options.
     */
    "e2e-role-locators": {
      create(context: Context) {
        return {
          CallExpression(node: Node) {
            const { callee } = node;
            if (callee.type !== "MemberExpression") return;
            const name = callee.property.name;
            const first: Node | undefined = node.arguments[0];
            const isSelectorAction =
              SELECTOR_METHODS.has(name) &&
              isPageLike(callee.object) &&
              first !== undefined &&
              first.type !== "ObjectExpression";
            if (!BANNED_LOCATORS.has(name) && !isSelectorAction) {
              return;
            }
            context.report({
              node: callee.property,
              message: `Use getByRole or getByLabel, not ${name}().`,
            });
          },
        };
      },
    },

    /**
     * Page tests stay inside one page: at most one goto per test, and once an
     * expect appears only expect statements follow.
     */
    "e2e-page-structure": {
      create(context: Context) {
        let gotos: Node[] | null = null;
        return {
          CallExpression(node: Node) {
            if (isTestCall(node)) gotos = [];
            else if (gotos && node.callee.property?.name === "goto") {
              gotos.push(node);
            }
          },
          "CallExpression:exit"(node: Node) {
            if (!isTestCall(node) || !gotos) return;
            const seen = gotos;
            gotos = null;

            for (const extra of seen.slice(1)) {
              context.report({
                node: extra,
                message: "A page test has at most one goto.",
              });
            }

            const fn = node.arguments.at(-1);
            if (fn?.body?.type !== "BlockStatement") return;
            const statements: Node[] = fn.body.body;
            const first = statements.findIndex(isExpectStatement);
            if (first === -1) return;
            for (const statement of statements.slice(first + 1)) {
              if (isExpectStatement(statement)) continue;
              context.report({
                node: statement,
                message: "Only expect statements may follow the first expect.",
              });
            }
          },
        };
      },
    },
  },
};

const BANNED_BUN_MOCKS = new Set(["mock", "spyOn", "jest", "setSystemTime"]);
const BANNED_ROUTES = new Set(["route", "routeFromHAR", "routeWebSocket"]);
const COMPONENT_TEST_LIBS = [
  /^@testing-library\//,
  /^preact\/test-utils$/,
  /^@playwright\/experimental-ct-/,
];
const BANNED_LOCATORS = new Set([
  "locator",
  "frameLocator",
  "waitForSelector",
  "$",
  "$$",
  "$eval",
  "$$eval",
  "getByTestId",
  "getByText",
  "getByPlaceholder",
  "getByAltText",
  "getByTitle",
]);

// Page and Frame methods that take a selector. Locators have the same names
// without one, so these count only on a page or frame.
const SELECTOR_METHODS = new Set([
  "check",
  "click",
  "dblclick",
  "dispatchEvent",
  "dragAndDrop",
  "fill",
  "focus",
  "getAttribute",
  "hover",
  "innerHTML",
  "innerText",
  "inputValue",
  "isChecked",
  "isDisabled",
  "isEditable",
  "isEnabled",
  "isHidden",
  "isVisible",
  "press",
  "selectOption",
  "setChecked",
  "setInputFiles",
  "tap",
  "textContent",
  "type",
  "uncheck",
]);

// page, this.page, newPage, popup, frame, page.mainFrame()
function isPageLike(node: Node): boolean {
  const target = node.type === "CallExpression" ? node.callee : node;
  const name = target.property?.name ?? target.name;
  return /^(page|frame|popup)$|(Page|Frame|Popup)$/.test(name ?? "");
}

function slashed(filename: string): string {
  return `/${filename.replaceAll("\\", "/")}`.replace(/^\/\//, "/");
}

// The module a unit test covers: its sibling
function ownModule(filename: string): string {
  return basename(slashed(filename)).replace(/_test\.tsx?$/, ".ts");
}

function isTestCall(node: Node | undefined): boolean {
  return (
    node?.type === "CallExpression" &&
    node.callee.type === "Identifier" &&
    node.callee.name === "test"
  );
}

function isAssertCall(node: Node | undefined): boolean {
  if (node?.type !== "CallExpression") return false;
  const { callee } = node;
  return (
    callee.type === "Identifier" &&
    (callee.name === "expect" || callee.name.startsWith("assert"))
  );
}

// The .toBe(y) of expect(x).toBe(y): part of the assert, not an act
function isMatcher(node: Node): boolean {
  return (
    node.callee.type === "MemberExpression" &&
    isAssertCall(chainRoot(node.callee))
  );
}

// expect(x).toBe(y) -> expect(x)
function chainRoot(node: Node | undefined): Node | undefined {
  let current = node;
  while (true) {
    if (
      current?.type === "CallExpression" &&
      current.callee.type === "MemberExpression"
    ) {
      current = current.callee.object;
    } else if (current?.type === "MemberExpression") {
      current = current.object;
    } else break;
  }
  return current;
}

function isExpectStatement(statement: Node): boolean {
  const expression = statement.expression;
  const call =
    expression?.type === "AwaitExpression" ? expression.argument : expression;
  const root = chainRoot(call);
  return root?.type === "CallExpression" && root.callee.name === "expect";
}

// Whether anything but types leaves the module
function hasRuntimeExport(body: Node[]): boolean {
  return body.some((node) => {
    if (node.type === "ExportAllDeclaration") return node.exportKind !== "type";
    if (node.type === "ExportDefaultDeclaration") return true;
    if (node.type !== "ExportNamedDeclaration") return false;
    if (node.exportKind === "type") return false;
    if (node.declaration) {
      return !/^TS(Interface|TypeAlias)Declaration$/.test(
        node.declaration.type,
      );
    }
    return node.specifiers.some((s: Node) => s.exportKind !== "type");
  });
}
