// The worker's steps on the main thread, because CDP CPU throttling does not reach workers.
import fontUrl from "./assets/anybody-variable.ttf?url";
import photoUrl from "./assets/photo.jpg?url";
import wasmUrl from "./pkg/krilla_wasm_bg.wasm?url";
import init, { Exporter } from "./pkg/krilla_wasm.js";

const bytes = async (url: string) => (await fetch(url)).arrayBuffer();
const timed = async <T>(work: () => T | Promise<T>) => {
  const start = performance.now();
  const value = await work();
  return [value, performance.now() - start] as const;
};

async function run() {
  const wasm = await bytes(wasmUrl);
  const [module, compileMs] = await timed(() => WebAssembly.compile(wasm));
  const [, instantiateMs] = await timed(() => init({ module_or_path: module }));
  const [scene, harfbuzzMs] = await timed(() => import("./scene"));
  const font = await bytes(fontUrl);
  const photo = await bytes(photoUrl);
  const displayList = scene.createShaper(font);

  const exportOnce = () => {
    const list = JSON.stringify(displayList());
    const exporter = new Exporter();
    for (const axes of scene.AXES) exporter.add_font(new Uint8Array(font), axes);
    exporter.add_jpeg(new Uint8Array(photo));
    exporter.export(list);
    exporter.free();
  };
  const exports: number[] = [];
  for (let i = 0; i < 6; i++) exports.push((await timed(exportOnce))[1]);

  return { compileMs, instantiateMs, harfbuzzMs, coldMs: exports[0], warmMs: exports.slice(1).sort((a, b) => a - b)[2] };
}

Object.assign(window, { result: run() });
