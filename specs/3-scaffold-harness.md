# The rules have their first enforcers

## Problem

There is no code and no tooling, so review holds every rule. The first code PR
should land the harness that [harness.md](docs/harness.md) marks "first code
PR", before any engine or UI code needs it.

## Approach

A bare Bun project at the root: Vite and Preact, strict TypeScript, Oxlint and
Oxfmt, per [decisions 13 and 14](docs/decisions.md#13-plain-vite-and-preact).
The app is an empty shell: it builds, says "Preposterus", and says sorry
without JavaScript. Nothing else.

- **Layout.** `src/engine/` is the pure core. `src/ui/` is everything that
  touches the DOM. `plugins/` holds the lint plugin. `scripts/` holds build
  checks.
- **Unit tests under `bun test`.** `bunfig.toml` holds `src/engine/` to 100%
  line and function coverage per file.
- **Test style lint.** An Oxlint JS plugin, ported from skub's
  `web/plugins/skub.ts`, with the rules in the harness table. Each rule has its
  own test. `test-single-assert` does not allow the act inside the assert.
- **Import boundary lint.** A file in `src/engine/` that imports from outside
  it, from the DOM or from I/O fails the lint. `import type` passes.
- **Size report.** A build check prints gzipped app JS on first load. The
  budgets are TBD, so it reports and doesn't fail.
- **CI.** One GitHub Actions workflow: install, build once, then format, lint,
  typecheck, unit tests and the size report. One gate job depends on the rest.

The docs say which enforcers now exist: "once set up" goes where it's true.

## Non-goals

- Playwright, control limits and per-branch previews. They come with the first
  PR with UI.
- Engine code, the service worker, fonts, WASM.
- Branch protection on the gate job. That's a repo setting, done by hand.
