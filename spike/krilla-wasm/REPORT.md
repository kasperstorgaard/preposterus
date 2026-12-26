# Spike 1: krilla in WASM

## Answer

**Works on the dev machine. The iPhone 11 run is still to be done.**

krilla 0.8.2 (current on crates.io) compiles to `wasm32-unknown-unknown` with
no patches. One offline A4 PDF has HarfBuzz-shaped text in a variable font, a
4000x3000 JPEG, linear gradients (one with alpha) and a multiply group. Text
extracts exactly. No fallback is needed.

![The exported PDF](sample.png)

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

- JS glue: 11.7 KB raw, 3.1 KB gzipped.
- HarfBuzz WASM, for comparison: 444 KB raw, 181 KB gzipped.
- brotli numbers come from Node's zlib. There is no `brotli` binary here.

## Times

Linux desktop. Not an iPhone.

| Measure | Chromium | WebKit | Bun |
| --- | --- | --- | --- |
| WASM fetch and start (localhost) | 68-91 ms | 75 ms | - |
| First export, PDF only | 44-81 ms | 51-57 ms | about 35 ms, with shaping |
| Second export, PDF only | 7-11 ms | 15-17 ms | about 8 ms (median) |
| Shaping, first | 7-10 ms | 8-9 ms | - |

- WASM memory after export: 17.5 MB.
- PDF size: 3.1 MB, almost all the JPEG.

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
  poppler. Check `g`, `r` and `d` in iOS viewers.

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

- **Point 5:** krilla is confirmed, pending the iPhone. Size is 0.51 MB gzipped,
  at the low end of the guess. Note the features and `opt-level = "z"`.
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

- The iPhone 11.
- Transparent PNG photos. krilla decodes and recompresses those, so they are
  slower than JPEG.
- Embedded design files (decision 20), radial gradients, clips, group opacity,
  other blend modes.
- Acrobat, Apple viewers and printing.

## iPhone 11 steps

The built WASM is committed, so Rust is not needed.

1. On the computer, on the same Wi-Fi as the phone:

   ```sh
   cd spike/krilla-wasm
   bun install
   bun run build
   bun run preview
   ```

2. On the iPhone, open the `Network:` URL it prints (port 4173) in Safari. If it
   does not load, allow the port: `sudo ufw allow 4173/tcp`. Undo with
   `sudo ufw delete allow 4173/tcp`.
3. Wait for "Now turn on airplane mode". Note the four load lines.
4. Turn on airplane mode and check that Wi-Fi is off too. Do not reload.
5. Tap **Export**. The log must say `OFFLINE`. Note `shaping`, `PDF`,
   `tap to result` and `wasm memory`.
6. Tap **Export** again and note the same numbers.
7. Tap **Open PDF**. Check: heavy wide title, thin third line, no holes in
   letters, "Multiplied!" darkening the photo, the fade at the bottom of the
   photo, and the red to yellow band.
8. Long-press the title, copy, and paste into Notes. It must read
   `Ågård’s Office`. Try the red line too.
9. Go back, tap **Download PDF**, then open the file in Files and check again.

## Rebuilding and checking

- `./build.sh` rebuilds `web/pkg`.
- `bun bench.ts` prints sizes and Bun times, and writes `target/spike.pdf`.
- `bun run build && bun verify.ts` exports offline in Chromium and WebKit.
  WebKit needs system libraries (`bunx playwright install-deps webkit`).
