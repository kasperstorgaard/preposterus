// The test poster: shapes text with HarfBuzz and lays out an A4 display list in points.
import { Blob, Buffer, Face, Font, Variation, shape } from "harfbuzzjs";

export const A4 = { width: 595.276, height: 841.89 };

/** Index 0 is a non-default instance of the variable font, index 1 the default one. */
export const AXES = ["wght=900,wdth=135", ""];

export const LINES = [
  { text: "Ågård’s Office", font: 0, size: 46, x: 36, y: 90, color: [20, 20, 20] },
  { text: "Waffles, AVATAR & Æbleskiver — £5", font: 0, size: 19, x: 36, y: 128, color: [176, 36, 24] },
  { text: "Default instance for comparison: efficient fjord", font: 1, size: 18, x: 36, y: 158, color: [20, 20, 20] },
  { text: "Multiplied!", font: 0, size: 52, x: 60, y: 470, color: [240, 30, 140] },
];

const encoder = new TextEncoder();

export function createShaper(fontBytes: ArrayBuffer) {
  const face = new Face(new Blob(fontBytes));
  const fonts = AXES.map((axes) => {
    const font = new Font(face);
    if (axes) {
      font.setVariations(
        axes.split(",").map((pair) => {
          const [tag, value] = pair.split("=");
          return new Variation(tag, Number(value));
        }),
      );
    }
    return font;
  });

  function glyphRun(line: (typeof LINES)[number]) {
    const { text, font, size, x, y, color } = line;
    const buffer = new Buffer();
    buffer.addText(text);
    buffer.guessSegmentProperties();
    shape(fonts[font], buffer);
    const shaped = buffer.getGlyphInfosAndPositions();

    // HarfBuzz clusters are UTF-16 indexes; krilla wants UTF-8 byte ranges. LTR only.
    const starts = [...new Set(shaped.map((g) => g.cluster))].sort((a, b) => a - b);
    const byteAt = (index: number) => encoder.encode(text.slice(0, index)).length;
    const scale = size / face.upem;
    let pen = x;

    const glyphs = shaped.map((g) => {
      const end = starts[starts.indexOf(g.cluster) + 1] ?? text.length;
      const glyph = {
        id: g.codepoint,
        x: pen + g.xOffset! * scale,
        y: y - g.yOffset! * scale,
        advance: g.xAdvance! * scale,
        start: byteAt(g.cluster),
        end: byteAt(end),
      };
      pen += glyph.advance;
      return glyph;
    });

    return { type: "glyphs", font, size, y, color, text, glyphs };
  }

  return function displayList() {
    const [title, subtitle, comparison, blended] = LINES.map(glyphRun);
    const photo = { x: 36, y: 180, w: A4.width - 72, h: ((A4.width - 72) * 3) / 4 };

    return {
      ...A4,
      items: [
        title,
        subtitle,
        comparison,
        { type: "image", image: 0, ...photo },
        // A scrim: one color, opacity running from 0 to 0.85.
        {
          type: "gradient",
          x: photo.x,
          y: photo.y + photo.h / 2,
          w: photo.w,
          h: photo.h / 2,
          from: [0, photo.y + photo.h / 2],
          to: [0, photo.y + photo.h],
          stops: [
            { offset: 0, color: [0, 0, 0], opacity: 0 },
            { offset: 1, color: [0, 0, 0], opacity: 0.85 },
          ],
        },
        {
          type: "multiply",
          items: [
            { type: "rect", x: 320, y: 200, w: 180, h: 130, color: [255, 214, 0] },
            { type: "rect", x: 410, y: 260, w: 120, h: 130, color: [0, 190, 220] },
            blended,
          ],
        },
        // An opaque two-color gradient band.
        {
          type: "gradient",
          x: 36,
          y: photo.y + photo.h + 24,
          w: photo.w,
          h: 200,
          from: [36, 0],
          to: [36 + photo.w, 0],
          stops: [
            { offset: 0, color: [220, 50, 40], opacity: 1 },
            { offset: 1, color: [250, 200, 40], opacity: 1 },
          ],
        },
      ],
    };
  };
}
