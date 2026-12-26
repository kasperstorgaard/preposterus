const $ = (id: string) => document.getElementById(id)!;
const button = $("export") as HTMLButtonElement;
const log = (line: string) => ($("log").textContent += `${line}\n`);
const ms = (value: number) => `${value.toFixed(0)} ms`;
const kb = (bytes: number) => `${(bytes / 1024).toFixed(0)} KB`;

const started = performance.now();
const worker = new Worker(new URL("./worker.ts", import.meta.url), { type: "module" });
let clicked = 0;
let url = "";

worker.onmessage = ({ data }) => {
  if (data.type === "ready") {
    log(`Ready ${ms(performance.now() - started)} after load`);
    log(`  krilla wasm fetch + start: ${ms(data.timings.krillaMs)}`);
    log(`  harfbuzz load: ${ms(data.timings.harfbuzzMs)}`);
    log(`  font setup: ${ms(data.timings.fontMs)}`);
    log(`  photo: ${kb(data.photoBytes)}`);
    log("Now turn on airplane mode, then tap Export.");
    button.disabled = false;
    return;
  }
  if (data.type === "error") {
    log(`ERROR ${data.message}`);
    button.disabled = false;
    return;
  }
  const total = performance.now() - clicked;
  URL.revokeObjectURL(url);
  const blob = new Blob([data.pdf], { type: "application/pdf" });
  url = URL.createObjectURL(blob);
  log(`\nExport (${navigator.onLine ? "online" : "OFFLINE"})`);
  log(`  shaping: ${ms(data.shapeMs)}`);
  log(`  PDF: ${ms(data.pdfMs)}`);
  log(`  tap to result: ${ms(total)}`);
  log(`  PDF size: ${kb(blob.size)}, wasm memory: ${kb(data.wasmMemory)}`);
  for (const id of ["open", "download"]) {
    ($(id) as HTMLAnchorElement).href = url;
    $(id).hidden = false;
  }
  button.disabled = false;
};
worker.onerror = (event) => log(`ERROR ${event.message || "worker failed to load"}`);

button.onclick = () => {
  button.disabled = true;
  clicked = performance.now();
  worker.postMessage("export");
};
