# TODO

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

In order. See [decision 19](docs/decisions.md#19-preliminary-tech-directions) and
[decision
21](docs/decisions.md#21-line-breaks-are-typed-flicking-is-a-bonus).

- **A print PDF comes out of an iPhone 11, offline,** with copyable text, or we
  know krilla in WASM can't do it. Size and time are recorded.
- **A title always fits perfectly** while you type it and break its lines, and
  moving it across the grid stays at 60 fps on an iPhone 11: one title, one
  font, and fun for five minutes.
- **Big photos and drafts survive on an iPhone:** ten 48 MP imports without a
  reload, and a draft still there after relaunch, in a tab and in a Home
  Screen install.
- **The PDF matches the preview,** and a font missing part of the Western set
  fails the build.
- **The performance budgets are numbers,** replacing TBD in
  [mission.md](docs/mission.md#performance-budgets).

## Examples

- **A handful of real posters are built in snapshot tests,** through the app's
  UI, using every feature between them.
- **Seeded design files are snapshot tested,** for depth and complex
  rendering: load the file, export PNG and PDF, snapshot the exports.

## Interface

- **The control limits are checked visually** on an iPhone 11, in the app, and
  the numbers in [decision
  22](docs/decisions.md#22-contextual-menus-in-four-levels-of-control) are
  confirmed or changed.

## Backups

- **A design comes back from its exported PDF,** photos included, through "open
  file". See [decision
  27](docs/decisions.md#27-local-only-for-v05-every-export-carries-the-design).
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
  15](docs/decisions.md#15-local-first-with-a-server-backup-of-one-draft),
  [25](docs/decisions.md#25-uploaded-media-lives-7-days-on-the-server) and
  [26](docs/decisions.md#26-nobody-can-read-an-uploaded-image-including-us).
