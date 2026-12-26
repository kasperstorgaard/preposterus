# TODO

[idea](docs/ideas.md) → [decision](docs/decisions.md) → work (this file) →
`spec.md` → PR

Standing backlog — things agreed as worth doing, but not scheduled. Not a spec;
each item needs its own `spec.md` when it gets picked up.

Lifecycle: picking an item up leaves it here while the branch and `spec.md`
exist. The PR that finishes it deletes the item in the same change; `specs/` is
the record of what was built, this file is only what remains. An item that turns
out not worth doing is deleted too, with the reason in the commit message. If a
PR finishes only part of an item, trim the item to what is left.

## Research

- **Print and web design are researched** before building starts: 20 posters
  worth loving, with their shared rules, layouts and number of colors.
- **The design rules are written down** as 15-20 one-liners.

## Spikes

In order. See [decision 16](docs/decisions.md#16-preliminary-tech-directions).

Measured as [decision 24](docs/decisions.md#24-measured-on-desktop-proxies-and-an-android-phone)
says.

- **A print PDF comes out of the Android phone and Playwright WebKit,
  offline,** with copyable text, or we know krilla in WASM can't do it. Size
  and time are recorded.
- **A title always fits perfectly** while you type it and break its lines, and
  moving it across the grid stays at 60 fps in throttled Chromium: one title,
  one font, and fun for five minutes on the Android phone.
- **Big photos and drafts survive on the Android phone:** ten 48 MP imports
  without a reload, and a draft still there after relaunch. The iOS risks, tab
  reloads under memory pressure and Home Screen installs starting empty, are
  left out.
- **The PDF matches the preview,** and a font missing part of the Western set
  fails the build.
- **The performance budgets are numbers,** replacing TBD in
  [mission.md](docs/mission.md#performance-budgets).

## Examples

- **Without JavaScript, the page is a printable poster made in Preposterus:**
  a deadpan public notice saying the app needs JavaScript, built and exported
  with the app, then left as the no-JavaScript page.
- **A handful of real posters are built in snapshot tests,** through the app's
  UI, using every feature between them.
- **Seeded design files are snapshot tested,** for depth and complex
  rendering: load the file, export PNG and PDF, snapshot the exports.

## Interface

- **The control limits are checked visually** on a phone, in the app, and
  the numbers in [decision
  12](docs/decisions.md#12-contextual-menus-in-four-levels-of-control) are
  confirmed or changed.

## Tutorial

- **A full tutorial is a slide show that builds a seeded design, step by
  step.** A near full-colour overlay covers the app, with a peek-through hole
  that moves from slide to slide to the part being shown. The explanation is
  written directly on the overlay, in the app's Monty Python-esque voice. No
  tooltips or pop-ups. Each slide moves on either when you use the control in
  the peek, or when you tap Next and the app does that step for you. The design
  builds in the real app underneath, so it stays honest as the app changes, and
  it ends as a known poster.

## Backups

- **A design comes back from its exported PDF,** photos included, through "open
  file". See [decision
  20](docs/decisions.md#20-local-only-for-v05-every-export-carries-the-design).
- **A design comes back from its exported PNG** too, if a spike shows it's
  feasible. Chat and social apps often recompress images and drop the data, so
  the spike checks that.
- **A short privacy notice says nothing leaves the device.**

## Fonts

- **A font can be tuned on real specimens,** used for the built-in fonts first.

## Later

- **Accounts back up designs as files.** The backup API is just design files
  (the same ones the exports carry) in Cloudflare R2, behind a login. Encrypted
  on the device before upload, with a key tied to the account, as well as in
  transit. On hold: see
  [decision
  22](docs/decisions.md#22-later-with-accounts-design-files-backed-up-encrypted).
