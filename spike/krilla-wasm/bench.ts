// Sizes of the built wasm, and export times under Bun. Writes target/spike.pdf.
import { readFileSync, mkdirSync, writeFileSync } from "node:fs";
import { brotliCompressSync, constants, gzipSync } from "node:zlib";
import init, { Exporter } from "./web/pkg/krilla_wasm.js";
import { AXES, createShaper } from "./web/scene";

mkdirSync(new URL("./target", import.meta.url), { recursive: true });
const read = (path: string) => readFileSync(new URL(path, import.meta.url));

for (const path of process.argv.slice(2).concat("./web/pkg/krilla_wasm_bg.wasm")) {
  const file = read(path);
  const brotli = brotliCompressSync(file, {
    params: { [constants.BROTLI_PARAM_QUALITY]: 11 },
  });
  console.log(path, { raw: file.length, gzip9: gzipSync(file, { level: 9 }).length, brotli11: brotli.length });
}

await init({ module_or_path: read("./web/pkg/krilla_wasm_bg.wasm") });
const fontFile = read("./web/assets/anybody-variable.ttf");
const photo = read("./web/assets/photo.jpg");
const displayList = createShaper(fontFile.buffer.slice(fontFile.byteOffset, fontFile.byteOffset + fontFile.length));

const times: number[] = [];
let pdf = new Uint8Array();
for (let i = 0; i < 11; i++) {
  const start = performance.now();
  const exporter = new Exporter();
  for (const axes of AXES) exporter.add_font(fontFile, axes);
  exporter.add_jpeg(photo);
  pdf = exporter.export(JSON.stringify(displayList()));
  times.push(performance.now() - start);
  exporter.free();
}
console.log("first export ms", times[0].toFixed(0), "median ms", times.slice().sort((a, b) => a - b)[5].toFixed(0));
console.log("pdf bytes", pdf.length);
writeFileSync(new URL("./target/spike.pdf", import.meta.url), pdf);
