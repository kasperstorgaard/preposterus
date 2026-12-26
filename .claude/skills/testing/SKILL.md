---
name: testing
description: How to write tests - Arrange, Act, Assert for unit, image snapshot and e2e tests
---

# Testing

The tooling and the reasons are in [harness.md](../../../docs/harness.md). Unit
tests and the test style lint exist. Playwright doesn't yet, so review holds the
snapshot and e2e sections until it does.

## What goes where

| Behaviour                                | Test            |
| ---------------------------------------- | --------------- |
| Line breaks, sizes, positions, state     | unit (most)     |
| How a poster looks, PDF matching preview | image snapshot  |
| The main journey, offline                | e2e (keep thin) |

No component tests, Playwright's `experimental-ct` included. No mocks, spies or
fake clocks.

## Unit tests

Run them with `bun run test`.

The lint plugin's tests in `plugins/` are outside the test style lint. They use
helpers and loops on purpose, so this section doesn't hold them.

- `*_test.ts` beside the module.
- A file holds only imports and top-level `test(...)` calls. No `describe`,
  fixtures, `beforeEach` or helpers.
- Imports: `bun:test`, `@std/assert` and the module under test. The module must
  be imported. Type imports are free.
- Name: `"<function>: <behaviour in plain words>"`.
- One behaviour per test.
- Every engine module has a sibling test. Engine code has 100% line and function
  coverage per file.

```ts
import { assertEquals } from "@std/assert";
import { test } from "bun:test";

import { breakLines } from "./break-lines.ts";

test("breakLines: a word that does not fit moves to the next line", () => {
  const words = [
    { text: "LOST", width: 4 },
    { text: "CAT", width: 3 },
  ];

  const result = breakLines({ words, span: 6 });

  assertEquals(result, [["LOST"], ["CAT"]]);
});
```

The example shows the shape. The function is made up.

### Arrange

- Inline literals, only what the behaviour needs.
- Source functions take narrow inputs, so tests don't build whole documents:
  `<T extends Pick<Doc, "title">>`.

### Act

- Exactly one `const result = …`.
- Never inside the assert.
- The body is only `const`s, then the assert. No bare calls, `await`s or
  assignments, and no `let`.

### Assert

- Exactly one assert, the last statement.
- Deep equality on the whole result, with `assertEquals`.
- No partial checks, no negative assertions.
- No type assertions except `as const`.
- No `assertThrows`. Code that checks user files or stored documents returns the
  problem as a value (`{ ok: false, reason: "not-a-poster" }`), and the test
  asserts it like any other result.

### Layout

A blank line between arrange, act and assert when there is arrangement. No
`// Arrange` comments.

## Image snapshot tests

Playwright tests in `snapshots/`, against the built app. The same shape.

- No test-only pages, routes, query flags, hooks or builds.
- Poster tests build an actual poster through the UI, as a person would.
  Between them they use every feature. No hand-written design files.
- Seeded tests (later) are simple: load a design file a seeded generator wrote,
  with "open file", export the PNG and PDF, and snapshot the exports.
- Arrange: one `goto` to the app.
- Act: build the poster through the UI.
- Assert: one `toHaveScreenshot` of the poster, the last statement.
- Elements are found by role and label, as in e2e.
- For parity, the test exports through the app and snapshots the PDF with the
  Playwright PDF snapshot plugin. Its own golden and the match with the preview
  are two tests.
- Goldens are made and checked only in Playwright's pinned Docker image. Update
  them with `--update-snapshots` in that image, locally or in CI, never straight
  on the host. Look at the diff in the report first.

```ts
import { expect, test } from "@playwright/test";

test("poster: a lost cat notice on A4", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("button", { name: "A4" }).click();
  await page.getByLabel("Title").fill("Lost cat");
  await page.getByRole("button", { name: "Add photo" }).click();
  await page.getByLabel("Photo").setInputFiles("snapshots/photos/cat.jpg");

  await expect(page.getByRole("img", { name: "Poster" })).toHaveScreenshot();
});
```

The example shows the shape. The poster and the labels are made up.

## E2E tests

- They live in `e2e/`. Journeys are `*-journey_test.ts`. Other files are page
  tests.
- Arrange: one `goto` per page test, to a realistic start state.
- Act: through `getByRole` and `getByLabel` only.
- Assert: only at the end. A journey spanning several steps may assert along the
  way.
- `setOffline` is fine. No `.route*` or `.clock`.
- Offline tests are tagged `@offline`.
- If something can't be found by role or label, fix the app's accessibility, not
  the test.

```ts
import { expect, test } from "@playwright/test";

test("editor: a typed title is on the poster", async ({ page }) => {
  await page.goto("/");

  await page.getByLabel("Title").fill("Lost cat");

  await expect(
    page.getByRole("list", { name: "Poster" }).getByRole("listitem"),
  ).toHaveText(["Lost cat"]);
});
```
