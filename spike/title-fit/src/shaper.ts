// HarfBuzz shaping, one word at a time. Runs the same in the worker and on the main thread.
import { Blob, Buffer, Face, Font, Variation, shape } from "harfbuzzjs";
import type { ShapedText, ShapedWord } from "./engine";

export type Paths = [id: number, path: string][];

export function createShaper(fontBytes: ArrayBuffer, { wordCache = true } = {}) {
  const face = new Face(new Blob(fontBytes));
  const font = new Font(face);
  font.setVariations([new Variation("wght", 900), new Variation("wdth", 100)]);

  const cache = new Map<string, ShapedWord>();
  const sent = new Set<number>();
  let paths: Paths = [];

  function glyphs(text: string) {
    const buffer = new Buffer();
    buffer.addText(text);
    buffer.guessSegmentProperties();
    shape(font, buffer);
    return buffer.getGlyphInfosAndPositions();
  }

  const [spaceGlyph] = glyphs(" ");
  const space = { id: spaceGlyph!.codepoint, advance: spaceGlyph!.xAdvance! };

  function shapeWord(text: string): ShapedWord {
    const cached = cache.get(text);
    if (cached) return cached;

    let pen = 0;
    let inkLeft = Infinity;
    let inkRight = -Infinity;
    let inkTop = 0;
    const shaped = glyphs(text).map((g) => {
      const id = g.codepoint;
      const x = pen + g.xOffset!;
      const y = g.yOffset!;
      const ink = font.glyphExtents(id);
      if (ink && ink.width) {
        inkLeft = Math.min(inkLeft, x + ink.xBearing);
        inkRight = Math.max(inkRight, x + ink.xBearing + ink.width);
        inkTop = Math.max(inkTop, y + ink.yBearing);
      }
      if (!sent.has(id)) {
        sent.add(id);
        paths.push([id, font.glyphToPath(id)]);
      }
      pen += g.xAdvance!;
      return { id, x, y, cluster: g.cluster };
    });

    const word = {
      text,
      glyphs: shaped,
      advance: pen,
      inkLeft: Math.min(inkLeft, pen),
      inkRight: Math.max(inkRight, 0),
      inkTop,
    };
    if (wordCache) {
      if (cache.size > 500) cache.clear();
      cache.set(text, word);
    }
    return word;
  }

  return {
    /** Shapes the text, and returns the outlines of glyphs not handed out before. */
    shapeText(text: string): { shaped: ShapedText; paths: Paths } {
      const paragraphs = text.split("\n").map((line) => line.split(/\s+/).filter(Boolean).map(shapeWord));
      const out = { shaped: { paragraphs, space, upem: face.upem }, paths };
      paths = [];
      return out;
    },
  };
}
