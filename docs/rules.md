# Rules

Every PR is held to them. The [mission](mission.md) says what Preposterus is
for; reasons live in [decisions.md](decisions.md).

## The rules

Each rule says what it protects and what enforces it. Enforcement prefers, in
order: construction (types, API or layout make the violation impossible), lint
and typecheck, a build check stated as a positive equality, a test where
behaviour is the rule, review. An enforcer marked "once set up" is not there
yet, and review holds the rule until it is.

1. **Performance first.** Budgets are numbers, and numbers are measured in CI.
   - Protects: the [budgets](mission.md#performance-budgets).
   - Enforced by: a size report in CI; it fails the build once set up, when the
     budgets are numbers.
2. **Offline first.** Once loaded, everything works without a connection,
   export included.
   - Protects: the app on a bad or missing network.
   - Enforced by: e2e tests run offline, once set up.
3. **Mobile first.** Designed for a phone, then everything else.
   - Protects: the small screen, where space is limited.
   - Enforced by: e2e tests on a mobile viewport, once set up; review.
4. **Anonymous and local first.** No account needed, and no server in v0.5.
   Work stays on the device.
   - Protects: anyone can make and export a poster without signing up.
   - Enforced by: e2e tests run offline, once set up; review.
5. **Model state, not UI.** State is modelled on its own; the UI is how it
   renders.
   - Protects: one state at a time.
   - Enforced by: unit tests on state functions; review.
6. **A pure core.** The layout engine is a pure function, fully tested. The core
   has no I/O. Imports point inward: UI depends on the core, never the reverse.
   - Protects: one layout for preview and export.
   - Enforced by: the import boundary lint, an engine typecheck without the DOM
     and a coverage gate.
7. **Enforce by construction first.** Then lint, then build checks, then tests
   where behaviour is the rule, then review.
   - Protects: rules that can't be forgotten.
   - Enforced by: review of every new rule's enforcer.
8. **Tests prove behaviour, plainly.** Arrange, Act, Assert: one behaviour, and
   in unit tests one act and one assert on the whole result. No mocks. How:
   [testing skill](../.claude/skills/testing/SKILL.md).
   - Protects: tests that catch refactor bugs and pass for the right reasons.
   - Enforced by: the test style lint; review.
9. **Start minimal.** Build the barest version; ornament has to earn its place.
   - Protects: a clean product and a small bundle.
   - Enforced by: review.
10. **Let bad input throw.** No defensive guards for input the app never
    produces. User files and stored documents are the exception: check them.
    - Protects: code that says what it means, and people's work.
    - Enforced by: review.
11. **Nothing shipped is lost.** An update never loses a user's poster. A changed
    stored format is migrated: on the device, in design files and in the design
    embedded in exports, which is the backup. Every shipped format version opens
    forever ([decision 21](decisions.md#21-design-files-open-forever)).
    - Protects: people's posters.
    - Enforced by: old exported PDFs opened in Playwright, once set up; review.
12. **Split aggressively.** Small PRs, each reviewable as one unit of thought.
    - Protects: review keeps pace with generation.
    - Enforced by: review.
13. **Contextual, not global.** Only the phase switch, preview and export are
    global. No settings screens. Everything else follows the
    [four levels of control](decisions.md#12-contextual-menus-in-four-levels-of-control).
    - Protects: what you see is the next decisions for what you're doing.
    - Enforced by: review.
