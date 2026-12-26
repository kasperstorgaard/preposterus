# Decisions

One entry per decision. The product notes are in [notes.md](notes.md); the end
state is described in [mission.md](mission.md) and [rules.md](rules.md).

## 1. Preposterus only, Snell parked

- **Date:** 2026-12-26
- **Decision:** the app is Preposterus. Snell is parked as a possible serious
  twin, if one is ever needed.
- **Alternatives:** two twins from the start; other names, listed in
  [notes.md](notes.md#14-name-and-theme).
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
- **Alternatives:** templates as the starting point, one per case. The first
  idea: "A template per case, maybe localized, maybe user favorite based or vote
  based. But always a fast way to go custom."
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
- **Alternatives:** the first idea, "3 modes": layout, background, text.
- **Why:** space is limited on a phone, so menus follow the context.

## 7. Plain Vite and Preact

- **Date:** 2026-12-26
- **Decision:** plain Vite with Preact.
- **Alternatives:** Astro, as in skub.
- **Why:** server rendering, no-JS and islands don't help a canvas editor.
  JavaScript is required, with a "sorry".

## 8. Toolchain: Bun, strict TypeScript, Oxlint and Oxfmt

- **Date:** 2026-12-26
- **Decision:** Bun, strict TypeScript, Oxlint and Oxfmt.
- **Alternatives:** none recorded.
- **Why:** the same as skub.

## 9. WASM, not HTML-in-Canvas

- **Date:** 2026-12-26
- **Decision:** WASM instead of HTML-in-Canvas. harfbuzzjs (text shaping) and
  krilla (PDF export) are the avenues to explore; krilla in WASM is unverified.
- **Alternatives:** HTML-in-Canvas.
- **Why:** checked in December 2026, HTML-in-Canvas was in Chrome only, so no
  iPhones. It would also leave line breaking to the browser and export only
  pixels.

## 10. No signup, a donation link

- **Date:** 2026-12-26
- **Decision:** no signup, plus a donation link. Exports are free.
- **Alternatives:** possible later, a paid signup (about $3, preferably
  one-time) for saved posters and sync. Lowest, a free signup with donations.
- **Why:** a hobby project, free forever. Donations are a stretch goal.
- **Amended by [15](#15-local-first-with-a-server-backup-of-one-draft):**
  one draft is backed up for free. Saving several posters is the paid point.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  no backup in v0.5, not even of one draft.

## 11. Three test layers, Playwright kept thin

- **Date:** 2026-12-26
- **Decision:** engine tests under `bun test` are the bulk. Image snapshots run
  without a browser, including the exported PDF against the preview. A thin
  Playwright layer covers the main journey on mobile WebKit, and offline on
  mobile Chromium. See [harness.md](harness.md).
- **Alternatives:** for e2e: Vitest browser mode (still Playwright underneath,
  and component tests are out anyway); Puppeteer and Cypress (no proper WebKit);
  WebdriverIO with a real-device cloud such as BrowserStack (the only way to
  real iPhone Safari in CI; heavy, possibly free for open source while the repo
  is public; skipped for now).
- **Why:** the engine is pure, so most behaviour can be asserted without a
  browser. Real iPhones are checked by hand.
- **Amended by [20](#20-image-snapshots-and-pdf-comparison-in-playwright):**
  image snapshots and the PDF comparison run in Playwright.

## 12. E2E against `vite preview`, previews for phones

- **Date:** 2026-12-26
- **Decision:** CI runs e2e against the built static files via `vite preview`.
  Cloudflare's per-branch preview URLs are for opening a branch on a real phone.
  No cleanup workflow or sweep.
- **Alternatives:** e2e against the deployed preview, with per-branch cleanup,
  as in skub.
- **Why:** the app is static. Skub needs that machinery because its previews
  carry server storage.
- **Amended by [14](#14-cloudflare-for-hosting-only-deployed-from-github-actions):**
  CI deploys the previews, and they carry the snapshot review page.
- **Amended by [15](#15-local-first-with-a-server-backup-of-one-draft):**
  previews hold data, so they need their own storage and a cleanup, and e2e runs
  with the Worker.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  v0.5 has no server, so this stands again: previews hold no data, there's no
  cleanup, and e2e runs against `vite preview` alone.

## 13. AAA tests, as in skub

- **Date:** 2026-12-26
- **Decision:** Arrange, Act, Assert, as in skub. The act always goes in a
  `const result = …`, never inside the assert. See the
  [testing skill](../.claude/skills/testing/SKILL.md).
- **Alternatives:** the act inside the assert, which skub's lint still allows.
- **Why:** tests read the same way, and catch refactor bugs.

## 14. Cloudflare for hosting only, deployed from GitHub Actions

- **Date:** 2026-12-26
- **Decision:** Cloudflare hosts the static files (Workers static assets), with
  a preview URL per branch. No server code, storage, image service or analytics
  for now. GitHub Actions is the one pipeline: it builds once, checks that
  build, deploys it with the snapshot review page to a preview, and deploys
  production from `main`. Amends
  [12](#12-e2e-against-vite-preview-previews-for-phones).
- **Alternatives:** Cloudflare Workers Builds, as in skub; GitHub Pages (no
  custom headers, no per-branch previews); Netlify or Vercel (could set headers,
  but a new account and tooling).
- **Why:**
  - Cloudflare sets custom headers: cross-origin isolation if the WASM parts
    want threads, cache rules so the service worker updates cleanly, and a
    content security policy.
  - The account and tooling are known from skub.
  - If paid sync comes, Cloudflare storage is the natural place.
  - What's tested is what's deployed.
  - The snapshot review page is made in CI anyway.
  - No second build config in Cloudflare's dashboard.
- **Costs:** a Cloudflare API token as a GitHub secret. No previews for PRs from
  forks, which is fine for a hobby project.
- **Amended by [15](#15-local-first-with-a-server-backup-of-one-draft):**
  Cloudflare also runs server code and storage.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  in v0.5, Cloudflare is for hosting only again.

## 15. Local first, with a server backup of one draft

- **Date:** 2026-12-26
- **Decision:** local saving (IndexedDB) is the core and the copy you edit. It
  works offline. The server keeps a backup of one draft per anonymous session.
  - The session is a cookie id, signed and HttpOnly, set by the server, as in
    skub. No account, no signup.
  - Edits go to the server when online. Offline edits queue and send later, like
    skub's offline solves. Latest write wins.
  - A device with no draft restores from the backup. An empty device never
    overwrites the backup.
  - Saving several posters comes later, and is the paid point
    ([notes](notes.md#12-saving-export-and-money), option 2).
  - The server is a Cloudflare Worker with storage. The likely choice, not
    final: one SQLite-backed Durable Object per session, as in skub.
  - The design file stays as an export and an extra backup. It's no longer the
    main safety net.

  Amends [10](#10-no-signup-a-donation-link),
  [12](#12-e2e-against-vite-preview-previews-for-phones) and
  [14](#14-cloudflare-for-hosting-only-deployed-from-github-actions).
- **Alternatives:** static only, with the design file as backup; the server as
  the core, with local as a cache; accounts.
- **Limit:** clearing site data removes the cookie too, and with it the way to
  the backup. The design file covers that case.
- **Why:** "the model is local cookie id backed session, ala skub. With a single
  draft saved on server, so it cannot be evicted. Then multi save is
  later/paid." And: "the server backing is a backup and local saving is the
  core."
  - Safari can delete storage written by page scripts after 7 days of Safari
    use without interaction with the site (WebKit tracking prevention).
    Server-set HttpOnly cookies aren't covered by that cap.
  - Cookies carry into a Home Screen install. IndexedDB doesn't. Confirm on the
    iOS versions we support.
  - So the backup survives both.
- **Media:** photos and other media are backed up too, stored on Cloudflare
  (R2). The backup holds the capped working copy, not the original, with a cap
  per draft. This is the first time anything people make leaves their device,
  and the app says so plainly.
- **Amended by [25](#25-uploaded-media-lives-7-days-on-the-server):** uploaded
  media is kept for 7 days.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  on hold until accounts.

## 16. A3 is the largest format, and a stretch case

- **Date:** 2026-12-26
- **Decision:** A3 is the largest format. It's a stretch case: smaller formats
  come first, and A3 must not drive the design.
- **Alternatives:** A3 as a full v1 format; nothing above A4.
- **Why:** "A3 is max, but a stretch case."
  - A3 at 300 dpi is 17.4 MP, over the long-quoted iPhone canvas cap of 16.7 MP
    (unconfirmed for current iOS). PDF export isn't affected; an A3 PNG may need
    a lower resolution.
  - Photo working copies sized for A4 come out at about 240 dpi on A3. That's
    acceptable for a stretch case.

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

## 18. Supported iPhones: iPhone 11 and iOS 26

- **Date:** 2026-12-26
- **Decision:** the oldest supported iPhone is the iPhone 11 (A13, 2019) on
  iOS 26. It's a fixed baseline, not a rolling one: it changes only by a new
  decision. It's the device the performance targets and spikes are measured on.
- **Alternatives:** iPhones up to 3 years old (today the iPhone 15); a rolling
  rule of 1 or 2 years past end of life.
- **Why:** "Let's do 1 year eol. But not a moving target." Applied today: iOS 27
  dropped no iPhones, and the last ones dropped (XS, XS Max, XR, at iOS 18) lost
  updates in September 2025. So the iPhone 11 on iOS 26 is the floor. It avoids
  setting the targets on a 2018 chip with 3 GB of memory.

## 19. Preliminary tech directions

- **Date:** 2026-12-26
- **Decision:** preliminary: these hold until the spikes report back.

1. **One display list for every output.** The engine emits plain data in page
   points: glyph runs with ids and positions, paths, images, gradients, and
   groups with clip, opacity and blend. Canvas preview, PNG, PDF and the test
   renderer consume it; nothing else draws. Only what canvas and PDF both do:
   the 16 shared blend modes, linear and radial gradients, clips, group opacity.
   No shadows, canvas `filter` (flagged in Safari), other Porter-Duff modes or
   conic gradients. Blur and the like are baked into a new image once. Hit boxes
   and the accessible element list are a second output. Prior art: Typst's
   frames feed its PDF exporter, which uses krilla.
2. **CSS-like layout, our own engine.** CSS's model and words: column start and
   span, gap tokens, collapsing margins, fill spacers like `flex: 1`, clusters
   like `flex-wrap`. Small, pure TypeScript. Real CSS is for the app's own UI.
3. **Text.** harfbuzzjs 1.6.4 (WASM and JS about 170 KB brotli) is the one
   shaper, in the app and in tests, in a worker, and in the first load. Outlines
   come from `glyphToPath`, drawn as cached `Path2D`, never `fillText`. The
   engine takes shaped words as data (advance, ink bounds, glyphs, and a pair
   adjustment for fonts that kern across spaces), so its tests need no fonts.
   Line breaking is our own: flicked breaks and balanced lines, no automatic
   hyphenation on display type. Left-to-right Latin only. No special cases for
   Å or other accented capitals: the leading per font and role covers them.
4. **Threads and drawing.** The engine is thread-agnostic and runs on the main
   thread for the flick loop. Workers shape, decode and sample images, and
   export PDF, over typed `postMessage`. The preview is Canvas 2D on the main
   thread. No cross-origin isolation, so WASM is single-threaded.
   - **Layer caching:** inactive layers are flattened into at most two bitmaps,
     below and above the active one (about 6 MB each on an iPhone 11). Layers
     above with a blend mode draw live. A cache redraws when its part of the
     display list changes, and is CSS-scaled during pinch, then redrawn sharp.
     Exports never use the caches.
5. **PDF.** krilla 0.8.2 in a worker, precached after first load so export works
   offline, built per [17](#17-the-pdf-wasm-is-built-locally-and-committed).
   Very likely compiles to wasm32; size unknown, guess 0.5-1.2 MB gzipped.
   Fallback if too big: pdf-writer and subsetter. Print v1 is home printer and
   copy shop: sRGB, a safe-margin guide of about 5 mm, no bleed or crop marks.
   Bleed, CMYK and spot colors later: store sizes in physical units and colors
   as palette roles.
6. **Photos.** On import: decode, turn upright, convert to sRGB, re-encode as
   JPEG (PNG only if transparent) at about 4000 px on the long side, and drop
   the original. Scrim sampling runs in a worker on a small copy, and its result
   is engine input. Warn under about 150 dpi at placed size.
7. **Storage on the device.** A single draft, not a library of posters. Saving
   several, on the device and the server, is later and paid. IndexedDB only, no
   OPFS. Stored documents are versioned and migrated vN to vN+1, with stored
   fixtures. A failed migration never overwrites, and code never writes over a
   newer document. The document is one immutable JSON object in a signal; undo
   is a stack of snapshots, one per gesture. Images are asset ids. Selection,
   phase and zoom live outside it. Backup per
   [15](#15-local-first-with-a-server-backup-of-one-draft). The design file is
   an extra backup. "Add to Home Screen" is never required.
8. **Offline.** A small hand-written service worker precaches every hashed
   asset, the fonts, HarfBuzz and krilla. No `skipWaiting()` while editing: an
   update takes over on next launch, or on a reload after autosave. Check for
   updates on `visibilitychange`. From skub: `ignoreVary: true`, and `persist()`
   only from the window.
9. **Input: as close to native as we can get.** Real input elements, the native
   share sheet (generate first, share on a second tap), file and photo pickers,
   and scrolling. Custom only for pinch, pan and two-finger undo, with pointer
   events and `touch-action: none`, no gesture library. Text is edited in a
   field docked above the keyboard, not over the glyphs. Inputs are 16 px or
   larger, hit areas 44 px.
10. **Fonts.** Curated open fonts, built at build time: pinned static TTF
    instances and a tuning JSON each. Coverage is broad Western (Latin and Latin
    Extended), checked in CI. No Hebrew, Arabic, CJK or other complex scripts.
    Fonts with a Reserved Font Name (such as Playfair Display) ship unmodified
    or not at all, since the OFL counts subsetting and pinning as modification.

- **Alternatives:**
  - Layout by browser CSS: needs a browser, and measures and rounds its own way.
  - The poster as DOM, with CSS layout and `contenteditable` text over the
    image: the most native editing, and much less code, but the PDF has to be
    rebuilt from the browser's layout and tests need a browser. Considered; the
    first prototype is built without CSS ("Let's build the first without css").
  - Taffy, CSS layout in WASM: too much machinery, and a JS-WASM hop per frame.
  - WebGL, WebGPU, CanvasKit or an OffscreenCanvas preview: not for now.
  - Comlink: a typed union is enough.
- **Why:** one shaper and one display list give one layout for preview, export
  and tests ([rule 6](rules.md#the-rules)). Our own engine keeps it pure and
  testable without a browser. It builds on [7](#7-plain-vite-and-preact) and
  [9](#9-wasm-not-html-in-canvas). "It's a good preliminary direction."
- **Spikes, in order.** Only the first could change the architecture.
  1. krilla in WASM on an iPhone 11: an offline A4 PDF from HarfBuzz output,
     with a variable font, a 12 MP JPEG, a gradient and a multiply blend. Text
     copies. Record gzipped size and time.
  2. Flicking a poster-size title holds 60 fps on an iPhone 11, with layer
     caching.
  3. Ten 48 MP HEIC imports don't reload the tab. A draft survives relaunch, in
     a tab and in a Home Screen install.
  4. One display list with every op type matches between canvas
     (@napi-rs/canvas) and PDF (rasterized with PDFium) within a set threshold.
     The font build fails on a font missing part of the Western set.
- **Amended by [20](#20-image-snapshots-and-pdf-comparison-in-playwright):**
  spike 4 compares in Playwright, not with @napi-rs/canvas. It picks the
  Playwright PDF snapshot plugin.
- **Amended by [21](#21-line-breaks-are-typed-flicking-is-a-bonus):**
  there are no flicked line breaks. Breaks are typed or set from the contextual
  menu. The engine stays on the main thread because typing and moving an
  element across the grid re-run layout every frame. Spike 2 is: typing into a
  poster-size title and moving it across grid columns hold 60 fps on an
  iPhone 11, with layer caching. Flicking is a bonus, not part of the spike.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  in v0.5 there's no backup on a server (item 7). Every export carries the
  design.

## 20. Image snapshots and PDF comparison in Playwright

- **Date:** 2026-12-26
- **Decision:** image snapshots and the PDF comparison run in Playwright in CI.
  - A handful of tests each build an actual poster through the app's UI, as a
    person would, and screenshot it. Between them they use every feature.
  - Later, seeded tests for depth and complex rendering: a seeded generator
    writes a design file, the test loads it with "open file", exports the PNG
    and PDF, and snapshots the exports.
  - No test-only pages, routes, flags, hooks or builds, and no Playwright
    component testing.
  - The export is the app's real one. The PDF and PNG are kept as CI artifacts.
  - The exported PDF is snapshotted with a Playwright PDF snapshot plugin, which
    renders its pages on the test side. It's checked against its own golden,
    and with a tolerance against the preview. Nothing is added to the app for
    it. Spike 4 picks the plugin.
  - Goldens are made, checked and updated only in Playwright's official pinned
    Docker image, in Chromium.
  - Playwright's HTML report is the snapshot review page. It's deployed with the
    branch preview, with the exported PDF and PNG. The examples themselves are
    reviewed in the app on the preview, on a phone.
  - Prefer dogfooding over dev-only tools.
  - Engine tests stay plain data under `bun test`.

  Amends [11](#11-three-test-layers-playwright-kept-thin) and
  [19](#19-preliminary-tech-directions).
- **Alternatives:** @napi-rs/canvas under `bun test` with PDFium and our own
  review page (the previous plan); a test-only page that draws display-list
  fixtures, built as a second entry; hosted visual tools.
- **Why:** "Why not use playwright ci for snapshots?" And: "the pdf part could
  be browser induced snapshots too. Or artifacts generated in app, then visually
  compared". And: "Would prefer dog fooding instead of dev only tools." The
  tests go through the app's real paths, and the report replaces a page we'd
  have to build. "We can also do seed based snapshots later. Handful of tests
  to test basic features. Then a couple of seeded complex ones to test loading
  data and complex rendering." And: "So the first handful is to use all
  features to build the actual posters. Then seeded for depth and complex
  interactions when drawing." And: "So the seeded ones are simple. Load this
  file, export image/pdf, snapshot." And: "A playwright pdf snapshot plugin is
  the solution."
- **Limit:** Linux Chromium draws differently from iOS Safari. The hand check on
  a real iPhone stays.

## 21. Line breaks are typed; flicking is a bonus

- **Date:** 2026-12-26
- **Decision:** manual line breaks are typed with the on-screen keyboard
  (return), or set from the contextual menu. No flicking words between lines.
  Balanced lines and auto-sizing stay as they are.
  - Flicking is for grid positioning and text flow direction. It isn't core:
    it's a bonus to explore, kept only if it works well. Everything it does is
    also in the contextual menu.

  Amends [19](#19-preliminary-tech-directions).
- **Alternatives:** flicking words between lines, the earlier idea.
- **Why:** "The whole flick is a bit misguided. Manual line break is just an on
  screen keyboard thing or contextual menu. The flicking is for grid positioning
  and text flow direction." And: "But it's not core, it's something to explore
  as a nice bonus if it works well."

## 22. Contextual menus, in four levels of control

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
    imprecise to drag. One icon set,
    one size, an editor colour no palette uses. No labels, menus or popovers on
    the poster: tapping + slides its suggestions into the selection slide.
    Column span is a stepper in the selection slide. All of it hides during
    pinch, drag and typing.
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
  - A focused state (such as editing text) steps everything else aside until
    done.
  - Few options, all good: about 3-5 per menu. Only valid next steps: the +
    shows only empty slots.
  - Every gesture has a visible button equivalent.
  - Menus are real DOM controls, so they're accessible and testable by role and
    label.
- **Alternatives:** global toolbars; everything in one bar at the bottom of the
  screen, the first suggestion; popovers only; drag handles for span on the
  poster (a bonus to explore, like flicking).
- **Why:** "How about contextual menus as a core design?" And: "We also have 4
  levels of control. Global (phase switch, preview, export), phase global, phase
  contextual side, phase contextual on selection (attach kicker with +)." And:
  "We need some hard upper limits on each, for space and kill your
  darlings/simplicity/complexity." And: "noone said they have to be all
  visible all the time. Phases can be dropdown, others can be progressive
  enhancement." And: "Everything on board clutters." And: "Perhaps move arrows
  too. As touch assist buttons." And: "Those are all preliminary numbers. Need
  to verify visually."
- **Risk:** discoverability. The global phase switch always shows where else
  you can go.

## 23. v0.5: images, grid-fitted scrims, export, a handful of fonts, all phases

- **Date:** 2026-12-26
- **Decision:** the first usable version, v0.5, has:
  - all phases;
  - images, with scrims that fit to the grid;
  - export;
  - a handful of fonts.
- **Systems one at a time.** The systems (type scale, spacing, grid per format,
  roles, palettes) are built one by one. Each needs its own investigation and
  product decisions when it's taken on, not before.
- **Alternatives:** a smaller v1 with typography and positioning only; deciding
  every system up front.
- **Why:** "V0.5 includes images, scrim fits to grid, export, handful of fonts,
  all phases. Systems are built one by one and need investigation and product
  decisions when taken on."

## 24. English only, Open Props

- **Date:** 2026-12-26
- **Decision:** the app's own text is in English only. Posters support the
  Western languages ([19](#19-preliminary-tech-directions)). The app's styling
  uses Open Props for its design tokens.
- **Alternatives:** translated app copy; Tailwind and Open Props, as in skub.
- **Why:** "English only, open props." The humour doesn't translate well.

## 25. Uploaded media lives 7 days on the server

- **Date:** 2026-12-26
- **Decision:** photos and other media in the server backup expire 7 days after
  upload. The text and layout of the draft stay. A draft restored after that
  comes back without its photos, and you add them again from your device.

  Amends [15](#15-local-first-with-a-server-backup-of-one-draft).
- **Alternatives:** keep media as long as the draft; no media on the server.
- **Why:** "Image upload is a 7 day ttl, since you presumably upload them from
  a device and have them there." It also caps storage cost and how long
  anyone's photos sit on our server.
- **Note:** an R2 lifecycle rule can expire objects by age, so no job of our
  own is needed. Still open: size and rate limits per session, a "delete my
  draft" button, and a short privacy notice.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  on hold until accounts.

## 26. Nobody can read an uploaded image, including us

- **Date:** 2026-12-26
- **Decision:** images are encrypted on the device before upload, with a key
  the server never receives.
  - The app makes a random AES-GCM key on first upload (Web Crypto) and keeps
    it non-extractable in IndexedDB.
  - The server stores only ciphertext. No server-side image processing, ever:
    resizing and scrim sampling already happen on the device.
  - Images only. The draft's text and layout stay readable by the server, so
    the backup still works when the device's storage is gone.
  - Uploads only through the app's own flow (signed session cookie, HttpOnly,
    SameSite=Strict, same-origin check, size and type checked). No public
    URLs. Nothing logs request bodies or cookies.
  - No session replay and no third-party scripts, since they'd see the images.
  - An account would give a longer TTL than 7 days. Accounts are out of scope.

  Amends [15](#15-local-first-with-a-server-backup-of-one-draft) and
  [25](#25-uploaded-media-lives-7-days-on-the-server).
- **Guarantee:** no stored image can be read by anyone but its device, and
  reading one would take a visible code change: the repo is public, and
  production deploys only from `main`.
- **Cost:** if the key is lost (Safari clears the site's storage, site data is
  cleared, or the app is installed to the Home Screen), the backed-up photos
  can't be read. The draft comes back without them, and you add them again
  from your device. Safari only clears storage after 7 days without the site,
  when the server copies have expired anyway.
- **Alternatives:** server-side encryption with a key from a server secret and
  the session id (the first version of this entry: the operator could
  decrypt); public or unguessable URLs; encrypting the draft text too (losing
  the key would lose the whole backup).
- **Why:** "Account gives you longer TTL, but out of scope. Image upload cannot
  be done outside app flow and cannot be read outside app. Stored encrypted to
  user id." And: "Goal: make sure I cannot read a single image at any time."
  And: "Which also rules out session replays kinda, lol."
- **Limit:** a web app's operator ships its code, so a deliberate change could
  copy an image before it's encrypted. No web app can rule that out. Rate
  limits per session stay on the open list.
- **Amended by [27](#27-local-only-for-v05-every-export-carries-the-design):**
  on hold until accounts.

## 27. Local only for v0.5; every export carries the design

- **Date:** 2026-12-26
- **Decision:** v0.5 is local only. The promise: "Your poster never leaves your
  device."
  - The draft lives only on the device: a single draft in IndexedDB. No server,
    no session cookie, no upload.
  - Cloudflare hosts static files only, as
    [first decided](#14-cloudflare-for-hosting-only-deployed-from-github-actions).
    No Worker, Durable Objects, R2 or signing key, no previews with data, no
    server e2e.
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

  Amends [10](#10-no-signup-a-donation-link),
  [12](#12-e2e-against-vite-preview-previews-for-phones),
  [14](#14-cloudflare-for-hosting-only-deployed-from-github-actions) and
  [19](#19-preliminary-tech-directions). Puts
  [15](#15-local-first-with-a-server-backup-of-one-draft),
  [25](#25-uploaded-media-lives-7-days-on-the-server) and
  [26](#26-nobody-can-read-an-uploaded-image-including-us) on hold until
  accounts: they're the plan for later, and accounts need end-to-end
  encryption.
- **Alternatives:** a server backup with a two-cookie key; a passkey-protected
  key; server-side encryption.
- **Why:** "Does chrome have a similar 'create a safe key on the users device'
  api? Also, maybe this is the whole reason local only is the way to go at
  first. Account would need encryption." And, on the embedded design: "I love
  the embedding. Genius backup strategy".
  - No browser offers a silent key, held by the device, that survives
    everything.
  - Web Crypto non-extractable keys live in IndexedDB, so they're lost with it.
  - Passkeys with PRF (Safari with iCloud Keychain from iOS 18.4, Chrome with
    Google Password Manager) need a Face ID, fingerprint or PIN prompt.
  - Chrome has no 7-day clearing and grants persistent storage, so eviction is
    mostly a Safari issue.
  - With accounts, the key can be tied to a passkey or the login.
- **Limits:**
  - Other apps may strip the attachment when they re-save a PDF, so it's a
    backup, not a guarantee.
  - IndexedDB doesn't carry into a Home Screen install (to confirm, see
    [15](#15-local-first-with-a-server-backup-of-one-draft)). The draft moves
    over by opening an export or a design file.

## 28. Design files open forever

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
  versioning." And: "All of these are great."

