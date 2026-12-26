import fontUrl from "./assets/anybody-variable.ttf?url";
import photoUrl from "./assets/photo.jpg?url";
import wasmUrl from "./pkg/krilla_wasm_bg.wasm?url";
import init, { Exporter } from "./pkg/krilla_wasm.js";

const bytes = async (url: string) => {
  const response = await fetch(url);
  if (!response.ok) throw new Error(`${response.status} ${url}`);
  return response.arrayBuffer();
};

// Everything is fetched and held in memory here, so export needs no network.
async function load() {
  let t = performance.now();
  const wasm = await init({ module_or_path: await bytes(wasmUrl) });
  const krillaMs = performance.now() - t;

  t = performance.now();
  const { createShaper } = await import("./scene");
  const harfbuzzMs = performance.now() - t;

  const [font, photo] = await Promise.all([bytes(fontUrl), bytes(photoUrl)]);
  t = performance.now();
  const displayList = createShaper(font);
  const fontMs = performance.now() - t;

  const { AXES } = await import("./scene");
  return { wasm, displayList, AXES, font, photo, timings: { krillaMs, harfbuzzMs, fontMs } };
}

const ready = load();
ready.then(
  ({ timings, photo }) => postMessage({ type: "ready", timings, photoBytes: photo.byteLength }),
  (error) => postMessage({ type: "error", message: String(error) }),
);

addEventListener("message", async () => {
  try {
    const { wasm, displayList, AXES, font, photo } = await ready;
    let t = performance.now();
    const list = JSON.stringify(displayList());
    const shapeMs = performance.now() - t;

    t = performance.now();
    const exporter = new Exporter();
    for (const axes of AXES) exporter.add_font(new Uint8Array(font), axes);
    exporter.add_jpeg(new Uint8Array(photo));
    const pdf = exporter.export(list);
    const pdfMs = performance.now() - t;
    exporter.free();

    postMessage(
      { type: "pdf", pdf: pdf.buffer, shapeMs, pdfMs, wasmMemory: wasm.memory.buffer.byteLength },
      { transfer: [pdf.buffer] },
    );
  } catch (error) {
    postMessage({ type: "error", message: String(error) });
  }
});
