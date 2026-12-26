# Preposterus

Mobile-first "InDesign light" for posters, flyers and invites. Web based, typography first, not AI.

Working name. Hobby project, stewing stage. Notes as of 2026-12-26, merged from three chats: the design brainstorm, the market check and the naming session.

**How to read this:** *Decided* is what the project owner said or settled. *Suggested* is Claude's input that has not been explicitly adopted.

## Contents

1. Goal and principles
2. Formats and templates
3. Element model
4. Layout and spacing
5. Type
6. Fonts and the font tuning tool
7. Color
8. Images and scrims
9. Interaction
10. Teaching
11. Tech
12. Saving, export and money
13. Market
14. Name and theme
15. First steps
16. Open questions
17. Appendix: original idea dump

## 1. Goal and principles

**Decided**

- Make it easy to look good, so people can put in their personal touches instead of making generic, oversaturated (elements, fonts, colors) slop.
- Reason to exist: AI posters and flyers are insufferable.
- Low hassle, 0 ads, free forever, opinionated. Powerful but focused.
- Not AI. A base level of effort is required, but it should be fun. Friction is ok.
- It has to be satisfying to use, and effort gives satisfaction.
- Tweaking should be easy.
- Preventing ugly is not a goal, quite the opposite. Ugly/humour is one direction you can take.
- Not a full design tool, and not Photoshop.
- Dogfooding throughout.
- For casual users everywhere. Broad on purpose, no niche.
- The humour should hint that this isn't meant for the very sophisticated. If you're creative you can make something pretty, but spending hours on a poster here is not the goal.
- A session should take 30 minutes at most.
- Print and screen both, and they aren't opposites. Build print first.
- Mobile first.
- Offline first: the app works fully without a connection once loaded.
- Effort goes into decisions and fine tuning, not into operations.
- The systems (grid, spacing, type scale, phases) should be intuitive.
- The core is making something from scratch with those systems and small, satisfying decisions. Templates play a smaller part (section 2).

**Suggested**

- One-line pitch: the tool brings the taste, you bring the personality.
- Fine tuning means stepping through good options (a weight, a scale step, a line break), not nudging a box 2 px, which is just work.
- Every visible option is a deliberate one, ugly ones included, so tweaking is picking a favourite. Few steps with big differences: five distinct weights beat a slider with 900 values.
- Put the most range where personality shows: words, line breaks, scale contrast, color.
- Filter for feature requests: does it give a better decision, or just another control? If just a control, no.
- Intuitive means you can guess what a tap will do before you make it, and the system never needs explaining first. The "why?" hints in section 10 are a bonus, not a manual.
- Out of scope for good: a per-element layers panel (most phases are layers, see section 9), pen tool, photo editing, multiple pages, manual type settings.
- Two tests:
  - **Floor:** does ugly read as a joke and not as broken? Overflowing text, clipped letters and unreadable contrast are broken; clashing fonts and loud colors on purpose are a joke.
  - **Ceiling:** do two people with the same text end up with clearly different posters?

## 2. Formats and templates

**Decided**

- Making something from scratch is the main path: intuitive systems and small, satisfying decisions.
- Templates are toned down. (Earlier they were the starting point, one per case.)
- Many output formats. Format is probably the one thing people always know up front.
- Probably stories too.
- A3 is the largest format, and a stretch case.
- Single page only.
- Grid setup is visible if you look.

**Suggested**

- Format is step zero: pick A4, A5, square or story, and you're on an empty grid in that shape.
- An empty page shouldn't feel blank: start with a title waiting for words, so the first decision is what it says. The + menu takes it from there.
- Templates become examples: a handful of finished posters to open, flip over to see how they work, and borrow from. Not the front door.
- Examples are data: grid + role slots + tokens. Content belongs to roles, so borrowing an example's layout keeps your own text.
- One variant per aspect class (portrait, square, tall, landscape). Changing format swaps the variant.
- Show examples with believable text ("Loppemarked, lørdag 10-15"), not wireframes. Cover the moods: loud, quiet, retro, typographic, ugly.
- Render example thumbnails with the real layout engine, which doubles as a visual regression test.
- Build the examples in the app itself on a phone. Hand-editing JSON to make one look good means the tool is missing something.
- Dropped along the way: a shuffle button (a slot machine, same feel as AI) and template voting (needs a backend).

## 3. Element model

**Decided**

- Semantic types with semantic defaults.
- The title *has* a kicker. Tied elements sit close by default.
- Detaching a tied element turns it into plain text type.
- A single click detaches from the layout.
- Text cluster: a sub-layout that is flex-like and spaced, with wrap and optional delimiters.

**Suggested: the model**

| Kind | Examples | Rule |
| --- | --- | --- |
| Anchors | title, date, place, body, price, cluster | Stand on their own |
| Satellites | kicker, lead, time, address, note | Exist only through an anchor, e.g. `title.kicker` |
| Plain text | anything without a role | No ties, in the flow or free |
| Spacers | fixed or fill | Can hold an image |

**Suggested: ties**

- One kicker and one lead per title. An orphan kicker can't exist.
- One level only, never groups inside groups.
- Satellites are sized relative to their anchor, so the lead follows when the title steps down.
- Moving or detaching a title takes its satellites along, and it stays a title.
- Deleting a title turns its satellites into plain text, so no text is lost.
- A lead can be narrower than its title, starting at the same column by default.

**Suggested: detach**

- Nothing jumps: keep size, weight, case and position. The flow closes the gap.
- Detached elements still snap to grid and margins. Only position is freed; type settings stay locked.
- Remember the old role and offer "Back to kicker" while the title exists.
- Plain text needs its own size control (up or down the scale). It is also the last text option in the + menu.

**Suggested: clusters**

- Covers festival line-ups, "24. DEC · KL. 19 · FORSAMLINGSHUSET", tags, sponsors and menus.
- Delimiter: none, `·`, `/`, `|`, `—` or a star. It disappears at line breaks.
- Items never break internally, unless one is wider than the whole span.
- Alignment left, centred or spaced, with a limit on how far spaced can stretch.
- Balanced lines by default.
- One type size, stepping down together. Single items can be pushed up a step for headliners.
- Input is one text field, one item per line.
- Flat: no nested clusters, text only.

## 4. Layout and spacing

**Decided**

- Print design best practice combined with web spacing and tokens.
- Margins collapse: the title applies a margin to the next element, which has its own top margin.
- No rows. Vertical position comes from margins, or from free position mode.
- Extra-long space comes from placeholders/spacers or free position, not from flicking text around.
- Spacers are vertical only. Horizontal is grid based.

**Suggested: grid**

- Columns decide x, flow decides y. Each element has a start column and a span, and type fits its span.
- Side by side without rows: an element sits below the nearest earlier element that shares any of its columns.
- Side-by-side text shares a first baseline, not a top edge.
- 6 columns in portrait; 8 or 12 in landscape, set by the format.
- Horizontal white space is just empty columns.

**Suggested: spacers**

- Fixed (S/M/L) or **fill**, which takes whatever is left. Fill replaces vertical alignment controls: above the text pushes it to the bottom, one on each side centres it.
- Always full width, so they split the page into bands.
- A spacer absorbs neighbouring margins, with the normal margin as its minimum.
- When text grows, fill shrinks first (down to a minimum), then type steps down. Fixed spacers never move.
- Visible only while editing, as a faint hatched block you tap to resize.

**Suggested: scale**

- Base the unit on the page's short side, so A3 and A5 keep the same proportions.
- 6-7 spacing steps on a ratio, with the outer page margin as one of them.

## 5. Type

**Decided**

- Typography heavy is the goal.
- Auto-sizing steps down to the next smaller scale step as text gets longer.
- Leading is probably fully automatic: pick a semantic type and you get the predefined leading.

**Suggested**

- Locked: leading, tracking, kerning, spacing between elements, the scale itself.
- Chosen: semantic type, font pairing, weight, color, line breaks, alignment.
- Set leading per type + font, tuned by hand. 8-10 fonts and about 5 types is 50 values at most.
- Keep a minimum gap between roles when stepping down, so the title never ends up subtitle sized.
- Set a floor. Below it, suggest a roomier layout or say "cut some text".
- Å: open the leading only when glyphs would actually collide, applied to the whole title. (Changed: no special cases for Å or other accents. The normal leading handles them, see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- Compensate for side bearings on large type, or big titles look indented.
- Without photos, type can lean on flat color, rules and blocks, oversized or cropped type, big numerals, and sparing paper grain or misregistration.

## 6. Fonts and the font tuning tool

**Decided**

- Open fonts only, with good pairings and overrides.
- Custom fonts could be ok if the user is asked to configure them.
- Likes the font tuning tool: used for the built-in fonts first, custom fonts later.

**Suggested**

- 8-10 excellent display fonts, judged at poster size, beat 100 decent ones.
- Tuning flow:
  1. The engine reads the font's metrics and proposes values.
  2. The user adjusts title leading, title tracking, body leading and weight mapping on real specimens.
  3. Specimens are deliberately nasty: accented capitals under a line with descenders, all caps, long words, a date, a price.
  4. Name it and save it.
- Check for æ, ø and å on import and say so upfront. (Changed: broad Western coverage instead, see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- Let a font be title only.
- When sharing designs, share the tuning and font name, never the font file, because of licences.
- Custom fonts come after v1, but the tuning format should exist from day one.

## 7. Color

**Decided**

- Still a to-do.

**Suggested**

- Roles, not colors: paper, ink, accent, maybe a second accent. Any palette then works on any poster.
- Think inks, like riso or screen print: 2-3 inks and a paper, where overlaps multiply into an extra color.
- Define which roles may sit on which, so contrast is checked once per palette instead of per poster.
- Give every palette a white paper variant. Bright RGB goes dull in print, and full backgrounds drain home printers.
- Swapping which color plays which role counts as the same palette.
- Palettes independent of layouts, with a sensible default to start from.

## 8. Images and scrims

**Decided**

- Images are light by design.
- Auto scrims behind text would be killer.
- Original idea for backgrounds: photos, gradients, scrims, blending and burn.

**Suggested**

- An image slot is a spacer with something in it.
- Auto scrim:
  1. Sample the worst areas behind the text, not the average.
  2. Try the cheapest fix first: flip text light/dark, nudge the crop, then add a scrim.
  3. Tint it from the photo's own dark tones, not pure black.
  4. Use only as much as the contrast target needs, with an eased gradient.
- Busy areas can pass on contrast and still be unreadable. Measure local detail too, and use blur or a solid panel.

## 9. Interaction

**Decided**

- Mobile first, with context-based menus because space is limited. (see [decisions 12](decisions.md#12-contextual-menus-in-four-levels-of-control))
- Work happens in phases (or modes). Most phases are also layers: the same thing. Known so far: the image phase/layer, the typography settings phase, the positioning phase for text, and more to come. This replaces the earlier three modes (layout, background, text).
- The grid and systems setup is a phase too, but not really a layer. It sets the rules the layers follow rather than painting anything.
- Pinch is probably reserved for zoom.
- Selecting an element opens a + for adjacent, semantically tied elements.

**Suggested: phases**

- Grid and systems setup comes first and sits under everything, like ruled paper. After it, a short, fixed stack of layers, ordered like the poster is painted: image/background, typography, positioning. You can jump to any phase at any time.
- In the other phases the grid is visible if you look (section 2) and shows while dragging a handle, but you can't select it.
- Each phase shows only its own controls. That is the context menu, so a phone screen never has to show everything at once.
- Being in a phase also says what a tap selects: in the image phase you can't grab text by accident.
- This isn't the layers panel ruled out in section 1. The phase stack is small and fixed, while a layers panel is per element and grows forever.

**Suggested: gestures**

| Gesture | Does |
| --- | --- |
| Pinch / two-finger drag | Zoom and pan, always |
| Tap | Select; context menu follows |
| Double tap | Edit text |
| Drag side handle | Change column span |
| Drag element | Reorder, or move freely if detached |
| Two-finger tap | Undo |

- Every gesture has a visible button equivalent.
- Line breaks get their own state: select the title, tap "Break", then flick words between lines while the type refits. (Changed: line breaks are typed with return or set from the contextual menu, see [decisions 11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus).)
- Emphasis: push a word or element up or down the scale.
- Everything is live on your own poster. No preview, no apply button.

**Suggested: the + menu**

- One + above and one below the selection, 2-3 suggestions each, showing only empty slots. Spacer is always last.
- Title: kicker, lead. Date: time, place. Place: address, directions. Body: subheading, list. Price: note.

**Suggested: phone details**

- Hit areas of about 44 px, with handles only on the selected element.
- Inset the poster from the screen edge to avoid the iOS back swipe.
- Show columns while dragging a handle, then fade them.
- Zooming out snaps back to the whole poster.
- Export should feel like a print coming off the press, not a download dialog.

**Suggested: accessibility**

- A real element list in the DOM, usable by keyboard and screen reader, parallel to the canvas. Plan it from the start.
- Contrast checks built into palettes.
- Possibly tagged PDFs with proper headings and reading order.

## 10. Teaching

**Decided**

- Ok to teach basic design as you go, but never as a requirement.

**Suggested**

- Explain at the moment a rule acts: a small "why?" that gives one sentence, or fades if ignored.
- Hold to compare with and without the rule on your own poster.
- Flip an example over to see why it works.
- When someone breaks a rule, say what it costs, once per design and never as a scold. Breaking rules on purpose is allowed.
- No scores, badges, streaks or mascot. (Written before the Monty Python theme, see section 14.)
- If a rule can't be explained in one sentence, it's taste. Taste belongs in the defaults (pairings, palettes, scales), rules in the engine.
- Write 15-20 rules as one-liners: engine spec, teaching content and product opinion in one list.

## 11. Tech

**Decided**

- Very fast, like Squoosh. Preferably local first and worker based.
- Offline first.
- JavaScript required, with a "sorry".
- WASM instead of HTML-in-Canvas.
- Avenues to explore: harfbuzzjs (text shaping) and krilla (Rust, PDF export).
- Open Props for inspiration.

**Suggested**

- **Layout engine:** TypeScript, a pure function in a worker. Takes document + tokens, returns positioned glyphs. WASM gains nothing here. (Changed: it runs on the main thread, see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- **Shaping:** harfbuzzjs, loaded early. Shape each word once per font and weight, then cache.
- **Preview:** glyph outlines cached as `Path2D`, filled on a normal canvas.
- **PDF:** krilla, kept off the first load but fetched in the background right after, so export works offline. Fed the same glyph positions. **Compiling it to WASM is unverified, so spike it early.**
- **DOM:** UI and text input only. Editing text inside a canvas on mobile is misery.
- **Offline:** a hand-written service worker that precaches every hashed asset, the fonts and both WASM files. Skub's came to 2.6 KB gz. Keep the previous build's assets so an open tab survives a deploy, and ask for persistent storage on first save. Skub's `docs/cloudflare-move/spikes/offline-sw.md` lists the gotchas.
- Skip CanvasKit: a whole graphics engine for a job native canvas already does.
- Flicking a word between lines only re-runs arithmetic, no reshaping, so it should be possible every frame. (Changed: no flicking words between lines, see [decisions 11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus).)
- Likely hard parts: PDF export (font embedding, bleed, CMYK, blend modes) and iOS memory limits with large photos.

**Why not HTML-in-Canvas:** when checked in December 2026 it was in Chrome only. No Safari means no iPhones. It would also leave line breaking to the browser and export only pixels.

## 12. Saving, export and money

**Decided**

- Hobby project, with donations as a stretch goal.
- Order of preference:
  1. No signup, plus a donation link.
  2. Possible later: signup is the paid point, about $3, preferably one-time, for saved posters and sync.
  3. Lowest priority: free signup with donations.
- ~~Exports are free, so losing locally saved work is rare and not worth designing around.~~ Superseded: the server backs up one draft, see the next point.
- Local saving is the core, and the server is a backup of one draft per anonymous session (a cookie id, no account). Saving several posters is later and paid (option 2). See [decision 22](decisions.md#22-later-with-accounts-design-files-backed-up-encrypted). (Changed: v0.5 is local only, and the server backup is on hold until accounts, see [decisions 20](decisions.md#20-local-only-for-v05-every-export-carries-the-design).)

**Suggested**

- "Free forever" is an architecture decision: static files, everything on the device, no uploads. Open source would make it credible.
- Ask for donations right after export: one line, easy to ignore, never blocking.
- Ask the browser for persistent storage. It's one line of code.
- Let people save a design as a file, and embed the design in the exported PDF so it can be reopened and edited. (Changed: decided, every export carries the design, see [decisions 20](decisions.md#20-local-only-for-v05-every-export-carries-the-design).)
- No cap on local saves. Only charge for what costs money, which is sync. (Changed: a single draft, on the device and the server, see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- If sync is one-time, cap storage per user.

## 13. Market

From a quick check on 2026-12-25. The tools were read about, not tried.

- **Canva** is the big competitor. It wins on breadth, as does Adobe Express.
- **neue-be** is closest on philosophy: 12-column grid, fixed type scale, set palettes, no account. Our take: desktop only for now, not super accessible, pretty though.
- **Flyer Maker** (GitHub) is closest on motive: event invites that don't look machine made.
- **Typorama** (iOS) proves the "type words, get typography" appeal. Reviewers dislike the randomness and lack of alignment control.

**Suggested**

- The pitch isn't unique, but the interaction model might be: semantic text, flicking line breaks, effort as the fun part, phone-first with proper print PDF. (Changed: flicking is for grid positioning and text flow direction, not line breaks, see [decisions 11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus).)
- Good as a hobby, weak as a business.
- "Not AI" and "0 ads" are reasons to like it, not to switch. Lead with "a good-looking poster from your phone in five minutes".
- Possible niche: Danish school, club and association events. They make posters repeatedly, and proper Æ/Ø/Å is an edge. (Overruled: the audience is broad on purpose, see section 1. Æ/Ø/Å still matters.) (Changed: broad Western coverage instead, see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- Cheapest test: make the same real event poster in neue-be, Flyer Maker and Canva on a phone.

## 14. Name and theme

**Decided**

- **Preposterus** is the favourite. Memorable, only has the misspelling issue.
- Preposterus only for now. Its theme is Monty Python-esque, in the look as well as the humour.
- **Snell** is parked as a possible serious twin, if one is ever needed.

**Background**

- *Preposterus* is the Latin behind "preposterous", with "poster" in the middle.
- Johann Snell printed the first book in Denmark (Odense, 1482). Sounds like *schnell*.

**Suggested**

- Let the logo explain the spelling: pre·POSTER·us. Redirect from "preposterous" if a domain ending is cheap.
- Look: wood type, public-domain engravings, pointing hands. Spirit: lost cats, garage sales, tear-off phone numbers. The export button says "Nail to door".
- Keep the humour in the app itself (copy, chrome, some of the examples), not forced onto every poster. Invites and notices still need to come out straight.
- Monty Python fits this well: Terry Gilliam built his animations from cut-up Victorian engravings, which are the same public-domain material. Go for the spirit (absurd copy, cut-out collage, deadpan officialdom) but not the property: no Monty Python name, sketch quotes, characters or Gilliam's own artwork. Those belong to Python (Monty) Pictures.

**Snell, if it ever happens**

- Same codebase, with its own theme tokens, examples and copy.
- Clean grid, one typeface, black ink. For invites, notices and events. The export button says "Print".
- Switching between them: "If you must." going to Snell, "Coward." going to Preposterus.

**Name checks so far**

Quick web searches only. Domains and trademarks have not been checked.

| Name | Found |
| --- | --- |
| Preposterus | No app or company found |
| Preposterous | Preposterous Media LLC, has a dog breed guide app |
| Posterus | No poster app found; close to Posterous, a blogging platform Twitter bought in 2012 and closed in 2013 |
| Snell | No design or print app found; Snell Roundhand is a typeface |
| Senefelder | No app found |
| Caxton | No app found |
| Tiro | Taken: AI meeting notes app, and an Icelandic speech company |
| Scribbli | No exact match, but close to Scribblify, Skribbl and Scribblyng |

Avoid Scribus (open-source desktop publishing), Gutenberg (WordPress editor) and Aldus (PageMaker).

Other names floated: Glutinator, Proscribo, Scribblius, Lacinia, Libellus, Invito, Rippus, Opslag, Charta.

## 15. First steps

**Decided**

- Not starting yet.
- Research print and web design first.

**Suggested**

1. Collect 20 posters you love. Note shared rules, layout archetypes and number of colors.
2. Write the 15-20 one-line rules.
3. First prototype: one title, one font, flick the line breaks, always fits perfectly. Needs only harfbuzzjs, one font and a canvas. If it isn't fun for five minutes, more templates won't save it. (Changed: line breaks are typed or set from the contextual menu, not flicked, see [decisions 11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus).)
4. Spike krilla compiled to WASM.
5. Build the font tuning tool.

Repo, not created yet:

```sh
gh repo create preposterus --private --add-readme
```

## 16. Open questions

- Print: home printer or print shop (bleed, CMYK)? (Preliminary answer: see [decisions 16](decisions.md#16-preliminary-tech-directions).)
- App copy: English only at first? The humour is hard to translate. Posters themselves support every language. (Changed: Western languages only, see [decisions 16](decisions.md#16-preliminary-tech-directions).) (Answered: English only, see [decisions 8](decisions.md#8-english-only-open-props).)
- Palette and colors: curated only, or custom too?
- Does the Monty Python theme fit with "no mascot"?
- What did neue-be get right that's worth stealing?
- Domain and trademark check for the name.
- Full list of phases: where do color and spacers live?
- Server backup guardrails: size and rate limits per session, a "delete my draft" button, a short privacy notice (photos of people are personal data under GDPR). (Partly answered: uploads only through the app, encrypted on the device, 7-day TTL; see [decisions 22](decisions.md#22-later-with-accounts-design-files-backed-up-encrypted).) (Changed: on hold with the server backup; v0.5 still has a short privacy notice, see [decisions 20](decisions.md#20-local-only-for-v05-every-export-carries-the-design).)
- The empty page: how does someone who doesn't know what to build get going, now that templates are toned down? How are the examples found and used?
- The app's own look: how the Monty Python theme shows in the interface, not just the posters.
- Desktop: how far it's supported (mouse, keyboard shortcuts).
- Where the public-domain engravings come from.
- Donations in v0.5 or later?

## 17. Appendix: original idea dump

The first message, lightly cleaned up for typos:

> Idea: mobile friendly InDesign light clone, because AI posters and flyers are insufferable.
>
> The best practice of print design, coupled with the concepts of web design with spacings and tokens. Probably needs to be canvas based, but could also be web. Maybe a mix.
>
> 3 modes:
>
> - Layout design with columns setup, amount of content wanted, empty/reserved areas.
> - Background design with photos, gradients, scrims and blending/burn.
> - Text content with auto sizing based on length of text, positioning with snap, flick/pinch to position on grid (no rows, that's margin based or free position mode).
>
> Fonts, font pairings, weights, all based on open fonts.
>
> Semantic defaults: title wraps leading and applies margin to next element. Next element has global top margin and they collapse.
>
> Context based menus, mobile first so we have limited space available.
>
> Goal: opinionated 0 ads one stop tool for posters, flyers, invites. Powerful but focused. A template per case, maybe localized, maybe user favorite based or vote based. But always a fast way to go custom.
>
> Approach: research literature and websites on good print design, web design. Use Open Props for inspo. Needs to be very very fast a la Squoosh. Preferably local first / worker based. JS required with a sorry, the things we are doing here need JS. Establish an opinionated size and spacing system. Some good font pairings with overrides.

Later messages changed four things here: flick/pinch positioning gave way to spacers and pinch-to-zoom, voting hasn't come up again, the three modes became phases (most of which are also layers), and templates were toned down in favour of making things from scratch. (Changed: flicking is for grid positioning and text flow direction, see [decisions 11](decisions.md#11-line-breaks-are-typed-flicking-is-a-bonus).)
