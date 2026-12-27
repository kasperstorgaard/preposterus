// The pure layout engine: shaped words (font units) in, positioned glyph runs (page points) out.
// No fonts, no DOM.

export type ShapedGlyph = { id: number; x: number; y: number; cluster: number };
export type ShapedWord = {
  text: string;
  glyphs: ShapedGlyph[];
  advance: number;
  /** Ink bounds from the word's pen origin, y up. */
  inkLeft: number;
  inkRight: number;
  inkTop: number;
};
export type ShapedText = {
  /** One per typed line, each a list of words. */
  paragraphs: ShapedWord[][];
  space: { id: number; advance: number };
  upem: number;
};

export type GlyphRun = {
  /** Source text, so the PDF can carry it. Cluster ranges are UTF-16 indexes into it. */
  text: string;
  size: number;
  glyphs: { id: number; x: number; y: number; start: number; end: number }[];
};
export type Layout = {
  fits: boolean;
  size: number;
  /** The span and start used. Differ from the requested ones when a word needs more room. */
  span: number;
  start: number;
  runs: GlyphRun[];
  /** Ink width of each line, in points. */
  widths: number[];
  box: { x: number; y: number; w: number; h: number };
};

export const PAGE = { width: 595.276, height: 841.89 };
export const GRID = { columns: 12, margin: 36, gutter: 12 };
export const COLUMN = (PAGE.width - 2 * GRID.margin - (GRID.columns - 1) * GRID.gutter) / GRID.columns;
export const PITCH = COLUMN + GRID.gutter;
/** 8 steps, ratio 4:3, in points. */
export const SCALE = [24, 32, 43, 57, 76, 101, 135, 180];
export const LEADING = 0.95;
/** First baseline below the top margin, in em. Clears Å, so accents don't make the title jump. */
export const ASCENT = 0.91;
/** Room kept under the last baseline, in em. */
export const DESCENT = 0.25;
/** A title grows no taller than this, so longer text steps down instead of filling the page. */
export const MAX_HEIGHT = PAGE.height * 0.4;

export const columnX = (column: number) => GRID.margin + column * PITCH;
export const spanWidth = (span: number) => span * COLUMN + (span - 1) * GRID.gutter;
export const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

/** Pen advance and ink bounds of words[from..to) set on one line, in font units. */
function measure(words: ShapedWord[], from: number, to: number, space: number) {
  let pen = 0;
  let left = Infinity;
  let right = -Infinity;
  let top = 0;
  for (let i = from; i < to; i++) {
    const word = words[i]!;
    left = Math.min(left, pen + word.inkLeft);
    right = Math.max(right, pen + word.inkRight);
    top = Math.max(top, word.inkTop);
    pen += word.advance + space;
  }
  return from === to ? { left: 0, width: 0, top: 0 } : { left, width: right - left, top };
}

/**
 * Line starts for one typed line: the fewest lines that fit `max`, with widths as even as possible.
 * Null if a single word is wider than `max`.
 */
export function balance(words: ShapedWord[], space: number, max: number): number[] | null {
  const count = words.length;
  if (count === 0) return [0];
  // Greedy gives the fewest lines.
  let lines = 1;
  for (let from = 0, i = 0; i < count; i++) {
    if (measure(words, i, i + 1, space).width > max) return null;
    if (measure(words, from, i + 1, space).width > max) {
      from = i;
      lines++;
    }
  }
  if (lines === 1) return [0];

  // Best split of words[from..] into `left` lines: least sum of squared slack.
  const memo = new Map<number, { cost: number; starts: number[] }>();
  const solve = (from: number, left: number): { cost: number; starts: number[] } => {
    const key = from * (lines + 1) + left;
    let best = memo.get(key);
    if (best) return best;
    best = { cost: Infinity, starts: [] };
    for (let to = from + 1; to <= count - left + 1; to++) {
      if (left === 1 && to !== count) continue;
      const { width } = measure(words, from, to, space);
      if (width > max) {
        if (left === 1) continue;
        break;
      }
      const rest = left === 1 ? { cost: 0, starts: [] } : solve(to, left - 1);
      const cost = (max - width) ** 2 + rest.cost;
      if (cost < best.cost) best = { cost, starts: [from, ...rest.starts] };
    }
    memo.set(key, best);
    return best;
  };
  return solve(0, lines).starts;
}

type Line = { words: ShapedWord[]; from: number; to: number };

function wrap(text: ShapedText, max: number): Line[] | null {
  const lines: Line[] = [];
  for (const words of text.paragraphs) {
    const starts = balance(words, text.space.advance, max);
    if (!starts) return null;
    starts.forEach((from, i) => lines.push({ words, from, to: starts[i + 1] ?? words.length }));
  }
  return lines;
}

const height = (lines: number, size: number) => size * (ASCENT + (lines - 1) * LEADING + DESCENT);

/** The largest scale step that fits, widening the span only if no step does. */
function fit(text: ShapedText, requested: number) {
  const tall = PAGE.height - 2 * GRID.margin;
  for (let span = requested; span <= GRID.columns; span++) {
    const width = spanWidth(span);
    for (let step = SCALE.length - 1; step >= 0; step--) {
      const size = SCALE[step]!;
      const lines = wrap(text, (width / size) * text.upem);
      if (!lines) continue;
      // The smallest step may use the whole page before the span has to widen.
      if (height(lines.length, size) <= (step === 0 ? tall : MAX_HEIGHT)) {
        return { fits: true, size, span, lines };
      }
    }
  }
  return { fits: false, size: SCALE[0]!, span: GRID.columns, lines: [] as Line[] };
}

export function layout(text: ShapedText, requestedStart: number, requestedSpan: number): Layout {
  const { fits, size, span, lines } = fit(text, clamp(requestedSpan, 1, GRID.columns));
  const start = clamp(requestedStart, 0, GRID.columns - span);
  const scale = size / text.upem;
  const x = columnX(start);
  const space = text.space;

  let baseline = GRID.margin;
  const widths: number[] = [];
  const runs = lines.map(({ words, from, to }, index) => {
    const { left, width, top } = measure(words, from, to, space.advance);
    baseline += index === 0 ? Math.max(ASCENT, top / text.upem) * size : LEADING * size;
    widths.push(width * scale);

    const run: GlyphRun = { text: "", size, glyphs: [] };
    // Optical alignment: the ink, not the side bearing, sits on the column edge.
    let pen = x - left * scale;
    for (let i = from; i < to; i++) {
      const word = words[i]!;
      if (i > from) {
        const at = run.text.length;
        run.glyphs.push({ id: space.id, x: pen, y: baseline, start: at, end: at + 1 });
        run.text += " ";
        pen += space.advance * scale;
      }
      const offset = run.text.length;
      word.glyphs.forEach((g, n) => {
        const next = word.glyphs.slice(n + 1).find((other) => other.cluster !== g.cluster);
        run.glyphs.push({
          id: g.id,
          x: pen + g.x * scale,
          y: baseline - g.y * scale,
          start: offset + g.cluster,
          end: offset + (next?.cluster ?? word.text.length),
        });
      });
      run.text += word.text;
      pen += word.advance * scale;
    }
    return run;
  });

  const box = {
    x,
    y: GRID.margin,
    w: spanWidth(span),
    h: baseline + DESCENT * size - GRID.margin,
  };
  return { fits, size, span, start, runs, widths, box };
}
