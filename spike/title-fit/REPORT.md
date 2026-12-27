# Spike 2: title fit and move

## Answer

**Yes in throttled Chromium. The Pixel 6a has not been tried yet.**

- The title fits at every span and start in the tests, with typed and balanced
  lines.
- With GPU raster, dragging keeps 60 fps at CPU rates 1, 2 and 4. No frame
  was late. Drag frame work at rate 4 is 4.5 ms at p95.
- **Shaping should move to the main thread.** It costs under 1 ms a keystroke
  even at rate 4. The worker puts the poster one frame behind the textarea.
- **Keep the layer cache.** It makes no difference with GPU raster, and it is
  the difference between 60 and 30 fps without it.
- "Fun for five minutes" is for a person to judge. See the steps below.

![Typed, moved and dragging, Chromium on a Pixel 5 profile](screens.jpg)

## What was built

An A4 page, a 12-column grid (36 pt margins, 12 pt gutters), one photo, one
title in Anybody (OFL) at `wght=900`.

| Part | Where |
| --- | --- |
| Layout: a pure function from shaped words to glyph runs | `src/engine.ts` |
| HarfBuzz, one word at a time, cached | `src/shaper.ts` |
| Worker and main-thread shaping behind one call | `web/shaping.ts` |
| Canvas 2D with cached `Path2D` outlines | `web/draw.ts` |
| Input, drag, arrows, stepper, cache and shaping toggles | `web/main.ts` |

## Times

### Throttle rate: 1 (none)

Ryzen AI 9 HX 370, `power-saver`, capped at 2.0 GHz. Speedometer 3.1 is 15.8
and 15.9 (two runs, headless Chromium 149), against the A13's 19.8.

### How it was measured

`measure.ts`: Playwright Chromium 149, Pixel 5 profile, 3 runs pooled per row.
The raw numbers are in `measure.json`.

- **Frame work:** from the start of the `requestAnimationFrame` callback to the
  first task after the frame is painted (a `MessageChannel` message). Layout is
  under 1 ms of it at p95.
- **Interval:** between `requestAnimationFrame` timestamps during a drag. Late
  means over 25 ms.
- **Latency:** from the input event's timestamp to that same task. It stops at
  the main thread's paint, not at the screen.
- **Typing:** 57 keys at 120 ms apart, with returns and backspaces.
- **Drag:** touch through CDP, span 4, across all 12 columns, four sweeps, one
  move per frame.
- **Span:** one tap at a time down to 1 and up to 12.
- **Two renderers.** GPU is this laptop's Radeon. CPU throttling does not slow
  it, so it is likely faster than a phone's. Software raster is the stress
  case. A phone should fall between them, which is a guess until the Pixel run.

### GPU raster

Median / p95 in ms. "Moves" is painted drag moves per browser frame: 1 is 60
fps.

| Rate | Shaping | Cache | Drag work | Typing work | Span work | Drag interval | Late | Moves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | worker | on | 0.8 / 1.7 | 0.7 / 1.7 | 2.2 / 2.6 | 16.7 / 16.7 | 0 | 0.99 |
| 1 | worker | off | 0.6 / 1.6 | 0.7 / 1.7 | 2.0 / 2.4 | 16.7 / 16.8 | 0 | 0.99 |
| 1 | main | on | 0.8 / 1.8 | 1.5 / 2.4 | 2.2 / 2.8 | 16.7 / 16.8 | 0 | 0.99 |
| 1 | main | off | 0.6 / 1.6 | 1.4 / 2.1 | 1.9 / 2.4 | 16.7 / 16.7 | 0 | 0.99 |
| 2 | worker | on | 0.8 / 2.3 | 0.9 / 2.2 | 2.9 / 3.6 | 16.7 / 16.7 | 0 | 0.99 |
| 2 | worker | off | 0.8 / 2.4 | 0.9 / 2.5 | 2.9 / 3.6 | 16.7 / 16.7 | 0 | 0.98 |
| 2 | main | on | 0.8 / 2.2 | 2.4 / 3.9 | 2.7 / 3.5 | 16.7 / 16.7 | 0 | 0.99 |
| 2 | main | off | 0.8 / 2.5 | 2.4 / 3.9 | 3.0 / 3.5 | 16.7 / 16.8 | 0 | 0.98 |
| 4 | worker | on | 1.3 / 4.5 | 1.8 / 4.7 | 5.7 / 7.3 | 16.7 / 16.8 | 0 | 0.98 |
| 4 | worker | off | 1.6 / 4.6 | 2.0 / 4.8 | 5.8 / 7.1 | 16.7 / 16.7 | 0 | 0.98 |
| 4 | main | on | 1.5 / 4.5 | 4.7 / 7.6 | 5.0 / 6.7 | 16.7 / 16.7 | 0 | 0.99 |
| 4 | main | off | 1.6 / 4.6 | 4.6 / 7.0 | 5.9 / 7.7 | 16.7 / 16.8 | 0 | 0.98 |

Typing work is higher with main-thread shaping because the same frame also
paints the textarea.

### Software raster

| Rate | Shaping | Cache | Drag work | Typing work | Span work | Drag interval | Late | Moves |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | worker | on | 4.1 / 5.3 | 3.7 / 5.8 | 5.1 / 6.1 | 16.7 / 16.7 | 0 | 0.99 |
| 1 | worker | off | 8.8 / 10.7 | 10.9 / 13.2 | 12.3 / 13.1 | 16.7 / 16.7 | 0 | 0.99 |
| 1 | main | on | 3.4 / 4.4 | 4.8 / 6.4 | 4.7 / 6.1 | 16.7 / 16.8 | 0 | 0.99 |
| 1 | main | off | 8.7 / 10.6 | 12.0 / 15.5 | 12.5 / 15.2 | 16.7 / 16.7 | 0 | 0.99 |
| 2 | worker | on | 5.6 / 7.8 | 6.8 / 9.1 | 8.2 / 9.4 | 16.7 / 16.7 | 0 | 0.99 |
| 2 | worker | off | 19.9 / 23.6 | 20.9 / 23.1 | 22.4 / 27.9 | 16.7 / 16.8 | 3 | **0.52** |
| 2 | main | on | 5.6 / 7.7 | 8.2 / 10.6 | 8.2 / 9.3 | 16.7 / 16.8 | 0 | 0.98 |
| 2 | main | off | 20.2 / 23.0 | 22.2 / 24.6 | 22.5 / 27.6 | 16.7 / 16.8 | 2 | **0.52** |
| 4 | worker | on | 11.5 / 15.9 | 13.2 / 18.0 | 16.6 / 19.0 | 16.7 / 16.7 | 0 | 0.93 |
| 4 | worker | off | 40.0 / 48.8 | 41.6 / 46.1 | 45.3 / 46.6 | 33.3 / 49.9 | 726 | **0.58** |
| 4 | main | on | 11.3 / 16.0 | 16.9 / 21.8 | 16.8 / 19.9 | 16.7 / 16.7 | 0 | 0.94 |
| 4 | main | off | 40.0 / 45.9 | 44.9 / 50.6 | 46.0 / 49.7 | 33.3 / 49.9 | 726 | **0.59** |

At rate 2 without the cache, the interval still reads 16.7 ms, but each move
took two browser frames. Read the last column, not the interval.

### Keystroke to painted frame

Median / p95 in ms, cache on unless said.

| Raster | Rate | Worker | Main | Worker, cache off | Main, cache off |
| --- | --- | --- | --- | --- | --- |
| GPU | 1 | 11.4 / 21.3 | 2.3 / 4.6 | 10.8 / 19.8 | 2.1 / 5.7 |
| GPU | 2 | 13.0 / 22.9 | 3.5 / 14.8 | 12.3 / 22.1 | 3.4 / 10.2 |
| GPU | 4 | 15.8 / 23.6 | 7.1 / 11.1 | 15.7 / 24.2 | 6.6 / 13.5 |
| Software | 1 | 16.5 / 24.2 | 5.7 / 14.3 | 23.8 / 33.2 | 12.7 / 17.5 |
| Software | 2 | 19.8 / 31.6 | 9.4 / 18.0 | 34.7 / 50.1 | 23.6 / 33.1 |
| Software | 4 | 31.1 / 41.5 | 19.3 / 27.1 | 58.3 / 69.0 | 47.4 / 57.7 |

A span tap paints in 15-18 ms (median) with GPU raster.

A drag move paints about 31 ms after its event in every setup. About 30 ms of
that is before the app's handler runs. The likely cause is how Chromium queues
a CDP-sent touch, which is not proven.
From the handler to paint is 0.9 ms at rate 1 and 1.7 ms at rate 4 (GPU).

### Cost of a whole frame

Vsync off, so the interval between frames includes raster. Median / p95 in ms.

| Raster | Cache | Rate 1 | Rate 2 | Rate 4 |
| --- | --- | --- | --- | --- |
| GPU | on | 0.3 / 0.4 | 0.5 / 0.9 | 0.8 / 1.5 |
| GPU | off | 0.2 / 0.4 | 0.5 / 0.9 | 0.8 / 1.5 |
| Software | on | 1.5 / 2.0 | 3.7 / 5.6 | 8.7 / 11.8 |
| Software | off | 7.9 / 8.2 | 17.4 / 18.6 | 39.5 / 42.0 |

## Shaping: worker or main thread

**Main thread. Decision 16.3 should change.**

| Rate | Shaping a keystroke, main, median / p95 (max) | Without the word cache | Worker round trip |
| --- | --- | --- | --- |
| 1 | 0.2 / 0.5 (0.7) | 0.5 / 0.9 | 1.1 / 8.3 |
| 2 | 0.4 / 0.9 (1.3) | 0.6 / 1.3 | 1.7 / 5.1 |
| 4 | 0.8 / 1.9 (2.7) | 1.5 / 3.0 | 3.7 / 7.9 |

- **The worker costs a frame, not the round trip.** The likely reason: the
  textarea paints the keystroke in one frame, the reply arrives after it, and
  the poster follows in the next. On the main thread both change in the same frame.
- The difference is about 9 ms. It may not be visible.
- CPU throttling does not reach workers, so the worker rows above rate 1 are
  optimistic. It still loses.
- The main thread is also simpler: no asynchronous state, no reply to discard,
  and text that cannot fit is refused at once.
- Ready after load was 111 ms on the main thread and 150 ms with the worker
  (rate 1, photo from localhost).
- The word cache helps by under 1 ms. Keep it or drop it.
- Scrim sampling, photo decoding and PDF export still belong in workers.

## Layer caching

**Keep it (decision 16.4 holds).** Only the photo layer was tested.

- With GPU raster it changes nothing measurable.
- With software raster the 4000x3000 photo is rescaled every frame: 40 ms a
  frame at rate 4 against 9 ms.
- It is a few lines. It covers devices and states where the canvas is not
  accelerated.

The canvas is 1037x1466 on the Pixel 5 profile, about 6 MB, as decision 16.4
guessed.

## Size

| File | Raw | gzip |
| --- | --- | --- |
| HarfBuzz WASM | 444.4 kB | 182.9 kB |
| HarfBuzz JS with the shaper | 33.2 kB | 9.4 kB |
| App JS | 9.6 kB | 4.4 kB |
| Font (variable) | 201.4 kB | not measured |

## Checks

- `bun test ./src`, 7 tests. With the real font, seven titles at every span and
  start: no line is wider than its span, nothing leaves the grid or the page,
  and the next step up would not fit. With a fake font: the largest step is
  chosen, balanced beats greedy, typed breaks stay, a long word widens the
  span.
- `behaviour.ts`: Chromium (Pixel 5) and WebKit 26.5 (iPhone 11), both shaping
  modes. Typing, returns, stepper, arrows, mouse drag, cache toggle and
  refusal behave the same.
- Headless WebKit runs `requestAnimationFrame` at 30 Hz even on a blank page.
  It says nothing about speed.
- WebKit warns that it ignores `interactive-widget`. The app sizes itself from
  `visualViewport` for iOS. That was not tried with a real keyboard.
- Resizing the window four times left no blank frame. This stands in for the
  keyboard opening.

## Pixel 6a, by hand

On the laptop, on the same Wi-Fi as the phone:

```sh
cd <this worktree>/spike/title-fit
bun install && bun run build && bun run preview
```

Open `http://192.168.2.89:4174/` on the Pixel (check the "Network" line that
Vite prints). The port is 4174, because spike 1's preview may still hold 4173.

1. **Type.** Clear the field and type `Summer waffle party`. Watch the size
   step down. Press return and type `bring your own spoon`. Backspace it all.
2. **Push it.** Try `Ågård’s`, then `Supercalifragilisticexpialidocious` at a
   small span, then several returns.
3. **Drag** the title sideways. Then tap the arrows under it. Then − and +.
4. **Read the numbers.** After a drag, the grey line shows the frame interval.
   Good is `median 16.7`, `late 0`.
5. **Cache.** Tap `Cache: on` to turn it off, drag again, compare. Turn it back
   on.
6. **Shaping.** Type a sentence of 40 keys or more, then tap the poster: the
   grey line shows key-to-paint. Tap `Shape: worker` to switch to `main`, type
   another, compare. Can you see or feel a difference?
7. **Play for five minutes.** Judge: is it fun? Does the size jumping between
   steps feel good or twitchy? Do the line breaks do what you meant? Is the
   poster big enough with the keyboard open? Do you miss moving it up and down?

## What had to change

Nothing in HarfBuzz or Vite. Design calls made where the brief and the
decisions were silent:

- **A title is at most 40% of the page high.** Without a limit, "the largest
  step that fits the width" makes every title huge, one word to a line.
- **Typed breaks and balancing work together.** A return forces a break. Each
  typed line is balanced on its own if it wraps, as CSS does with `pre-line`
  and `balance`.
- **Balanced means** the fewest lines at that step, as even as possible.
- **A word too long for its span** first steps down. At the smallest step the
  span widens (the stepper shows `4>6`). Text that fits no way is refused.
- **Steps:** 24, 32, 43, 57, 76, 101, 135, 180 pt (ratio 4:3).
- **The first baseline is fixed** at 0.91 em below the top margin, so typing Å
  does not make the title jump. Lines align by their ink.
- **The arrows sit under the outline.** On its edges they covered letters.
- **A resize redraws at once.** Redrawing on the next frame showed one blank
  frame.

## For the decisions

- **11:** add a maximum title height (or a maximum number of lines) to
  auto-size. Say that balancing applies within each typed line, and what
  happens to a word wider than its span.
- **12:** "move arrows" need a place. Under the outline worked. The stepper has
  to show when the span was widened.
- **16.3:** shape on the main thread, not in a worker.
- **16.3:** Anybody kerns across a space only before punctuation (`Y ,`,
  `r .`). The pair adjustment was left out. Other fonts may need it.
- **16.4:** holds for one layer under the title. Layers above, and blend modes,
  were not tried.

## Open questions

- Is 40% the right limit, and should it depend on the format or the role?
- Should a typed line be allowed to wrap, or should typed breaks switch
  wrapping off for the whole title?
- Should the title move vertically? It only moves across columns here.
- Are 4:3 steps too coarse? A keystroke can change the size by a third.

## Not tested

- The Pixel 6a, and any real keyboard.
- An iPhone.
- More than one title, more than one layer above the photo, pinch and pan.
- Scrims, blend modes and PNG or PDF export of this layout.
