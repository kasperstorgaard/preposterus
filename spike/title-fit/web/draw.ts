// Canvas 2D drawing: the photo layer, and the live title with its guides.
import { COLUMN, GRID, PAGE, columnX, type Layout } from "../src/engine";
import type { Paths } from "../src/shaper";

const outlines = new Map<number, Path2D>();
export function addOutlines(paths: Paths) {
  for (const [id, path] of paths) if (!outlines.has(id)) outlines.set(id, new Path2D(path));
}

/** The photo, cover-cropped to the page. */
export function drawPhoto(c: CanvasRenderingContext2D, photo: ImageBitmap) {
  const { width, height } = c.canvas;
  const scale = Math.max(width / photo.width, height / photo.height);
  const w = width / scale;
  const h = height / scale;
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(photo, (photo.width - w) / 2, (photo.height - h) / 2, w, h, 0, 0, width, height);
}

export function drawTitle(c: CanvasRenderingContext2D, layout: Layout, upem: number, dragging: boolean) {
  const px = c.canvas.width / PAGE.width;
  c.setTransform(px, 0, 0, px, 0, 0);

  c.fillStyle = dragging ? "rgb(0 163 255 / 0.22)" : "rgb(255 255 255 / 0.07)";
  for (let column = 0; column < GRID.columns; column++) {
    c.fillRect(columnX(column), GRID.margin, COLUMN, PAGE.height - 2 * GRID.margin);
  }

  const { box } = layout;
  c.strokeStyle = "#00a3ff";
  c.lineWidth = 1.5 / px;
  c.strokeRect(box.x, box.y, box.w, box.h);

  c.fillStyle = "#fff";
  for (const run of layout.runs) {
    const s = (run.size / upem) * px;
    for (const glyph of run.glyphs) {
      const outline = outlines.get(glyph.id);
      if (!outline) continue;
      // Outlines are in font units, y up.
      c.setTransform(s, 0, 0, -s, glyph.x * px, glyph.y * px);
      c.fill(outline);
    }
  }
}
