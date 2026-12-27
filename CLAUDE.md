# Preposterus — Agent Guidelines

A mobile-first "InDesign light" for posters, flyers and invites.

> **Keep this file light.** Detailed conventions belong in `.claude/skills/` as
> named skill files. This file should contain only what can't live in a skill:
> repo layout, workflow and writing style.

## Layout

A Bun project: Vite and Preact. Scripts are in `package.json`.

- `src/engine/` — the pure core. Imports only itself.
- `src/ui/` — everything that touches the DOM.
- `plugins/` — the lint plugin.
- `scripts/` — build checks.
- `docs/` — product docs.
- `specs/` — past specs.
- `.github/` — workflows and the PR template.

## Docs

- [`docs/mission.md`](docs/mission.md) — the north star: what Preposterus is for.
- [`docs/rules.md`](docs/rules.md) — what every PR is held to.
- [`docs/decisions.md`](docs/decisions.md) — what was decided, and why.
- [`docs/ideas.md`](docs/ideas.md) — ideas, not decisions. Read only when
  taking on a system.
- [`docs/harness.md`](docs/harness.md) — the tooling that enforces the rules.
- `docs/spikes/` — spike reports, named by spike number.

Writing or changing tests: use the
[`testing`](.claude/skills/testing/SKILL.md) skill.

## Branches & PRs

A PR should be reviewable as a single unit of thought. The test: could a
reviewer evaluate this change without also having to reason about something
unrelated?

Split into a separate branch when a change:

- Belongs to a different topic
- Has its own regression risk or edge cases to test
- Would pull reviewer focus away from the main change

Size doesn't matter: a one-liner on a different topic still belongs elsewhere.

## Planning

The flow is: idea (`docs/ideas.md`) → decision (`docs/decisions.md`) → work
(`TODO.md`) → `spec.md` → PR. A decided idea is removed from the ideas file.

When planning work before implementation, write the plan to `spec.md` at the
project root and commit it. When the PR is opened, CI puts the spec in the PR
body between the `<!-- spec:start -->` / `<!-- spec:end -->` markers.

On merge to main, the `archive-spec` workflow moves `spec.md` to
`specs/<pr-number>-<branch-slug>.md`. No manual step.

Past specs live in `specs/`: excluded from context by default, reference them
explicitly if needed.

Agreed-but-unscheduled work lives in `TODO.md`, phrased as user-level outcomes.
The PR that finishes an item deletes it from there in the same change.

**Spec content:** describe _intent_: the problem, the approach, and non-goals if
helpful. Don't list changed files; the diff is the record. The exception is
planning before the files exist, when listing them communicates scope.

**Agent behaviour:**

- If `spec.md` exists and substantial changes are made outside of plan mode,
  update `spec.md` to reflect what was built.
- If `spec.md` does not exist and the changes are substantial, ask whether one
  should be created.

## Writing style

For docs, specs and PRs:

- Plain, short, declarative sentences.
- No essays, no self-justification, no filler.
- British spelling (behaviour, humour), but "color".
