# Spike 1: krilla in WASM

## Answer

**Works, on the Pixel 6a and in Chromium and WebKit on the dev machine.**
There is no iPhone to test on
([decision 24](../decisions.md#24-measured-on-desktop-proxies-and-an-android-phone)).

krilla 0.8.2 (current on crates.io) compiles to `wasm32-unknown-unknown` with
no patches. One offline A4 PDF has HarfBuzz-shaped text in a variable font, a
4000x3000 JPEG, linear gradients (one with alpha) and a multiply group. Text
extracts exactly. No fallback is needed.

## Sizes

The krilla WASM, in bytes. The shipped build is `opt-level="z"` and
`wasm-opt -O3`.

| Build | Raw | gzip -9 | brotli 11 |
| --- | --- | --- | --- |
| `z`, before wasm-opt | 1,725,165 | 590,820 | 474,871 |
| **`z`, wasm-opt -O3 (shipped)** | **1,308,870** | **512,962** | **413,646** |
| `z`, wasm-opt -Oz | 1,291,800 | 513,311 | 414,649 |
| `s`, wasm-opt -O3 | 1,529,938 | 581,987 | 452,976 |
| `3`, before wasm-opt | 2,210,465 | 737,741 | 546,562 |
| `3`, wasm-opt -O3 | 1,931,722 | 703,121 | 519,734 |

- JS glue: 11.7 kB raw, 3.1 kB gzipped.
- HarfBuzz WASM, for comparison: 444 kB raw, 181 kB gzipped.
- The gzip tool behind the table wasn't recorded. GNU `gzip -9` gives 512,394
  bytes for the shipped build.
- brotli numbers come from Node's zlib. There is no `brotli` binary here.

## Pixel 6a, by hand

Chrome on Android, on a plain `http://` LAN address. Exported in airplane mode;
the page reported no connection.

| Measure | ms |
| --- | --- |
| Ready after load, with the 3 MB photo over Wi-Fi | 1268 |
| krilla WASM fetch and start | 186 |
| HarfBuzz load | 94 |
| Font setup | 28 |
| Shaping | 35 |
| PDF | 93 |
| Tap to result | 133 |

- WASM memory after export: 18.4 MB (280 pages), the same as on desktop. PDF
  size: 3.2 MB.
- The PDF opened in Chrome's viewer and rendered as on desktop, with no holes
  in `g`, `r` or `d`.
- Offline means loaded first, then airplane mode, no reload. There was no
  service worker, and the address was the laptop's, not a preview URL.
- The Android and Chrome versions weren't recorded.
- The title copied out as the source text.

## Times

The baseline is Playwright Chromium on a phone viewport (Pixel 5 profile), at a
CPU throttle that matches an A13. WebKit is checked for behaviour only.

### Throttle rate: 1 (none)

This machine is a Ryzen AI 9 HX 370 in the `power-saver` profile, capped at
2.0 GHz. As set up, it is slower than an A13. CDP cannot speed it up, so the
rate is 1 and the times lean slow.

| Benchmark, single-core | A13 | This machine | This / A13 |
| --- | --- | --- | --- |
| Speedometer 3.1 | 19.8 (iPhone 11 Pro) | 15.6 ± 1 (measured, headless Chromium 149) | 0.79 |
| Geekbench 6 | 1533, 1605 (iPhone 11) | about 1140 (estimate) | 0.73 |

- A13 Speedometer: one community run, browser and iOS version not stated.
  <https://kreier.github.io/benchmark/browserbench/>
- A13 Geekbench: two user uploads.
  <https://browser.geekbench.com/v6/cpu/18667392>,
  <https://browser.geekbench.com/v6/cpu/15522603>
- HX 370 Geekbench: about 2900 at full boost.
  <https://www.tomshardware.com/pc-components/cpus/ryzen-ai-9-hx-370-delivers-intel-beating-single-core-performance>.
  Scaled by clock, 2.0 of 5.1 GHz, to about 1140. That is a rough estimate.
- **The rate depends on the power profile.** At full boost it would be about
  1.85 (2900 / 1570). On another machine or a CI runner it differs again.
  Rates 2 and 4 are below to show the margin.

### Export in Chromium

7 runs, each in a new browser context. Median (min-max), in ms. Main thread:

| Measure | Rate 1 (baseline) | Rate 2 | Rate 4 |
| --- | --- | --- | --- |
| WASM compile | 4 (4-7) | 5 (5-6) | 8 (6-11) |
| WASM instantiate | 1 (1-1) | 2 (1-3) | 3 (3-4) |
| HarfBuzz load | 33 (30-36) | 42 (40-46) | 58 (54-64) |
| Cold export, with shaping | 55 (52-60) | 116 (103-123) | 229 (213-259) |
| Warm export, with shaping | 11 (10-12) | 22 (21-23) | 45 (43-48) |

The real app, export in its worker, rate 1:

| Measure | ms |
| --- | --- |
| Ready after load | 135 (118-145) |
| krilla WASM fetch and start | 63 (50-66) |
| Cold export, tap to result | 52 (50-63) |
| Warm export, tap to result | 13 (12-15) |

- **CDP CPU throttling does not reach Web Workers.** A busy loop at rate 4 took
  612 ms on the main thread and 166 ms in a worker. So the throttled numbers
  run the worker's steps on the main thread (`web/bench-main.ts`). Any speed
  test of worker code needs the same, or another throttle.
- WASM compiles off the main thread, so the throttle barely touches it.
- Files come from localhost. No network time is included.
- WASM memory after export: 18.4 MB.
- PDF size: 3.2 MB, almost all the JPEG.

### WebKit, iPhone 11 profile

Loads, exports offline and gives a PDF byte-identical to Chromium's.

## Checks

- `pdftotext` returns the four source lines exactly, with Å, å, Æ, ’, —, £ and
  the `ffi` and `fj` letters.
- The embedded JPEG is byte-identical to the input. krilla does not decode or
  re-encode it, so export time barely depends on megapixels.
- Outlines from HarfBuzz `glyphToPath`, drawn over the `pdftoppm` render, match
  (title and subtitle, checked by eye).
- The export ran with the browser offline, in Chromium and in WebKit, and on a
  plain `http://` LAN address (not a secure context).
- Chromium and WebKit produce byte-identical PDFs.

## Variable fonts

They work. No static instance is needed.

- `Font::new_variable(data, 0, &[(tag, value)])`. The subset is instanced and
  embedded as TrueType.
- Tested: Anybody (OFL) at `wght=900,wdth=135` and at its default, both in one
  PDF. They render differently, as they should.
- Both instances are named `Anybody-Thin`, after the default. The subset tags
  differ. Static instances with their own names would avoid this.
- The instanced outlines keep overlapping contours. They render correctly in
  poppler and in Chrome on the Pixel 6a.

## What had to change

Nothing in krilla or its dependencies.

- krilla: `default-features = false, features = ["raster-images"]`. This drops
  `simple-text` (rustybuzz), which HarfBuzz replaces. `rayon` and `comemo` are
  off by default. The default features also compile.
- `opt-level = "z"`.
- `strip = true` removes the section wasm-bindgen reads. `wasm-opt
  --strip-debug` strips instead.
- wasm-bindgen-cli must match the crate version (0.2.131). wasm-opt comes from
  the `binaryen` npm package.

## For decision 16

- **Point 5:** krilla is confirmed. Size is 0.51 MB gzipped, at the low end of
  the guess. Note the features and the release profile.
- **Point 1:** a glyph run needs more than ids and positions. It needs its source
  text and each glyph's cluster range, or text does not copy.
- **Point 3:** HarfBuzz clusters are UTF-16 indexes in JS. krilla wants UTF-8
  byte ranges. The binding's caller converts (`web/scene.ts`, left-to-right
  only).
- **Point 10:** static instances are not needed for the PDF's sake.

## For decision 17

It holds. The committed `web/pkg` is 1.3 MB, so each rebuild adds about that to
history. The spike has no source stamp, and it did not check that two machines
build the same bytes.

## Not tested

- An iPhone.
- Transparent PNG photos. krilla decodes and recompresses those, so they are
  slower than JPEG.
- Embedded design files (decision 20), radial gradients, clips, group opacity,
  other blend modes.
- Other Android viewers, Acrobat, Apple viewers and printing.

## Code

The binding, the test page and the scripts are under `spike/krilla-wasm/` at
commit
[`a547bc4`](https://github.com/kasperstorgaard/preposterus/tree/a547bc4/spike/krilla-wasm),
on the `spike-krilla-wasm` branch. The release profile is in its `Cargo.toml`.
