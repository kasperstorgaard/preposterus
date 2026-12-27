# Decisions

One entry per decision. The end state is described in [mission.md](mission.md)
and [rules.md](rules.md). Undecided ideas are in [ideas.md](ideas.md).

Entries describe the current state. From the first merge on, a changed decision
gets a new entry that supersedes the old one, which stays.

## 1. Preposterus only, Snell parked

- **Date:** 2026-12-26
- **Decision:** the app is Preposterus. Snell is parked as a possible serious
  twin, if one is ever needed.
- **Alternatives:** two twins from the start; other names.
- **Why:** memorable. Its only issue is the misspelling.

## 2. Theme: Monty Python

- **Date:** 2026-12-26
- **Decision:** the theme is Monty Python-esque, in the look as well as the
  copy. Spirit only: no Monty Python name, sketch quotes, characters or Gilliam's
  artwork.
- **Alternatives:** none recorded.
- **Why:** the humour hints that this isn't meant for the very sophisticated.
  The property belongs to Python (Monty) Pictures.

## 3. From scratch first, templates toned down

- **Date:** 2026-12-26
- **Decision:** making something from scratch is the main path. Templates play a
  smaller part.
- **Alternatives:** templates as the starting point, one per case.
- **Why:** the core is intuitive systems and small, satisfying decisions.

## 4. Ugly is allowed

- **Date:** 2026-12-26
- **Decision:** preventing ugly is not a goal. Ugly and humour are one direction
  you can take.
- **Alternatives:** none recorded.
- **Why:** people should be able to put in their personal touches.

## 5. Print first

- **Date:** 2026-12-26
- **Decision:** print and screen both. Print is built first.
- **Alternatives:** none recorded.
- **Why:** the two aren't opposites.

## 6. Phases instead of modes

- **Date:** 2026-12-26
- **Decision:** work happens in phases. Most phases are also layers. Grid and
  systems setup is a phase but not a layer: it sets the rules the layers follow.
  The grid setup is visible if you look. Phases known so far: image, typography
  settings and positioning text, with more to come.
- **Alternatives:** three modes: layout, background, text.
- **Why:** space is limited on a phone, so menus follow the context.

## 7. v0.5: images, grid-fitted scrims, export, a handful of fonts, all phases

- **Date:** 2026-12-26
- **Decision:** the first usable version, v0.5, has all phases, images with
  scrims that fit to the grid, export and a handful of fonts. The systems (type
  scale, spacing, grid per format, roles, palettes) are built one at a time.
  Each gets its own investigation and product decisions when it's taken on, not
  before.
- **Alternatives:** a smaller v1 with typography and positioning only; deciding
  every system up front.
- **Why:** "V0.5 includes images, scrim fits to grid, export, handful of fonts,
  all phases. Systems are built one by one and need investigation and product
  decisions when taken on."

## 8. English only, Open Props

- **Date:** 2026-12-26
- **Decision:** the app's own text is in English only. Posters support the
  Western languages ([16](#16-preliminary-tech-directions)). The app's styling
  uses Open Props for its design tokens.
- **Alternatives:** translated app copy; Tailwind and Open Props, as in skub.
- **Why:** "English only, open props." The humour doesn't translate well.

## 9. Supported iPhones: iPhone 11 and iOS 26

- **Date:** 2026-12-26
- **Decision:** the oldest supported iPhone is the iPhone 11 (A13, 2019) on
  iOS 26. It's a fixed baseline: it changes only by a new decision. Performance
  targets and spikes are measured on it.
- **Alternatives:** iPhones up to 3 years old; a rolling rule of 1 or 2 years
  past end of life.
- **Why:** "Let's do 1 year eol. But not a moving target." iOS 27 dropped no
  iPhones, and the last ones dropped (XS, XS Max, XR, at iOS 18) lost updates
  in September 2025. It avoids setting targets on a 2018 chip with 3 GB of
  memory.
- **Superseded:** by [24](#24-measured-on-desktop-proxies-and-an-android-phone).

## 10. A3 is the largest format, and a stretch case

- **Date:** 2026-12-26
- **Decision:** A3 is the largest format. Smaller formats come first, and A3
  must not drive the design. There are many output formats, probably stories
  too. Format is probably the one thing people always know up front. A design is
  a single page.
- **Alternatives:** A3 as a full v1 format; nothing above A4.
- **Why:** "A3 is max, but a stretch case."
- **Limit:** A3 at 300 dpi is 17.4 MP, over the long-quoted iPhone canvas cap of
  16.7 MP (unconfirmed for current iOS). PDF export isn't affected; an A3 PNG
  may need a lower resolution. Photo working copies sized for A4 come out at
  about 240 dpi on A3, which is acceptable.

## 11. Line breaks are typed; flicking is a bonus

- **Date:** 2026-12-26
- **Decision:** manual line breaks are typed with the on-screen keyboard
  (return), or set from the contextual menu. Lines are balanced and auto-sized:
  as text gets longer, it steps down to the next smaller scale step.
  Flicking is for grid positioning and text flow direction. It's a bonus to
  explore, kept only if it works well, and everything it does is also in the
  contextual menu.
- **Alternatives:** flicking words between lines.
- **Why:** "Manual line break is just an on screen keyboard thing or contextual
  menu. The flicking is for grid positioning and text flow direction." And:
  "it's not core".

## 12. Contextual menus, in four levels of control

- **Date:** 2026-12-26
- **Decision:** controls are contextual. What you see is the next decisions for
  what you're doing. Four levels of control, wide to narrow:
  1. **Global:** phase switch, preview, export. Nothing else is global, and
     there are no settings screens.
  2. **Phase global:** controls for the whole phase.
  3. **Phase contextual, at the side:** controls for the selection in this
     phase.
  4. **Phase contextual, on the selection:** controls attached to the selected
     element, such as the + that attaches a kicker to a title.

  - **Visible is not the same as available.** Only the global bar is always on
    screen: a phase dropdown, preview and export. Levels 2 and 3 share one
    slider, as in skub's editor toolbar (native scroll-snap): selecting
    something slides its controls in and pushes the phase controls off;
    deselecting, a swipe or the arrow brings them back.
  - **On the poster, almost nothing, always the same** (preliminary): the
    selection outline, at most two + (above and below, only where a tied slot
    is empty) and move arrows (only where a move is possible). The move arrows
    are touch assist buttons: one grid step per tap, where a finger is too
    imprecise to drag. One icon set, one size, an editor colour no palette uses.
    No labels, menus or popovers on the poster: tapping + slides its
    suggestions into the selection slide. Column span is a stepper in the
    selection slide. All of it hides during pinch, drag and typing.
  - **Hard limits,** for simplicity, not for space. The numbers are preliminary
    until they're checked visually in the app, on a phone:

    | What | Limit |
    | --- | --- |
    | Phases, in the dropdown | 5 |
    | Phase-wide controls, per phase | 5, one slide |
    | Selection controls, per kind of element | 5, one slide |
    | On the poster | outline, two +, move arrows |
    | Suggestions per + | 3 |
    | Choices in any picker | 7, steps only, no free sliders |
    | Depth | a control opens at most one picker |

    One in, one out: a level at its limit gets a new control only by removing
    one.
  - With nothing selected, levels 3 and 4 are empty.
  - A single click detaches from the layout. Detaching a tied element turns it
    into plain text.
  - A focused state (such as editing text) steps everything else aside until
    done.
  - Few options, all good: about 3-5 per menu. Only valid next steps: the +
    shows only empty slots.
  - Every gesture has a visible button equivalent.
  - Menus are real DOM controls, so they're accessible and testable by role and
    label.
- **Alternatives:** global toolbars; everything in one bar at the bottom of the
  screen; popovers only; drag handles for span on the poster (a bonus to
  explore, like flicking).
- **Why:** "How about contextual menus as a core design?" And: "We need some
  hard upper limits on each, for space and kill your
  darlings/simplicity/complexity." And: "Everything on board clutters."
- **Limit:** discoverability is the risk. The phase switch always shows where
  else you can go.

## 13. Plain Vite and Preact

- **Date:** 2026-12-26
- **Decision:** plain Vite with Preact.
- **Alternatives:** Astro, as in skub.
- **Why:** server rendering, no-JS and islands don't help a canvas editor.
  JavaScript is required, with a "sorry".

## 14. Toolchain: Bun, strict TypeScript, Oxlint and Oxfmt

- **Date:** 2026-12-26
- **Decision:** Bun, strict TypeScript, Oxlint and Oxfmt.
- **Alternatives:** none recorded.
- **Why:** the same as skub.

## 15. WASM, not HTML-in-Canvas

- **Date:** 2026-12-26
- **Decision:** WASM instead of HTML-in-Canvas. harfbuzzjs (text shaping) and
  krilla (PDF export) are the avenues to explore; krilla in WASM is unverified.
- **Alternatives:** HTML-in-Canvas.
- **Why:** checked in December 2026, HTML-in-Canvas was in Chrome only, so no
  iPhones. It would also leave line breaking to the browser and export only
  pixels.
- **Superseded in part:** by [25](#25-krilla-is-the-pdf-exporter). krilla in WASM
  is verified.

## 16. Preliminary tech directions

- **Date:** 2026-12-26
- **Decision:** preliminary: these hold until the spikes report back.

  1. **One display list for every output.** The engine emits plain data in page
     points: glyph runs with ids and positions, paths, images, gradients, and
     groups with clip, opacity and blend. Canvas preview, PNG and PDF consume
     it; nothing else draws. Only what canvas and PDF both do: the 16 shared
     blend modes, linear and radial gradients, clips, group opacity. No
     shadows, canvas `filter` (flagged in Safari), other Porter-Duff modes or
     conic gradients. Blur and the like are baked into a new image once. Hit
     boxes and the accessible element list are a second output. Prior art:
     Typst's frames feed its PDF exporter, which uses krilla.
  2. **CSS-like layout, our own engine.** CSS's model and words: column start
     and span, gap tokens, collapsing margins, fill spacers like `flex: 1`,
     clusters like `flex-wrap`. Small, pure TypeScript. Real CSS is for the
     app's own UI.
  3. **Text.** harfbuzzjs 1.6.4 (WASM and JS about 170 kB brotli) is the one
     shaper, in the app and in tests, in a worker, and in the first load.
     Outlines come from `glyphToPath`, drawn as cached `Path2D`, never
     `fillText`. The engine takes shaped words as data (advance, ink bounds,
     glyphs, and a pair adjustment for fonts that kern across spaces), so its
     tests need no fonts. Line breaking is our own: typed breaks and balanced
     lines, no automatic hyphenation on display type. Left-to-right Latin only.
     No special cases for Å or other accented capitals: the leading per font
     and role covers them.
  4. **Threads and drawing.** The engine is thread-agnostic and runs on the main
     thread, since typing and moving an element across the grid re-run layout
     every frame. Workers shape, decode and sample images, and export PDF, over
     typed `postMessage`. The preview is Canvas 2D on the main thread. No
     cross-origin isolation, so WASM is single-threaded.
     - **Layer caching:** inactive layers are flattened into at most two
       bitmaps, below and above the active one (about 6 MB each on an
       iPhone 11). Layers above with a blend mode draw live. A cache redraws
       when its part of the display list changes, and is CSS-scaled during
       pinch, then redrawn sharp. Exports never use the caches.
  5. **PDF.** krilla 0.8.2 in a worker, precached after first load so export
     works offline, built per
     [17](#17-the-pdf-wasm-is-built-locally-and-committed). Very likely
     compiles to wasm32; size unknown, guess 0.5-1.2 MB gzipped. Fallback if
     too big: pdf-writer and subsetter. Print v1 is home printer and copy shop:
     sRGB, a safe-margin guide of about 5 mm, no bleed or crop marks. Bleed,
     CMYK and spot colors later: store sizes in physical units and colors as
     palette roles.
  6. **Photos.** On import: decode, turn upright, convert to sRGB, re-encode as
     JPEG (PNG only if transparent) at about 4000 px on the long side, and drop
     the original. Scrim sampling runs in a worker on a small copy, and its
     result is engine input. Warn under about 150 dpi at placed size.
  7. **Storage on the device.** A single draft, not a library of posters
     ([20](#20-local-only-for-v05-every-export-carries-the-design)). IndexedDB
     only, no OPFS. Stored documents are versioned and migrated vN to vN+1,
     with stored fixtures. A failed migration never overwrites, and code never
     writes over a newer document. The document is one immutable JSON object in
     a signal; undo is a stack of snapshots, one per gesture. Images are asset
     ids. Selection, phase and zoom live outside it.
  8. **Offline.** A small hand-written service worker precaches every hashed
     asset, the fonts, HarfBuzz and krilla. No `skipWaiting()` while editing:
     an update takes over on next launch, or on a reload after autosave. Check
     for updates on `visibilitychange`. From skub: `ignoreVary: true`, and
     `persist()` only from the window.
  9. **Input: as close to native as we can get.** Real input elements, the
     native share sheet (generate first, share on a second tap), file and photo
     pickers, and scrolling. Custom only for pinch, pan and two-finger undo,
     with pointer events and `touch-action: none`, no gesture library. Text is
     edited in a field docked above the keyboard, not over the glyphs. Inputs
     are 16 px or larger, hit areas 44 px.
  10. **Fonts.** Curated open fonts, built at build time: pinned static TTF
      instances and a tuning JSON each. Coverage is broad Western (Latin and
      Latin Extended), checked in CI. No Hebrew, Arabic, CJK or other complex
      scripts. Fonts with a Reserved Font Name (such as Playfair Display) ship
      unmodified or not at all, since the OFL counts subsetting and pinning as
      modification.
- **Alternatives:**
  - Layout by browser CSS: needs a browser, and measures and rounds its own way.
  - The poster as DOM, with `contenteditable` text: the most native editing and
    much less code, but the PDF is rebuilt from the browser's layout and tests
    need a browser.
  - Taffy, CSS layout in WASM: too much machinery, and a JS-WASM hop per frame.
  - WebGL, WebGPU, CanvasKit or an OffscreenCanvas preview: not for now.
  - Comlink: a typed union is enough.
- **Why:** one shaper and one display list give one layout for preview, export
  and tests ([rule 6](rules.md#the-rules)). Our own engine keeps it pure and
  testable without a browser. "Let's build the first without css."
- **Note:** spikes, in order. Only the first could change the architecture.
  1. krilla in WASM on an iPhone 11: an offline A4 PDF from HarfBuzz output,
     with a variable font, a 12 MP JPEG, a gradient and a multiply blend. Text
     copies. Record gzipped size and time.
  2. Typing into a poster-size title and moving it across grid columns hold
     60 fps on an iPhone 11, with layer caching.
  3. Ten 48 MP HEIC imports don't reload the tab. A draft survives relaunch, in
     a tab and in a Home Screen install.
  4. One display list with every op type matches between canvas and PDF in
     Playwright, within a set threshold. It picks the PDF snapshot plugin. The
     font build fails on a font missing part of the Western set.
- **Superseded in part:** by [25](#25-krilla-is-the-pdf-exporter). Spike 1 is
  done, and point 5 is no longer preliminary.
- **Superseded in part:** by [26](#26-shaping-runs-on-the-main-thread). Spike 2 is
  done. Shaping runs on the main thread, and layer caching holds.

## 17. The PDF WASM is built locally and committed

- **Date:** 2026-12-26
- **Decision:** the krilla binding is built to WASM on a dev machine and the
  built file is committed. CI doesn't install Rust. The Rust source, its
  lockfile and the build script live in the repo, so anyone can rebuild it.
- **Alternatives:** build the WASM in CI on every run.
- **Why:** "Commit built wasm." It keeps Rust out of CI and the build fast. The
  WASM changes rarely.
- **Note:** a stamp next to the WASM records the hash of the source and
  lockfile it was built from. CI fails if the source changed and the stamp
  didn't, so a stale build can't slip through.

## 18. Tests: engine under `bun test`, snapshots and e2e in Playwright

- **Date:** 2026-12-26
- **Decision:** engine tests under `bun test` are the bulk, on plain data.
  Playwright in CI covers the rest. See [harness.md](harness.md) and the
  [testing skill](../.claude/skills/testing/SKILL.md).
  - Arrange, Act, Assert, as in skub. The act always goes in a
    `const result = …`, never inside the assert.
  - A handful of snapshot tests each build an actual poster through the app's
    UI. Between them they use every feature.
  - Later, seeded tests for depth and complex rendering: a seeded generator
    writes a design file, the test loads it with "open file", exports the PNG
    and PDF, and snapshots the exports.
  - No test-only pages, routes, flags, hooks or builds, and no component tests.
    Prefer dogfooding over dev-only tools.
  - The export is the app's real one. The PDF is snapshotted with a Playwright
    PDF snapshot plugin, against its own golden and, with a tolerance, against
    the preview.
  - Goldens are made, checked and updated only in Playwright's official pinned
    Docker image, in Chromium.
  - Playwright's HTML report is the snapshot review page, deployed with the
    branch preview, with the exported PDF and PNG. The posters themselves are
    reviewed in the app on a phone.
  - E2e is thin: the main journey on mobile WebKit, offline on mobile Chromium.
- **Alternatives:**
  - Snapshots without a browser (@napi-rs/canvas and PDFium, with our own review
    page): replaced by the app's real paths and a ready-made report.
  - A test-only page that draws display-list fixtures; hosted visual tools.
  - For e2e: Vitest browser mode; Puppeteer and Cypress (no proper WebKit);
    WebdriverIO with a real-device cloud (the only real iPhone Safari in CI;
    heavy, skipped for now).
  - The act inside the assert, which skub's lint still allows.
- **Why:** the engine is pure, so most behaviour needs no browser. "Would prefer
  dog fooding instead of dev only tools." "So the first handful is to use all
  features to build the actual posters. Then seeded for depth and complex
  interactions when drawing."
- **Limit:** Linux Chromium draws differently from iOS Safari. Real iPhones are
  checked by hand.
- **Superseded in part:** by [24](#24-measured-on-desktop-proxies-and-an-android-phone). No iPhone is checked by hand.

## 19. Cloudflare for static hosting, GitHub Actions as the one pipeline

- **Date:** 2026-12-26
- **Decision:** Cloudflare hosts the static files (Workers static assets). No
  server code, storage, image service or analytics. GitHub Actions builds once,
  checks that build, deploys it with the snapshot review page to a preview URL
  per branch, and deploys production from `main`. E2e runs against that build
  via `vite preview`. Previews are for opening a branch on a real phone. They
  hold no data, so there's no cleanup.
- **Alternatives:** Cloudflare Workers Builds, as in skub; GitHub Pages (no
  custom headers or per-branch previews); Netlify or Vercel (a new account and
  tooling); e2e against the deployed preview, with per-branch cleanup, as in
  skub.
- **Why:**
  - Cloudflare sets custom headers: cache rules so the service worker updates
    cleanly, a content security policy, and cross-origin isolation if WASM ever
    wants threads.
  - The account and tooling are known from skub, and Cloudflare storage is the
    natural place for later sync.
  - What's tested is what's deployed, with no second build config.
- **Limit:** needs a Cloudflare API token as a GitHub secret. No previews for
  PRs from forks.

## 20. Local only for v0.5; every export carries the design

- **Date:** 2026-12-26
- **Decision:** v0.5 is local only. The promise: "Your poster never leaves your
  device."
  - A single draft in IndexedDB. No signup, server, session cookie or upload.
  - Free, exports included, with a donation link.
  - **Every export is a backup.** The exported PDF carries the design as an
    embedded file (krilla embedded files; plain PDF, since PDF/A-2 forbids
    arbitrary attachments). The PNG carries it too if feasible, such as in a
    text chunk; a spike decides. "Open file" on either brings the poster back,
    editable.
  - The embedded design has the photo working copies, so it reopens complete.
    Image bytes the PDF already holds aren't stored twice, if a spike shows
    that's possible.
  - Only the current design is embedded: no undo history, nothing deleted.
  - Anyone you give the file to can reopen the design, including the full
    photos, cropped parts too. The app says so. Whether to embed only the
    visible crop is open.
  - The design file (save and open) stays.
  - Saving is worded honestly, such as: "Saved on this device. Safari may clear
    it after a week away: export or save a file."
  - "Add to Home Screen" is suggested, never required. Installed web apps are
    exempt from Safari's 7-day clearing, but start with empty storage, so the
    app says: export first, then open the file in the installed app.
  - The app asks for persistent storage (`navigator.storage.persist()`), which
    helps on Chrome.
  - Nothing people make is stored on a server, so only the GDPR basics remain:
    Cloudflare's hosting logs. A short privacy notice says so.
- **Alternatives:** a server backup in v0.5
  ([22](#22-later-with-accounts-design-files-backed-up-encrypted)).
- **Why:** "maybe this is the whole reason local only is the way to go at first.
  Account would need encryption." And, on the embedded design: "I love the
  embedding. Genius backup strategy".
  - Safari can delete storage written by page scripts after 7 days of Safari
    use without interaction with the site. Chrome has no such clearing.
- **Limit:** other apps may strip the attachment when they re-save a PDF, so
  it's a backup, not a guarantee. IndexedDB doesn't carry into a Home Screen
  install (confirm on the iOS versions we support).
- **Superseded in part:** by [24](#24-measured-on-desktop-proxies-and-an-android-phone). The Home Screen limit can't be confirmed.

## 21. Design files open forever

- **Date:** 2026-12-26
- **Decision:** every exported PDF is a design file in the wild, so every
  format version that ships must open forever.
  - Until the first public export, the format may break without migrations.
    From then on, it may not.
  - Every design carries a format version. Migrations are pure functions from
    vN to vN+1, run as a chain. No step is ever removed.
  - The format stores intent, not layout: roles, text, tokens and choices, not
    positions. The engine lays it out again on opening. Old posters may reflow
    a little when the engine improves; the exported PDF stays the frozen
    original.
  - Fonts and tokens are never deleted, only retired. A retired one stays
    bundled or maps to a named successor, so no design opens with something
    missing.
  - A file from a newer version is never overwritten. The app says it was made
    with a newer version and offers the update.
  - When the format version goes up, the snapshot tests' exported PDFs from the
    old version are kept in the repo. A Playwright test opens each with "open
    file" and snapshots it.
- **Alternatives:** migrate only recent versions; store computed layout.
- **Why:** "The only reason this is funky, is that we need migrations and
  versioning."

## 22. Later, with accounts: design files backed up, encrypted

- **Date:** 2026-12-26
- **Decision:** not in v0.5. With accounts, the backup is design files, the same
  ones exports carry, stored in Cloudflare R2 behind a login.
  - Encrypted on the device before upload, with a key tied to the account, as
    well as in transit. We can't read them.
  - Local saving stays the core. The server holds a backup.
  - Uploads go only through the app. No public URLs, session replay or
    third-party scripts, and nothing logs request bodies or cookies.
  - Possible paid point: signup (about $3, preferably one-time) for several
    saved posters and sync. At the least, a free signup with donations.
- **Alternatives:**
  - A backup of one draft per anonymous cookie session: clearing site data
    loses the cookie, and the way to the backup.
  - A 7-day TTL on uploaded media.
  - Images encrypted with a key kept in IndexedDB: lost along with the draft.
  - A two-cookie key, or server-side encryption: the server sees the key.
  - A passkey-protected key (PRF): needs a Face ID, fingerprint or PIN prompt.
- **Why:** without accounts, a key either doesn't survive Safari's clearing or
  the server sees it. "Goal: make sure I cannot read a single image at any
  time."
- **Limit:** we ship the app's code, so a deliberate change could copy an image
  before it's encrypted. No web app can rule that out.
- **Note:** still open: size and rate limits, a "delete my draft" button, and
  the privacy notice.

## 23. Product calls from the brainstorm

- **Date:** 2026-12-26
- **Decision:**
  - Tweaking is easy.
  - Types are semantic, with semantic defaults.
  - A title has a kicker. Tied elements sit close by default.
  - Images are light by design.
  - Backgrounds use photos, gradients, blending and burn.
  - A font tuning tool, used for the built-in fonts first and custom fonts
    later.
  - Teaching basic design as you go is ok, but never a requirement.
  - Print design best practice, combined with web spacing and tokens.
  - No rows. Vertical position comes from margins or free position mode.
  - Extra-long space comes from spacers or free position, not from flicking text
    around.
  - Spacers are vertical only. Horizontal is grid based.
  - A text cluster is a flex-like, spaced sub-layout, with wrap and optional
    delimiters.
  - Fonts have good pairings, with overrides.
  - Manual type combos are wanted: people can combine fonts themselves, beyond
    the curated pairings.
  - Custom fonts could be ok if the user is asked to configure them.
- **Alternatives:** none recorded.
- **Why:** none recorded, except for type combos: "We want manual type
  combos."

## 24. Measured on desktop proxies and an Android phone

- **Date:** 2026-12-26
- **Decision:** supersedes [9](#9-supported-iphones-iphone-11-and-ios-26), and
  the hand checks on a real iPhone in
  [18](#18-tests-engine-under-bun-test-snapshots-and-e2e-in-playwright) and
  [20](#20-local-only-for-v05-every-export-carries-the-design). There is no
  iPhone to test on. iPhones on iOS 26 are still supported, but nothing is
  measured on one. Where a spike or check says iPhone 11, it now means:
  - **Speed:** Playwright Chromium on a phone viewport, with CPU throttling.
    The rate is the machine's Speedometer 3.1 score over the A13's (19.8,
    [community run](https://kreier.github.io/benchmark/browserbench/)), never
    below 1. Each spike report records its machine, score and rate. Speed is
    measured in spikes, not gated in CI. Throttling doesn't reach workers, so
    worker code is timed on the main thread.
  - **Safari behaviour:** Playwright WebKit with an iPhone profile. It answers
    whether something runs in the engine iPhones use.
  - **By hand:** Chrome on a Pixel 6a (Google Tensor, 2022), offline too, on
    the preview URL.
- **Alternatives:** a used iPhone 11; a real-device cloud such as BrowserStack;
  borrowing one.
- **Why:** "I don't have iphone." Desktop WebKit and throttled Chromium are
  free.
- **Limit:**
  - iOS Safari's own limits go unchecked: memory and canvas caps, tab reloads
    on big images, storage clearing, Home Screen installs, and how it draws.
    Playwright's WebKit is not iOS Safari.
  - Speed is an estimate. Throttling slows the CPU only, not the GPU, canvas
    drawing or memory, and Chromium's JavaScript and WASM engine is not
    Safari's.
  - A real iPhone check comes back if one turns up.

## 25. krilla is the PDF exporter

- **Date:** 2026-12-27
- **Decision:** spike 1 passed. It confirms
  [16](#16-preliminary-tech-directions), point 5, and adds to points 1, 3 and
  10.
  - krilla 0.8.2 builds to `wasm32-unknown-unknown` with no patches:
    `default-features = false`, `features = ["raster-images"]`, a release
    profile with `opt-level = "z"`, LTO, one codegen unit and
    `panic = "abort"`, then `wasm-opt -O3`. 512 kB with `gzip -9`, 414 kB
    brotli.
  - On the Pixel 6a in Chrome, loaded and then in airplane mode: the PDF in
    93 ms, 133 ms from tap to result, 18.4 MB of WASM memory. Text copies.
  - A glyph run carries its source text and each glyph's cluster range, or the
    text doesn't copy (point 1).
  - HarfBuzz clusters are UTF-16 indexes in JS. krilla takes UTF-8 byte ranges.
    The caller converts (point 3).
  - krilla instances variable fonts itself, so the PDF needs no static
    instances (point 10).
  - JPEGs go in as they are, so a photo's size barely changes export time.
- **Alternatives:** pdf-writer and subsetter, the fallback in 16.
- **Why:** it works, at the low end of the 0.5-1.2 MB guess. "Really good
  quality."
- **Limit:**
  - Not yet tested: transparent PNGs (krilla's docs say it decodes and
    recompresses them), embedded design files, radial gradients, clips, group
    opacity, other blend modes, Apple viewers, Acrobat and printing.
  - Offline was tested with the page loaded and no reload. Precaching by a
    service worker was not.
  - Two instances of one variable font share a name in the PDF.
- **Note:** the report is in [spikes/1-krilla-wasm.md](spikes/1-krilla-wasm.md).

## 26. Shaping runs on the main thread

- **Date:** 2026-12-27
- **Decision:** spike 2 passed. HarfBuzz shapes on the main thread, with the
  engine, not in a worker as [16](#16-preliminary-tech-directions), point 3,
  had it. Workers keep scrim sampling, photo decoding and PDF export. Layer
  caching (point 4) holds.
  - Shaping a keystroke: 0.2 ms median at rate 1, 1.9 ms p95 at rate 4.
  - Keystroke to painted frame, rate 1, GPU raster: 2.3 ms median on the main
    thread, 11.4 ms with a worker. The worker likely puts the poster a frame
    behind the text field.
  - With GPU raster, dragging held 60 fps at CPU rates 1, 2 and 4. With
    software raster and the layer cache, rate 4 painted about 56 moves a
    second. Without the cache, about 30 at rate 2 and 17 at rate 4.
  - On the Pixel 6a: "Works well, just the controls and everything that needs
    a lot of product. But the resizing is super smooth."
- **Alternatives:** shaping in a worker.
- **Why:** the poster follows a keystroke sooner, and the code is simpler: no
  reply to wait for or discard.
- **Limit:**
  - CPU throttling doesn't slow the laptop's GPU, so its numbers are kinder
    than a phone's. No frame times were recorded on the Pixel.
  - The Pixel run used worker shaping, and it already felt smooth. Main-thread
    shaping wasn't tried by hand, so the gain is measured, not felt.
  - Tested: one title over one photo. Not tested: several elements, layers
    above with blend modes, pinch and pan.
  - The spike's fit rules and controls are not decisions. They are in
    [ideas](ideas.md#from-spike-2), for when type is taken on.
- **Note:** the report is in [spikes/2-title-fit.md](spikes/2-title-fit.md).
