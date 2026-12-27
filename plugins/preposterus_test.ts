// RuleTester refuses to run on Bun: this file runs under node (see the test script)
import { mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { describe, it } from "node:test";
import { RuleTester } from "oxlint/plugins-dev";

import plugin from "./preposterus.ts";

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: { parserOptions: { lang: "ts" } },
});
type Rule = Parameters<RuleTester["run"]>[1];
// The plugin types its context narrowly; Oxlint's Rule type is wider
const rules = plugin.rules as unknown as Record<
  keyof typeof plugin.rules,
  Rule
>;

const lines = (...l: string[]) => l.join("\n");

const TOP_LEVEL = /only imports and top-level test/;
const HELPER = /helper function/;
const ONE_ASSERT = /exactly one assert/;
const ACT = /act goes in a const/;
const CONST_ONLY = /Only `const` declarations/;
const UNIT_IMPORTS = /imports only bun:test/;
const OWN_MODULE = /imports its own module board\.ts/;
const ENGINE = /engine imports only the engine/;
const COMPONENT = /No component tests/;

tester.run("test-top-level", rules["test-top-level"], {
  valid: [
    {
      name: "allows imports and test calls",
      code: lines(
        `import { test } from "bun:test";`,
        `test("a", () => {});`,
        `test("b", () => {});`,
      ),
    },
  ],
  invalid: [
    {
      name: "reports describe",
      code: `describe("a", () => {});`,
      errors: [{ message: TOP_LEVEL }],
    },
    {
      name: "reports a top-level const",
      code: `const words = [];`,
      errors: [{ message: TOP_LEVEL }],
    },
    {
      name: "reports a top-level function",
      code: `function arrange() {}`,
      errors: [{ message: TOP_LEVEL }],
    },
  ],
});

tester.run("test-no-helpers", rules["test-no-helpers"], {
  valid: [
    {
      name: "allows an inline callback argument",
      code: `test("a", () => { const n = [1].map((x) => x + 1); });`,
    },
    {
      name: "allows a const bound to a plain value",
      code: `test("a", () => { const n = 1; });`,
    },
  ],
  invalid: [
    {
      name: "reports a function declaration in a test",
      code: `test("a", () => { function arrange() {} });`,
      errors: [{ message: HELPER }],
    },
    {
      name: "reports a const arrow function in a test",
      code: `test("a", () => { const arrange = () => 1; });`,
      errors: [{ message: HELPER }],
    },
    {
      name: "reports a const function expression in a test",
      code: `test("a", () => { const arrange = function () {}; });`,
      errors: [{ message: HELPER }],
    },
  ],
});

tester.run("test-single-assert", rules["test-single-assert"], {
  valid: [
    {
      name: "allows the act in a const and one assert last",
      code: `test("a", () => { const result = move(); assertEquals(result, [1]); });`,
    },
    {
      name: "allows a constructed expected value",
      code: `test("a", () => { const result = move(); assertEquals(result, new Set([1])); });`,
    },
    {
      name: "allows expect with a matcher",
      code: `test("a", () => { const result = move(); expect(result).not.toBe(2); });`,
    },
    {
      name: "allows an awaited act in a const",
      code: `test("a", async () => { const result = await load(); assertEquals(result, 1); });`,
    },
    {
      name: "allows arrangement and the act, each in a const",
      code: `test("a", () => { const input = [1]; const result = input.concat(2); assertEquals(result, [1, 2]); });`,
    },
    {
      name: "allows an expression-bodied test that only asserts",
      code: `test("a", () => assertEquals(1, 1));`,
    },
    {
      name: "allows actions before the assert in snapshots/",
      code: `test("a", async ({ page }) => { await page.goto("/"); await page.getByLabel("Title").fill("a"); await expect(page).toHaveScreenshot(); });`,
      filename: "/x/snapshots/poster_test.ts",
    },
    {
      name: "allows a locator inside the assert in snapshots/",
      code: `test("a", async ({ page }) => { await expect(page.getByRole("img")).toHaveScreenshot(); });`,
      filename: "/x/snapshots/poster_test.ts",
    },
  ],
  invalid: [
    {
      name: "reports the act inside the assert",
      code: `test("a", () => { assertEquals(move(), 1); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports the act as the expected value",
      code: `test("a", () => { const result = 1; assertEquals(result, move()); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports the act nested in an array",
      code: `test("a", () => { assertEquals([move()], [1]); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports an awaited act inside the assert",
      code: `test("a", async () => { assertEquals(await promise, 1); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports the act inside expect",
      code: `test("a", () => { expect(move()).toBe(1); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports the act inside a matcher",
      code: `test("a", () => { const result = 1; expect(result).toBe(move()); });`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports an expression-bodied test with the act in the assert",
      code: `test("a", () => assertEquals(move(), 1));`,
      errors: [{ message: ACT }],
    },
    {
      name: "reports a bare act",
      code: `test("a", () => { const input = []; input.push(1); assertEquals(input, [1]); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports a bare awaited act",
      code: `test("a", async () => { await save(); assertEquals(1, 1); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports an assignment",
      code: `test("a", () => { const board = {}; board.size = 1; assertEquals(board, { size: 1 }); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports let",
      code: `test("a", () => { let result = move(); assertEquals(result, 1); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports var",
      code: `test("a", () => { var result = move(); assertEquals(result, 1); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports a loop before the assert",
      code: `test("a", () => { const out = []; for (const n of [1]) out.push(n); assertEquals(out, [1]); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports a branch before the assert",
      code: `test("a", () => { const out = []; if (out) out.push(1); assertEquals(out, [1]); });`,
      errors: [{ message: CONST_ONLY }],
    },
    {
      name: "reports two asserts",
      code: `test("a", () => { assertEquals(1, 1); assertEquals(2, 2); });`,
      errors: [{ message: ONE_ASSERT }],
    },
    {
      name: "reports no assert",
      code: `test("a", () => { const result = move(); });`,
      errors: [{ message: ONE_ASSERT }],
    },
    {
      name: "reports an assert that is not last",
      code: `test("a", () => { assertEquals(1, 1); const n = 1; });`,
      errors: [{ message: ONE_ASSERT }],
    },
    {
      name: "reports an assert hidden in a loop",
      code: `test("a", () => { for (const n of [1]) assertEquals(n, 1); });`,
      errors: [{ message: ONE_ASSERT }],
    },
    {
      name: "reports a second assert hidden in a callback",
      code: `test("a", () => { [1].forEach((n) => assertEquals(n, 1)); assertEquals(1, 1); });`,
      errors: [{ message: ONE_ASSERT }],
    },
  ],
});

tester.run("test-unit-imports", rules["test-unit-imports"], {
  valid: [
    {
      name: "allows bun:test, @std/assert and the module under test",
      code: lines(
        `import { assertEquals } from "@std/assert";`,
        `import { equal } from "@std/assert/equals";`,
        `import { test } from "bun:test";`,
        `import { board } from "./board.ts";`,
      ),
      filename: "/x/src/engine/board_test.ts",
    },
    {
      name: "allows a type-only import from anything",
      code: `import type { Puzzle } from "../ui/types.ts";`,
      filename: "/x/src/engine/board_test.ts",
    },
  ],
  invalid: [
    {
      name: "reports another project module",
      code: `import { solve } from "./solver.ts";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: UNIT_IMPORTS }],
    },
    {
      name: "reports a same-named module in another folder",
      code: `import { board } from "../ui/board.ts";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: UNIT_IMPORTS }],
    },
    {
      name: "reports a package",
      code: `import { z } from "zod";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: UNIT_IMPORTS }],
    },
    {
      name: "reports a dynamic import",
      code: `const solver = await import("./solver.ts");`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: UNIT_IMPORTS }],
    },
  ],
});

tester.run("test-imports-own-module", rules["test-imports-own-module"], {
  valid: [
    {
      name: "allows a test importing its module",
      code: `import { board } from "./board.ts";`,
      filename: "/x/src/engine/board_test.ts",
    },
  ],
  invalid: [
    {
      name: "reports a test that never imports its module",
      code: `import { test } from "bun:test";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: OWN_MODULE }],
    },
    {
      name: "reports a type-only import of its module",
      code: `import type { Board } from "./board.ts";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: OWN_MODULE }],
    },
    {
      name: "reports inline type specifiers only",
      code: `import { type Board } from "./board.ts";`,
      filename: "/x/src/engine/board_test.ts",
      errors: [{ message: OWN_MODULE }],
    },
  ],
});

const PLUGIN_TMP = `${tmpdir()}/preposterus-plugin`;

tester.run("engine-has-test", rules["engine-has-test"], {
  valid: [
    {
      name: "allows a module with a sibling test",
      code: `export const move = 1;`,
      filename: `${PLUGIN_TMP}/src/engine/board.ts`,
      before() {
        mkdirSync(`${PLUGIN_TMP}/src/engine`, { recursive: true });
        writeFileSync(`${PLUGIN_TMP}/src/engine/board_test.ts`, "");
      },
      after() {
        rmSync(PLUGIN_TMP, { recursive: true, force: true });
      },
    },
    {
      name: "allows a types-only module without a test",
      code: `export type Board = number;\nexport interface Move {}`,
      filename: "/x/src/engine/types.ts",
    },
    {
      name: "allows a module outside the engine",
      code: `export const move = 1;`,
      filename: "/x/src/ui/board.ts",
    },
  ],
  invalid: [
    {
      name: "reports a module with runtime exports and no sibling test",
      code: `export const move = 1;`,
      filename: "/x/src/engine/board.ts",
      errors: [{ message: "Engine module has no sibling board_test.ts." }],
    },
  ],
});

tester.run("engine-imports", rules["engine-imports"], {
  valid: [
    {
      name: "allows an engine import",
      code: `import { wrap } from "./wrap.ts";`,
      filename: "/x/src/engine/layout.ts",
    },
    {
      name: "allows a parent import that stays in the engine",
      code: `import { wrap } from "../wrap.ts";`,
      filename: "/x/src/engine/text/lines.ts",
    },
    {
      name: "allows type imports that stay in the engine",
      code: lines(
        `import type { A } from "./a.ts";`,
        `export type { B } from "./b.ts";`,
        `type C = import("./c.ts").C;`,
      ),
      filename: "/x/src/engine/layout.ts",
    },
    {
      name: "leaves the UI alone",
      code: `import { render } from "preact";`,
      filename: "/x/src/ui/main.ts",
    },
    {
      name: "leaves engine tests to test-unit-imports",
      code: `import { test } from "bun:test";`,
      filename: "/x/src/engine/layout_test.ts",
    },
  ],
  invalid: [
    {
      name: "reports import type from the UI",
      code: `import type { Theme } from "../ui/theme.ts";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports import type from a package",
      code: `import type { VNode } from "preact";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports export type from the UI",
      code: `export type { Theme } from "../ui/theme.ts";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a star type re-export",
      code: `export type * from "../ui/theme.ts";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports an import() type",
      code: `type Node = import("preact").VNode;`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports typeof import()",
      code: `type App = typeof import("../ui/app.tsx");`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports import = require()",
      code: `import preact = require("preact");`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a UI import",
      code: `import { App } from "../ui/app.tsx";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports Preact",
      code: `import { signal } from "preact";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports an I/O module",
      code: `import { readFileSync } from "node:fs";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a side-effect import",
      code: `import "../ui/styles.css";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports inline type specifiers, which still load the module",
      code: `import { type Theme } from "../ui/theme.ts";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a re-export",
      code: `export { App } from "../ui/app.tsx";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a star re-export",
      code: `export * from "../ui/app.tsx";`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a dynamic import",
      code: `const app = await import("../ui/app.tsx");`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports a computed dynamic import",
      code: `const app = await import(path);`,
      filename: "/x/src/engine/layout.ts",
      errors: [{ message: ENGINE }],
    },
    {
      name: "reports JSX in the engine",
      code: `export {};`,
      filename: "/x/src/engine/layout.tsx",
      errors: [{ message: /holds no JSX/ }],
    },
  ],
});

tester.run("no-mocks", rules["no-mocks"], {
  valid: [
    {
      name: "allows test from bun:test",
      code: `import { test } from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
    },
    {
      name: "allows setOffline",
      code: `await context.setOffline(true);`,
      filename: "/x/e2e/a_test.ts",
    },
  ],
  invalid: [
    {
      name: "reports mock",
      code: `import { mock } from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
      errors: [{ message: /do not use mock/ }],
    },
    {
      name: "reports spyOn",
      code: `import { spyOn } from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
      errors: [{ message: /do not use spyOn/ }],
    },
    {
      name: "reports jest",
      code: `import { jest } from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
      errors: [{ message: /do not use jest/ }],
    },
    {
      name: "reports a fake clock",
      code: `import { setSystemTime } from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
      errors: [{ message: /do not use setSystemTime/ }],
    },
    {
      name: "reports a namespace import",
      code: `import * as bun from "bun:test";`,
      filename: "/x/src/engine/a_test.ts",
      errors: [{ message: /do not use \* from bun:test/ }],
    },
    {
      name: "reports a route stub",
      code: `await page.route("**/*", handler);`,
      filename: "/x/e2e/a_test.ts",
      errors: [{ message: /do not use route\(\)/ }],
    },
    {
      name: "reports a HAR stub in snapshots/",
      code: `await page.routeFromHAR("a.har");`,
      filename: "/x/snapshots/a_test.ts",
      errors: [{ message: /do not use routeFromHAR\(\)/ }],
    },
    {
      name: "reports a socket stub",
      code: `await page.routeWebSocket("**/ws", handler);`,
      filename: "/x/e2e/a_test.ts",
      errors: [{ message: /do not use routeWebSocket\(\)/ }],
    },
    {
      name: "reports the clock",
      code: `await page.clock.install();`,
      filename: "/x/e2e/a_test.ts",
      errors: [{ message: /control the clock/ }],
    },
  ],
});

tester.run("no-component-tests", rules["no-component-tests"], {
  valid: [
    {
      name: "allows a .ts test file",
      code: `export {};`,
      filename: "/x/src/engine/board_test.ts",
    },
    {
      name: "allows Playwright",
      code: `import { test } from "@playwright/test";`,
    },
  ],
  invalid: [
    {
      name: "reports a _test.tsx file",
      code: `export {};`,
      filename: "/x/src/ui/card_test.tsx",
      errors: [{ message: COMPONENT }],
    },
    {
      name: "reports @testing-library",
      code: `import { render } from "@testing-library/preact";`,
      errors: [{ message: COMPONENT }],
    },
    {
      name: "reports preact/test-utils",
      code: `import { act } from "preact/test-utils";`,
      errors: [{ message: COMPONENT }],
    },
    {
      name: "reports Playwright component testing",
      code: `import { test } from "@playwright/experimental-ct-react";`,
      errors: [{ message: COMPONENT }],
    },
  ],
});

tester.run("e2e-role-locators", rules["e2e-role-locators"], {
  valid: [
    {
      name: "allows role and label locators",
      code: `page.getByRole("button"); page.getByLabel("Title");`,
    },
    {
      name: "allows actions on a role or label locator",
      code: lines(
        `await page.getByRole("button").click();`,
        `await page.getByLabel("Title").fill("Lost cat");`,
        `await title.type("Lost cat");`,
      ),
    },
    {
      name: "allows locator actions on a name that reads like a page",
      code: lines(
        `const homePage = page.getByRole("main");`,
        `await homePage.click();`,
        `await homePage.click({ timeout: 1000 });`,
      ),
    },
    {
      name: "allows the keyboard, mouse and navigation",
      code: lines(
        `await page.goto("/");`,
        `await page.keyboard.press("Enter");`,
        `await page.keyboard.type("Lost cat");`,
        `await page.mouse.click(1, 2);`,
      ),
    },
  ],
  invalid: [
    {
      name: "reports a CSS locator",
      code: `page.locator(".title");`,
      errors: [{ message: /not locator\(\)/ }],
    },
    {
      name: "reports a text locator",
      code: `page.getByText("Title");`,
      errors: [{ message: /not getByText\(\)/ }],
    },
    ...[
      "click",
      "dblclick",
      "fill",
      "type",
      "press",
      "hover",
      "check",
      "uncheck",
      "setChecked",
      "tap",
      "focus",
      "selectOption",
      "setInputFiles",
      "dispatchEvent",
      "dragAndDrop",
      "textContent",
      "innerText",
      "innerHTML",
      "inputValue",
      "getAttribute",
      "isVisible",
      "isHidden",
      "isChecked",
      "isEnabled",
      "isDisabled",
      "isEditable",
    ].map((method) => ({
      name: `reports page.${method} with a selector`,
      code: `await page.${method}(".title");`,
      errors: [{ message: `Use getByRole or getByLabel, not ${method}().` }],
    })),
    {
      name: "reports a selector held in a variable, with options",
      code: `await homePage.click(selector, { timeout: 1000 });`,
      errors: [{ message: /not click\(\)/ }],
    },
    ...["$", "$$", "$eval", "$$eval", "waitForSelector", "frameLocator"].map(
      (method) => ({
        name: `reports ${method} on anything`,
        code: `await handle.${method}(".title");`,
        errors: [{ message: /Use getByRole/ }],
      }),
    ),
    ...["this.page", "newPage", "popup", "frame", "page.mainFrame()"].map(
      (receiver) => ({
        name: `reports a selector click on ${receiver}`,
        code: `await ${receiver}.click(".title");`,
        errors: [{ message: /not click\(\)/ }],
      }),
    ),
  ],
});

tester.run("e2e-page-structure", rules["e2e-page-structure"], {
  valid: [
    {
      name: "allows one goto and asserts at the end",
      code: `test("a", async ({ page }) => { await page.goto("/"); await page.click(); await expect(page).toHaveURL("/"); });`,
    },
  ],
  invalid: [
    {
      name: "reports a second goto",
      code: `test("a", async ({ page }) => { await page.goto("/"); await page.goto("/b"); });`,
      errors: [{ message: /at most one goto/ }],
    },
    {
      name: "reports an action after an assert",
      code: `test("a", async ({ page }) => { await expect(page).toHaveURL("/"); await page.click(); });`,
      errors: [{ message: /Only expect statements/ }],
    },
  ],
});

tester.run("disable-needs-reason", rules["disable-needs-reason"], {
  valid: [
    {
      name: "allows a disable with a reason",
      code: `// oxlint-disable-next-line preposterus/no-mocks -- why\nexport {};`,
    },
    {
      name: "allows a block disable with a reason",
      code: `/* oxlint-disable complexity -- generated table */\nexport {};`,
    },
    {
      name: "allows ordinary comments",
      code: `// disable the thing later\nexport {};`,
    },
  ],
  invalid: [
    {
      name: "reports a rule disable without a reason",
      code: `// oxlint-disable-next-line preposterus/no-mocks\nexport {};`,
      errors: [{ message: /needs a reason/ }],
    },
    {
      name: "reports an empty reason",
      code: `// oxlint-disable-next-line no-console --\nexport {};`,
      errors: [{ message: /needs a reason/ }],
    },
    {
      name: "reports a blanket disable",
      code: `// oxlint-disable-next-line\nexport {};`,
      errors: [{ message: /needs a reason/ }],
    },
    {
      name: "reports a block disable",
      code: `/* oxlint-disable no-console */\nexport {};`,
      errors: [{ message: /needs a reason/ }],
    },
    {
      name: "reports an eslint-style disable",
      code: `// eslint-disable-next-line complexity\nexport {};`,
      errors: [{ message: /needs a reason/ }],
    },
  ],
});
