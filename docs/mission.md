# Mission

Preposterus is a mobile-first "InDesign light" for posters, flyers and invites.
Web based, typography first, not AI. It exists because AI posters and flyers are
insufferable.

## Product north star

Every feature is weighed against it; [rules](rules.md) are what every change is
held to; reasons live in [decisions](decisions.md).

- **Casual users, everywhere.** Broad on purpose, no niche.
- **Made from scratch.** Intuitive systems and small, satisfying decisions.
  Templates play a smaller part.
- **Decisions, not operations.** Effort goes into deciding and fine tuning.
- **Contextual, not global.** What you see is the next decisions for what you're
  doing.
- **Easy to look good,** so people can add their personal touches. Powerful but
  focused, and opinionated. Not a full design tool.
- **Ugly is allowed.** Ugly and humour are directions you can take, not things
  to prevent.
- **Short sessions.** 30 minutes at most.
- **Print and screen.** Both. Print is built first.
- **Mobile first.**
- **Offline first.** Works fully without a connection once loaded.
- **Your poster never leaves your device.** The promise in v0.5.
- **Very fast.**
- **Not AI.** It takes a base level of effort, and that should be fun. Friction
  is ok.
- **Free forever, 0 ads.**

### Theme and tone of voice

- Monty Python-esque, in the look as well as the words: wood type, cut-up
  public-domain engravings, pointing hands, deadpan officialdom.
- The spirit only: no Monty Python name, quotes, characters or artwork.
- Not for the very sophisticated, and the humour should hint at it.

## Goals

### Performance budgets

Numbers are set after a spike. Sizes are in kB of 1000 bytes, as Vite reports
them.

| Measure                      | Budget                              |
| ---------------------------- | ----------------------------------- |
| App JS, first load           | TBD                                 |
| WASM, first load: harfbuzzjs | TBD (about 170 KB brotli, measured) |
| WASM, lazy: krilla           | TBD                                 |
