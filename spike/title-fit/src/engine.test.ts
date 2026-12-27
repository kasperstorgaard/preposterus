import { describe, expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { GRID, MAX_HEIGHT, PAGE, SCALE, balance, columnX, layout, spanWidth, type ShapedText } from "./engine";
import { createShaper } from "./shaper";

/** Every letter is 500 units wide and every space 250, at 1000 units per em. */
function fake(text: string): ShapedText {
  return {
    upem: 1000,
    space: { id: 0, advance: 250 },
    paragraphs: text.split("\n").map((line) =>
      line
        .split(" ")
        .filter(Boolean)
        .map((word) => ({
          text: word,
          glyphs: [...word].map((_, i) => ({ id: 1, x: i * 500, y: 0, cluster: i })),
          advance: word.length * 500,
          inkLeft: 0,
          inkRight: word.length * 500,
          inkTop: 700,
        })),
    ),
  };
}

describe("fit", () => {
  test("picks the largest step where the line fits the span", () => {
    // 4 letters are 2 em. In 12 columns (523 pt) that allows 180 pt.
    const wide = layout(fake("ABCD"), 0, 12);
    // In 6 columns (256 pt) it allows 101 pt, and 135 pt would overflow.
    const narrow = layout(fake("ABCD"), 0, 6);

    expect(wide.size).toBe(180);
    expect(narrow.size).toBe(101);
    expect(135 * 2).toBeGreaterThan(spanWidth(6));
  });

  test("steps down as text grows, and never grows taller than the limit", () => {
    const result = layout(fake("WAFF WAFF WAFF WAFF WAFF"), 0, 12);

    expect(result.size).toBe(101);
    expect(result.box.h).toBeLessThanOrEqual(MAX_HEIGHT);
  });

  test("widens the span, and moves left, for a word that fits no step", () => {
    // 20 letters are 10 em: 240 pt at the smallest step.
    const result = layout(fake("A".repeat(20)), 9, 3);

    expect(result.fits).toBe(true);
    expect(result.size).toBe(SCALE[0]!);
    expect(result.span).toBe(6);
    expect(result.start).toBe(6);
  });

  test("reports text that cannot fit the page", () => {
    const result = layout(fake("A".repeat(60)), 0, 12);

    expect(result.fits).toBe(false);
  });
});

describe("line breaks", () => {
  test("balances lines where greedy would not", () => {
    const [words] = fake("AAAA BB CC DDDDD").paragraphs;

    // 4500 units: greedy gives "AAAA BB" / "CC DDDDD"; 6000 gives "AAAA BB CC" / "DDDDD".
    const result = balance(words!, 250, 6000);

    expect(result).toEqual([0, 2]);
  });

  test("keeps typed breaks, including empty lines", () => {
    const result = layout(fake("A\n\nBBB CC"), 0, 12);

    expect(result.runs.map((run) => run.text)).toEqual(["A", "", "BBB CC"]);
  });
});

describe("with the real font", () => {
  const file = readFileSync(new URL("../web/assets/anybody-variable.ttf", import.meta.url));
  const shaper = createShaper(file.buffer.slice(file.byteOffset, file.byteOffset + file.length) as ArrayBuffer);
  const texts = [
    "Summer waffle party",
    "Ågård’s Office",
    "j\nfjord gypsy",
    "Come to the village fête, bring your own spoon and a chair",
    "THE\nANNUAL\nMEETING OF PEOPLE WHO OWN HATS",
    "Supercalifragilisticexpialidocious",
    "I",
  ];

  test("no line leaves its span or the page, at any span and start, and no larger step fits", () => {
    const problems: string[] = [];
    for (const text of texts) {
      const { shaped } = shaper.shapeText(text);
      for (let span = 1; span <= 12; span++) {
        for (let start = 0; start < 12; start++) {
          const result = layout(shaped, start, span);
          const at = `${JSON.stringify(text)} span ${span} start ${start}`;
          if (!result.fits) problems.push(`${at}: does not fit`);
          if (result.widths.some((w) => w > result.box.w + 1e-6)) problems.push(`${at}: line wider than span`);
          if (result.box.x < columnX(0) - 1e-6) problems.push(`${at}: left of the grid`);
          if (result.box.x + result.box.w > PAGE.width - GRID.margin + 1e-6) problems.push(`${at}: right of the grid`);
          if (result.box.y + result.box.h > PAGE.height - GRID.margin + 1e-6) problems.push(`${at}: too tall`);
          const larger = SCALE[SCALE.indexOf(result.size) + 1];
          if (!larger) continue;
          // The next step up must overflow in width or height.
          const max = (spanWidth(result.span) / larger) * shaped.upem;
          let lines = 0;
          const tooWide = shaped.paragraphs.some((words) => {
            const starts = balance(words, shaped.space.advance, max);
            lines += starts?.length ?? 0;
            return !starts;
          });
          if (!tooWide && larger * (0.91 + (lines - 1) * 0.95 + 0.25) <= MAX_HEIGHT) {
            problems.push(`${at}: ${larger} pt also fits`);
          }
        }
      }
    }

    expect(problems).toEqual([]);
  });
});
