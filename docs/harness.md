# Harness

The tooling that keeps Preposterus held to the [rules](rules.md). Each entry
says what it is, why we need it, when it lands, and when it's done. None of it
exists yet. How to write tests is in the
[testing skill](../.claude/skills/testing/SKILL.md).

| Harness                                                   | When                  |
| --------------------------------------------------------- | --------------------- |
| [Unit tests under `bun test`](#unit-tests-under-bun-test) | first code PR         |
| [Test style lint](#test-style-lint)                       | first code PR         |
| [Import boundary lint](#import-boundary-lint)             | first code PR         |
| [Image snapshots](#image-snapshots)                       | after a spike         |
| [Snapshot review page](#snapshot-review-page)             | with image snapshots  |
| [PDF and preview parity](#pdf-and-preview-parity)         | with PDF export       |
| [Playwright e2e](#playwright-e2e)                         | first code PR with UI |
| [Server](#server)                                         | first server PR       |
| [Size budget check](#size-budget-check)                   | first code PR         |
| [CI pipeline](#ci-pipeline)                               | first code PR         |
| [Per-branch previews](#per-branch-previews)               | first code PR with UI |

## Unit tests under `bun test`

- **What:** `*_test.ts` beside each module. Most tests live here: the layout
  engine is pure, so line breaks, sizes and positions are asserted as data.
  Engine code needs 100% line and function coverage per file
  (`bunfig.toml`).
- **Why:** rules 5, 6 and 8.
- **When:** first code PR.
- **Done when:** `bun test src` runs in CI, and an engine file below 100% fails
  it.

## Test style lint

- **What:** an Oxlint JS plugin, ported from skub's `plugins/skub.ts`.

  | Rule                      | Holds                                               |
  | ------------------------- | --------------------------------------------------- |
  | `test-top-level`          | only imports and top-level `test(...)` calls        |
  | `test-no-helpers`         | no functions declared inside a test                 |
  | `test-single-assert`      | one assert, last; the act in a `const`, not in it   |
  | `test-unit-imports`       | `bun:test`, `@std/assert` and the module under test |
  | `test-imports-own-module` | the module is loaded, so coverage measures it       |
  | `engine-has-test`         | every engine module has a sibling test              |
  | `no-mocks`                | no mocks, spies or fake clocks; no e2e route stubs  |
  | `no-component-tests`      | no `*_test.tsx` and no component test libraries     |
  | `e2e-role-locators`       | `getByRole` and `getByLabel` only                   |
  | `e2e-page-structure`      | page tests: one `goto`, asserts at the end          |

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
  point inward. `import type` passes.
- **Why:** rule 6. A pure core runs on any thread and under `bun test`, and
  gives preview and export one layout.
- **When:** first code PR.
- **Done when:** an engine file that imports UI or I/O code fails the lint.
- **Limits:** a per-file lint does not see transitive imports or globals.

## Image snapshots

- **What:** the engine's output is rendered to PNG without a browser (likely
  @napi-rs/canvas, confirmed by the spike) and compared with a golden. Goldens
  change only through an explicit update command. A failure uploads the diff
  image as a CI artifact. Fonts are bundled, and goldens are made and checked on
  one pinned CI image.
- **Why:** positions can be right as data and wrong on the page.
- **When:** after [spike 4](decisions.md#19-preliminary-tech-directions) confirms
  the renderer, with a diff tool picked.
- **Done when:** a visual change fails CI with a diff image to look at.

## Snapshot review page

- **What:** a static page built from a snapshot run. Each changed snapshot shows
  golden, new and diff, with a slider and a blink toggle. Unchanged ones show
  below, so the page is also a catalogue of every snapshot. CI deploys it with
  the branch preview, never with production, so it opens on a phone.
- **Why:** a diff is only reviewed if it's easy to look at. Looking is a
  decision; updating goldens stays a command.
- **When:** with image snapshots.
- **Done when:** a PR with a visual change links to a page that shows the
  change, and approving it is one update command.
- **Failing snapshots:** the preview deploys once the build succeeds, whatever
  the checks say, so a failing snapshot still has a page to look at.
- **Alternatives:** hosted tools (Argos, Lost Pixel, Percy) or reg-suit's static
  report. Check them before building the page.

## PDF and preview parity

- **What:** the exported PDF is rendered to PNG (likely PDFium WASM, confirmed
  by the spike) and compared with the preview of the same document. No browser.
- **Why:** rule 6, one layout for preview and export.
- **When:** with PDF export, after the snapshot spike.
- **Done when:** a PDF that differs from the preview fails CI.

## Playwright e2e

- **What:** a thin layer, run against the built app via `vite preview`, with
  the [server](#server) once set up. Two projects:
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
- **By hand:** real iPhone Safari, offline too, on the preview URL.

## Server

- **What:** once set up, e2e runs against the real Worker and its storage,
  running locally. No mocks, as in skub. Media backups go to R2, with local
  storage in dev and e2e. The cookie signing key is a secret.
- **Why:** rules 4, 8 and 11.
- **When:** first server PR.
- **Done when:** e2e shows a draft restored from the server backup.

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
  lint, typecheck, unit tests, image snapshots, the size check and e2e against
  `vite preview` of that build, with the Worker once set up. The same build is
  then deployed. A branch goes to a Cloudflare preview as soon as the build
  succeeds, failing checks or not. `main` goes to production only when every
  check passes. One required gate job depends on the rest. Draft PRs get the
  build, snapshots and preview, and skip the other checks. A step joins when its
  tool lands.
- **Why:** the rules hold without anyone remembering them, and what's tested is
  what's deployed.
- **When:** first code PR.
- **Done when:** a PR can't merge unless the gate job passes.

## Per-branch previews

- **What:** CI deploys the build to Cloudflare (Workers static assets),
  with a preview URL per branch, for opening a branch on a real phone. The
  snapshot review page is included. CI does not test against it. PRs from forks
  get no preview. Needs a Cloudflare API token as a GitHub secret.
- **With the server, once set up:** previews hold data. Each needs its own
  storage, a cleanup when the PR closes, and a cookie signing key secret.
- **Why:** rule 3. A phone in the hand beats an emulated one.
- **When:** first code PR with UI.
- **Done when:** a pushed branch opens on a phone at its own URL.
- **Open:** confirm how Cloudflare's preview URLs behave when deploying from
  CI, such as a stable preview alias per branch.
