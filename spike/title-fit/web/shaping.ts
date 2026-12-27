// The two ways of shaping behind one call: (a) a worker round trip, (b) the main thread.
import fontUrl from "./assets/anybody-variable.ttf?url";
import type { ShapedText } from "../src/engine";
import type { Paths } from "../src/shaper";

export type Result = { shaped: ShapedText; paths: Paths; shapeMs: number; totalMs: number };
export type Mode = "worker" | "main";
export type Shape = (text: string) => Result | Promise<Result>;

export async function createShaping(mode: Mode, wordCache: boolean): Promise<{ shape: Shape; loadMs: number }> {
  const start = performance.now();

  if (mode === "main") {
    const [{ createShaper }, response] = await Promise.all([import("../src/shaper"), fetch(fontUrl)]);
    const shaper = createShaper(await response.arrayBuffer(), { wordCache });
    const shape: Shape = (text) => {
      const before = performance.now();
      const result = shaper.shapeText(text);
      const ms = performance.now() - before;
      return { ...result, shapeMs: ms, totalMs: ms };
    };
    return { shape, loadMs: performance.now() - start };
  }

  const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
  const waiting = new Map<number, (result: Result) => void>();
  let seq = 0;
  await new Promise<void>((resolve, reject) => {
    worker.onerror = (event) => reject(new Error(event.message || "worker failed to load"));
    worker.onmessage = ({ data }) => {
      if (data.type === "ready") return resolve();
      waiting.get(data.seq)!(data);
      waiting.delete(data.seq);
    };
    worker.postMessage({ type: "init", wordCache });
  });

  const shape: Shape = (text) =>
    new Promise((resolve) => {
      const before = performance.now();
      const id = ++seq;
      waiting.set(id, (result) => resolve({ ...result, totalMs: performance.now() - before }));
      worker.postMessage({ type: "shape", seq: id, text });
    });
  return { shape, loadMs: performance.now() - start };
}
