import fontUrl from "./assets/anybody-variable.ttf?url";

export type Request = { type: "init"; wordCache: boolean } | { type: "shape"; seq: number; text: string };

let shaper: Promise<ReturnType<typeof import("../src/shaper").createShaper>>;

addEventListener("message", async ({ data }: MessageEvent<Request>) => {
  if (data.type === "init") {
    const start = performance.now();
    shaper = (async () => {
      const [{ createShaper }, response] = await Promise.all([import("../src/shaper"), fetch(fontUrl)]);
      return createShaper(await response.arrayBuffer(), { wordCache: data.wordCache });
    })();
    await shaper;
    postMessage({ type: "ready", loadMs: performance.now() - start });
    return;
  }
  const { shapeText } = await shaper;
  const start = performance.now();
  const result = shapeText(data.text);
  postMessage({ type: "shaped", seq: data.seq, shapeMs: performance.now() - start, ...result });
});
