# Harness

The tooling that keeps Preposterus held to the [rules](rules.md). Each entry
says what it is, why we need it, when it lands, and when it's done. The first
code PR's enforcers exist: unit tests, the test style and import boundary lint,
the size report and CI. The rest don't yet. How to write tests is in the
[testing skill](../.claude/skills/testing/SKILL.md).

Prefer dogfooding over dev-only tools. Tests and reviews go through the app's
real paths.
Spikes are throwaway branches and may use whatever they need. Image
snapshots start once the app can save and open a design; the renderer goes
without them until then.

| Harness                                                   | When                  |
| --------------------------------------------------------- | --------------------- |
| [Unit tests under `bun test`](#unit-tests-under-bun-test) | first code PR         |
| [Test style lint](#test-style-lint)                       | first code PR         |
| [Import boundary lint](#import-boundary-lint)             | first code PR         |
| [Image snapshots](#image-snapshots)                       | with save and open    |
| [Snapshot review page](#snapshot-review-page)             | with image snapshots  |
| [PDF and preview parity](#pdf-and-preview-parity)         | with PDF export       |
| [Playwright e2e](#playwright-e2e)                         | first code PR with UI |
| [Server](#server)                                         | later, with accounts  |
| [Control limits](#control-limits)                         | first code PR with UI |
| [Old design files](#old-design-files)                     | first public export   |
| [Size budget check](#size-budget-check)                   | first code PR         |
| [CI pipeline](#ci-pipeline)                               | first code PR         |
| [Per-branch previews](#per-branch-previews)               | first code PR with UI |

## Unit tests under `bun test`

- **What:** `*_test.ts` beside each module. Most tests live here: the layout
  engine is pure, so line breaks, sizes and positions are asserted as data.
  Engine code needs 100% line and function coverage per file
  (`bunfig.toml`). The lint plugin's own tests run under `node --test`, since
  Oxlint's `RuleTester` refuses Bun.
- **Why:** rules 5, 6 and 8.
- **When:** first code PR.
- **Done when:** `bun test src` runs in CI, and an engine file below 100% fails
  it.

## Test style lint

- **What:** an Oxlint JS plugin, `plugins/preposterus.ts`, ported from skub's
  `plugins/skub.ts`.

  | Rule                      | Holds                                               |
  | ------------------------- | --------------------------------------------------- |
  | `test-top-level`          | only imports and top-level `test(...)` calls        |
  | `test-no-helpers`         | no functions declared inside a test                 |
  | `test-single-assert`      | only `const`s, then one assert; no calls inside it  |
  | `test-unit-imports`       | `bun:test`, `@std/assert` and the module under test |
  | `test-imports-own-module` | the module is loaded, so coverage measures it       |
  | `engine-has-test`         | every engine module has a sibling test              |
  | `no-type-assertions`      | in tests, no `as` (but `as const`), `<T>x` or `x!`  |
  | `no-mocks`                | no mocks, spies or fake clocks; no e2e route stubs  |
  | `no-component-tests`      | no `*_test.tsx` and no component test libraries     |
  | `disable-needs-reason`    | every `oxlint-disable` names its rules and says why |
  | `e2e-role-locators`       | role and label locators only; no selectors on pages |
  | `e2e-page-structure`      | page tests: one `goto`, asserts at the end          |

  The unit rules (`test-unit-imports`, `test-imports-own-module`,
  `engine-has-test`) skip `e2e/` and `snapshots/`. `no-type-assertions` is two
  built-in rules, `consistent-type-assertions` and `no-non-null-assertion`. In
  `e2e/`, the shape rules (`test-top-level`, `test-no-helpers`,
  `test-single-assert`) and `no-type-assertions` are off too. In `snapshots/`,
  `test-single-assert` only counts: one assert, last. Actions may come before
  it, and it may hold a locator call.

  `e2e-role-locators` knows `page.click(selector)` from `locator.click()` by
  the receiver's name: `page`, `frame`, `popup` or a name ending in `Page`,
  `Frame` or `Popup`. A page under another name gets through. A call with no
  argument, or only options, is a locator action.

  The plugin's own tests in `plugins/` are outside the test style lint. They use
  helpers and loops on purpose.
- **Limits:** `page.evaluate` with DOM queries, `.filter({ hasText })` and a
  side effect inside a `const` (`const _ = input.push(x)`) are held by review.
- **Why:** rules 7 and 8.
- **When:** first code PR.
- **Done when:** each rule fails the lint on a violation, and has its own test.
- **Note:** skub's `test-single-assert` lets the act sit inside the assert. The
  port does not.
- **Thrown errors:** no `assertThrows`. Bad input the app never produces just
  throws and isn't tested (rule 10). User files and stored documents are checked
  by functions that return the problem as a value, so `assertEquals` covers them.

## Import boundary lint

- **What:** the engine imports nothing from the UI, the DOM or I/O. Imports
  point inward. The `engine-imports` rule lets an engine file import only engine
  files, types included, so packages are out too.
- **Why:** rule 6. A pure core runs on any thread and under `bun test`, and
  gives preview and export one layout.
- **When:** first code PR.
- **Done when:** an engine file that imports UI or I/O code fails the lint.
- **Globals:** `src/engine/tsconfig.json` has no DOM lib and no Bun or Node
  types, so `document`, `window`, `fetch` and the like don't typecheck there.
  A `/// <reference>` directive anywhere in `src/` fails the lint.
- **Limits:** the lint reads one file at a time. It holds because every engine
  file is held, so imports can't leave the engine. Engine tests are typechecked
  with every global.

## Image snapshots

- **What:** Playwright tests in CI, against the built app.
  - **Posters, built for real:** a handful of tests each build an actual poster
    through the app's UI, as a person would: pick a format, type, break lines,
    add a photo, pick a palette. Between them they use every feature.
    Each ends with `toHaveScreenshot` of the poster.
  - **Seeded, later:** simple tests for depth and complex rendering. A seeded
    generator writes a design file. The test loads it with "open file", exports
    the PNG and PDF, and snapshots the exports. The PNG is compared as it is;
    the PDF is rendered first. The app doesn't know about the generator.
  - No test-only pages, routes, query flags, hooks or builds. No Playwright
    component testing. Fonts are bundled. Goldens are made and checked only in
    Playwright's official pinned Docker image, in Chromium. They change only
    through `--update-snapshots`, run in that image, locally or in CI, never
    straight on the host.
- **Why:** positions can be right as data and wrong on the page.
- **When:** the poster tests when the app can build a poster; seeded ones once
  it can open a design file and export.
- **Done when:** a visual change fails CI with a diff to look at.
- **Limits:** Linux Chromium draws differently from iOS Safari, and nothing
  checks how iOS Safari draws
  ([decision 24](decisions.md#24-measured-on-desktop-proxies-and-an-android-phone)).
  The hand check is on an Android phone.

## Snapshot review page

- **What:** Playwright's HTML report: expected, actual and diff, with a slider.
  It's CI output, not app code. CI deploys it with the branch preview, never with
  production, together with the exported PDF and PNG, so all of it opens on a
  phone. The report is where the diffs are. The posters themselves are reviewed
  in the app on the preview, on a phone. That's the dogfooding review.
- **Why:** a diff is only reviewed if it's easy to look at. Looking is a
  decision; updating goldens stays a command.
- **When:** with image snapshots.
- **Done when:** a PR with a visual change links to a page that shows the
  change, and approving it is one update command.
- **Failing snapshots:** the preview deploys once the build succeeds, whatever
  the checks say, so a failing snapshot still has a report to look at.

## PDF and preview parity

- **What:** a poster test builds its poster, then drives the app's real export,
  through the krilla WASM worker. It catches the PDF and PNG with the download
  event and keeps them as CI artifacts. A Playwright PDF snapshot plugin renders
  each page to an image on the test side. Spike 4 picks the plugin. Two checks:
  - its own golden, through the plugin;
  - a tolerant comparison with the preview screenshot of the same document.
    Both screenshots are taken live in the same test and diffed in memory
    (pixelmatch, as Playwright uses), never stored as a golden, so
    `--update-snapshots` can't overwrite one with the other.
- **Why:** rule 6, one layout for preview and export.
- **When:** with PDF export, after
  [spike 4](decisions.md#16-preliminary-tech-directions).
- **Done when:** a PDF that differs from the preview fails CI.

## Playwright e2e

- **What:** a thin layer, run against the built app via `vite preview`, with
  the [server](#server), later, with accounts. Two projects:
  - `mobile`: WebKit with an iPhone profile. The main journey.
  - `mobile-offline`: Chromium with a phone profile. `@offline` tests only,
    since Playwright's WebKit can't load pages under `setOffline`.

  Elements are found by role and label, through the DOM element list beside the
  canvas.
- **Why:** rules 2 and 3, and the parts no other layer sees: the worker, the
  service worker and the UI together.
- **When:** first code PR with UI. Offline with the service worker.
- **Done when:** the main journey passes on both a phone profile and offline,
  export included.
- **By hand:** Chrome on an Android phone, offline too, on the preview URL
  ([decision 24](decisions.md#24-measured-on-desktop-proxies-and-an-android-phone)).

## Server

- **What:** v0.5 has no server
  ([decision 20](decisions.md#20-local-only-for-v05-every-export-carries-the-design)).
  With accounts, e2e runs against the real Worker and its storage (design files
  in R2, behind a login), running locally. No mocks, as in skub.
- **Why:** rules 4, 8 and 11.
- **When:** later, with accounts.
- **Done when:** e2e shows a design restored from its backup after signing in.

## Control limits

- **What:** the limits in
  [decision 12](decisions.md#12-contextual-menus-in-four-levels-of-control).
  Menu definitions are data, typed to at most 5 entries per slide, so a sixth
  control doesn't compile. A Playwright test counts controls by role in each
  slide of every phase, and on the poster.
- **Why:** rules 7 and 13. Kill your darlings by construction.
- **When:** first code PR with UI.
- **Done when:** a sixth control in a slide fails the typecheck, and an extra
  on-poster control fails the test.

## Old design files

- **What:** when the format version goes up, the snapshot tests' exported PDFs
  from the old version are committed under `snapshots/formats/vN/`. A Playwright
  test opens each with the app's "open file" and snapshots the poster. A newer
  file than the app is checked too: it opens without being overwritten.
- **Why:** rule 11. Exports carry the design, so every shipped version must
  open forever ([decision 21](decisions.md#21-design-files-open-forever)).
- **When:** from the first public export.
- **Done when:** removing a migration step fails CI.

## Size budget check

- **What:** a build check of gzipped sizes against the
  [budgets](mission.md#performance-budgets): app JS on first load and each
  WASM file.
- **Why:** rule 1.
- **When:** first code PR reports sizes. It fails the build once the budgets are
  numbers.
- **Done when:** a build over budget fails CI.

## CI pipeline

- **What:** GitHub Actions, the one pipeline. It builds once, then runs format,
  lint, typecheck, unit tests, the size check and the Playwright stage: image
  snapshots and e2e, both against `vite preview` of that build, and later, with
  accounts, the Worker. Snapshots run in the
  [pinned Docker image](#image-snapshots). The same build is then deployed. A
  branch goes to a Cloudflare preview as soon as the build succeeds, failing
  checks or not. When the snapshots have run, CI deploys the preview a second
  time with the report and the exported files.
  `main` goes to production only when every check passes. One required gate job
  depends on the rest. Draft PRs get the build, snapshots and preview, and skip
  the other checks. A step joins when its tool lands.
- **Why:** the rules hold without anyone remembering them, and what's tested is
  what's deployed.
- **When:** first code PR.
- **Done when:** a PR can't merge unless the gate job passes.

## Per-branch previews

- **What:** CI deploys the build to Cloudflare (Workers static assets),
  with a preview URL per branch, for opening a branch on a real phone. The
  snapshot review page is included. CI does not test against it. PRs from forks
  get no preview. Needs a Cloudflare API token as a GitHub secret.
- **No data:** previews hold none, so there's nothing to clean up.
- **Later, with accounts:** previews hold data. Each needs its own storage and
  a cleanup when the PR closes.
- **Why:** rule 3. A phone in the hand beats an emulated one.
- **When:** first code PR with UI.
- **Done when:** a pushed branch opens on a phone at its own URL.
- **Open:** confirm how Cloudflare's preview URLs behave when deploying from
  CI, such as a stable preview alias per branch.
