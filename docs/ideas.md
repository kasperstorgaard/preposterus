# Ideas

idea (this file) → [decision](decisions.md) → work ([TODO.md](../TODO.md)) →
`spec.md` → PR

Nothing here is agreed. It is input for when a system is taken on
([decision 7](decisions.md#7-v05-images-grid-fitted-scrims-export-a-handful-of-fonts-all-phases)),
and each idea needs a decision first. Once decided, it is removed from this file.

## Not doing

Considered and rejected, or out of scope.

| Not doing | Why |
| --- | --- |
| Templates as the starting point | From scratch comes first ([3](decisions.md#3-from-scratch-first-templates-toned-down)) |
| Three modes: layout, background, text | Replaced by phases ([6](decisions.md#6-phases-instead-of-modes)) |
| Flicking words between lines | Breaks are typed ([11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus)) |
| Special cases for Å and other accents | The normal leading covers them ([16](decisions.md#16-preliminary-tech-directions)) |
| Layout by CSS or `contenteditable`, for the first build | Our own engine ([16](decisions.md#16-preliminary-tech-directions)) |
| Layout engine in a worker | Typing and moving re-run it every frame ([16](decisions.md#16-preliminary-tech-directions)) |
| Shaping in a worker | A keystroke paints later, for no gain ([26](decisions.md#26-shaping-runs-on-the-main-thread)) |
| Translated app copy | English only ([8](decisions.md#8-english-only-open-props)) |
| A library of saved posters in v0.5 | A single draft ([20](decisions.md#20-local-only-for-v05-every-export-carries-the-design)) |
| Server backup and encryption without accounts | The key is lost or the server sees it ([22](decisions.md#22-later-with-accounts-design-files-backed-up-encrypted)) |
| Photo editing | Not a full design tool, and not Photoshop ([mission](mission.md#product-north-star)) |
| Multiple pages | A design is a single page ([10](decisions.md#10-a3-is-the-largest-format-and-a-stretch-case)) |
| A Danish club niche | The audience is broad ([mission](mission.md#product-north-star)) |
| Snell as a twin, for now | Parked ([1](decisions.md#1-preposterus-only-snell-parked)) |

## Product

- Pitch: the tool brings the taste, you bring the personality.
- Put the most range where personality shows: words, line breaks, scale
  contrast, color.
- Test a feature request: does it give a better decision, or just another
  control? If just a control, no.
- Two tests:
  - **Floor:** ugly reads as a joke and not as broken. Overflowing text, clipped
    letters and unreadable contrast are broken. Clashing fonts and loud colors on
    purpose are a joke.
  - **Ceiling:** two people with the same text end up with clearly different
    posters.

## Formats and the empty page

- Format is step zero: pick A4, A5, square or story, and you're on an empty grid
  in that shape.
- An empty page shouldn't feel blank. Start with a title waiting for words, so
  the first decision is what it says. The + takes it from there.

## Element model

| Kind       | Examples                               | Rule                                         |
| ---------- | -------------------------------------- | -------------------------------------------- |
| Anchors    | title, date, place, body, price, cluster | Stand on their own                         |
| Satellites | kicker, lead, time, address, note      | Exist only through an anchor, `title.kicker` |
| Plain text | anything without a role                | No ties, in the flow or free                 |
| Spacers    | fixed or fill                          | Can hold an image                            |

### Ties

- One kicker and one lead per title. An orphan kicker can't exist.
- One level only, never groups inside groups.
- Satellites are sized relative to their anchor, so the lead follows when the
  title steps down.
- Moving or detaching a title takes its satellites along, and it stays a title.
- Deleting a title turns its satellites into plain text, so no text is lost.
- A lead can be narrower than its title, starting at the same column by default.

### Detach

- Nothing jumps: size, weight, case and position stay. The flow closes the gap.
- Detached elements still snap to grid and margins. Only position is freed. Type
  settings stay locked.
- Remember the old role and offer "Back to kicker" while the title exists.
- Plain text has its own size control, up or down the scale.

### Adding elements

- Suggestions per +: title gets kicker and lead, date gets time and place, place
  gets address and directions, body gets subheading and list, price gets note.
- Spacer is always last. Plain text is the last text option.

### Clusters

- Covers festival line-ups, "24. DEC · KL. 19 · FORSAMLINGSHUSET", tags,
  sponsors and menus.
- Delimiter: none, `·`, `/`, `|`, `—` or a star. It disappears at line breaks.
- Items never break internally, unless one is wider than the whole span.
- Alignment is left, centred or spaced, with a limit on how far spaced can
  stretch.
- One type size, stepping down together. Single items can be pushed up a step for
  headliners.
- Input is one text field, one item per line.
- Flat and text only: no nested clusters.

## Layout and spacing

### Grid

- Columns decide x, flow decides y. Type fits its column span.
- Side by side without rows: an element sits below the nearest earlier element
  that shares any of its columns.
- Side-by-side text shares a first baseline, not a top edge.
- 6 columns in portrait, 8 or 12 in landscape, set by the format.
- Horizontal white space is just empty columns.

### Spacers

- Fixed (S, M, L) or fill, which takes whatever is left. Fill replaces vertical
  alignment controls: one above the text pushes it to the bottom, one on each
  side centres it.
- Always full width, so they split the page into bands.
- A spacer absorbs neighbouring margins, with the normal margin as its minimum.
- When text grows, fill shrinks first, down to a minimum, then type steps down.
  Fixed spacers never move.
- Visible only while editing, as a faint hatched block.

### Scale

- Base the unit on the page's short side, so A3 and A5 keep the same
  proportions.
- 6-7 spacing steps on a ratio, with the outer page margin as one of them.

## Type

- Locked: leading, tracking, kerning, spacing between elements and the scale.
- Chosen: semantic type, font pairing, weight, color, line breaks and alignment.
- Few steps with big differences: five distinct weights beat 900 values.
- Leading is tuned by hand per type and font. 8-10 fonts and about 5 types is at
  most 50 values.
- Keep a minimum gap between roles when stepping down, so the title never ends up
  subtitle sized.
- Set a floor. Below it, suggest a roomier layout or say "cut some text".
- Compensate for side bearings on large type, or big titles look indented.
- Shape each word once per font and weight, then cache. Spike 2: the cache
  saves about 1 ms at the p95 on a slow CPU.

### From spike 2

Calls the [spike](spikes/2-title-fit.md) made to work at all. Each needs a
product decision.

- A title is at most 40% of the page high. Without a limit, the largest step
  that fits the width gives one huge word per line. Should it depend on the
  format or the role?
- A typed return forces a break, and each typed line is still balanced if it
  wraps. Or should typed breaks switch wrapping off?
- A word too long for its span steps down first, then widens the span. Text
  that fits no way is refused.
- Steps of 4:3, 24 to 180 pt. A keystroke can change the size by a third. Too
  coarse?
- The title moves across columns only. Should it move vertically?
- Move arrows sit under the outline. On its edges they covered letters.
- The span stepper shows when a long word widened the span (`4>6`).
- Anybody kerns across a space only before punctuation (`Y ,`, `r .`), so the
  spike left out the pair adjustment in
  [16](decisions.md#16-preliminary-tech-directions). Other fonts may need it.

## Fonts and the tuning tool

- Custom fonts come after v1, but the tuning format exists from day one.
- 8-10 excellent display fonts, judged at poster size, beat 100 decent ones.
- Tuning flow:
  1. The engine reads the font's metrics and proposes values.
  2. The user adjusts title leading, title tracking, body leading and weight
     mapping on real specimens.
  3. Specimens are deliberately nasty: accented capitals under a line with
     descenders, all caps, long words, a date, a price.
  4. Name it and save it.
- Let a font be title only.
- When sharing designs, share the tuning and font name, never the font file,
  because of licences.

## Color

- Roles, not colors: paper, ink, accent, maybe a second accent. Any palette then
  works on any poster.
- Think inks, like riso or screen print: 2-3 inks and a paper, where overlaps
  multiply into an extra color.
- Define which roles may sit on which, so contrast is checked once per palette
  instead of per poster.
- Give every palette a white paper variant. Bright RGB goes dull in print, and
  full backgrounds drain home printers.
- Swapping which color plays which role counts as the same palette.
- Palettes are independent of layouts, with a sensible default to start from.

## Images and scrims

- An image slot is a spacer with something in it.
- Auto scrim:
  1. Sample the worst areas behind the text, not the average.
  2. Try the cheapest fix first: flip text light or dark, nudge the crop, then
     add a scrim.
  3. Tint it from the photo's own dark tones, not pure black.
  4. Use only as much as the contrast target needs, with an eased gradient.
- Busy areas can pass on contrast and still be unreadable. Measure local detail
  too, and use blur or a solid panel.
- Without photos, type can lean on flat color, rules and blocks, oversized or
  cropped type, big numerals, and sparing paper grain or misregistration.

## Phases and gestures

- Grid and systems setup comes first and sits under everything, like ruled paper.
- Then a short, fixed stack of layers, ordered like the poster is painted:
  image or background, typography, positioning.
- In other phases the grid can't be selected.
- The phase says what a tap selects. In the image phase you can't grab text by
  accident.
- Double tap edits text.
- Dragging an element reorders it, or moves it freely if detached.
- Emphasis: push a word or element up or down the scale.
- Everything is live on your own poster. No apply button.
- Inset the poster from the screen edge to avoid the iOS back swipe.
- Show columns while dragging, then fade them.
- Zooming out snaps back to the whole poster.

## Teaching

- You can guess what a tap will do before you make it. The system never needs
  explaining first.
- Explain at the moment a rule acts: a small "why?" that gives one sentence, or
  fades if ignored.
- Hold to compare with and without the rule on your own poster.
- When someone breaks a rule, say what it costs, once per design and never as a
  scold.
- No scores, badges, streaks or mascot. This predates the theme.
- If a rule can't be explained in one sentence, it's taste. Taste belongs in the
  defaults (pairings, palettes, scales), rules in the engine.
- One list of design rules is the engine spec, the teaching content and the
  product opinion.

## Saving, export and money

- Export feels like a print coming off the press, not a download dialog.
- Possibly tagged PDFs with proper headings and reading order.
- Keep the previous build's assets, so an open tab survives a deploy. Skub's
  `docs/cloudflare-move/spikes/offline-sw.md` lists the offline gotchas.
- Open source would make "free forever" credible.
- Ask for donations right after export: one line, easy to ignore, never
  blocking.
- Only charge for what costs money, which is sync.
- If sync is paid once, cap storage per user.

## Examples

- A handful of finished posters to open, flip over to see how they work, and
  borrow from. Not the front door.
- Examples are data: grid, role slots and tokens. Content belongs to roles, so
  borrowing a layout keeps your own text.
- One variant per aspect class: portrait, square, tall and landscape. Changing
  format swaps the variant.
- Believable text ("Loppemarked, lørdag 10-15"), not wireframes. Cover the moods:
  loud, quiet, retro, typographic, ugly.
- Render thumbnails with the real layout engine, which doubles as a visual
  regression test.
- Build them in the app itself on a phone. Hand-editing JSON to make one look
  good means the tool is missing something.

## Theme and copy

- The logo explains the spelling: pre·POSTER·us. Redirect from "preposterous" if
  a domain ending is cheap.
- Spirit: lost cats, garage sales, tear-off phone numbers.
- The export button says "Nail to door".
- Keep the humour in the app (copy, chrome, some examples), not forced onto every
  poster. Invites and notices still need to come out straight.

## Open questions

- Palettes and colors: curated only, or custom too?
- What is the full list of phases, and where do color and spacers live?
- How does someone who doesn't know what to build get going? How are the
  examples found and used?
- How does the theme show in the app's own interface?
- Does the Monty Python theme fit with "no mascot"?
- How far is desktop supported: mouse, keyboard shortcuts?
- Where do the public-domain engravings come from?
- What did neue-be (12-column grid, fixed type scale, set palettes, no account)
  get right that's worth stealing?
- Domain and trademark check for the name.
- With accounts: what are the size and rate limits, is there a delete button, and
  what does the privacy notice say? See
  [decision 22](decisions.md#22-later-with-accounts-design-files-backed-up-encrypted).
