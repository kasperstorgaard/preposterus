// Export and WASM load times in Chromium on a phone viewport, at several CPU throttle rates.
// `bun run build && bun throttle.ts`. Speedometer is separate: see REPORT.md.
import { chromium, devices, type Page } from "playwright";
import { build, preview } from "vite";

const RUNS = 7;
const root = new URL("./web", import.meta.url).pathname;
const outDir = new URL("./target/bench", import.meta.url).pathname;
const configFile = `${root}/vite.config.ts`;

await build({ root, configFile, logLevel: "error", build: { outDir, emptyOutDir: true, rollupOptions: { input: `${root}/bench.html` } } });
const app = await preview({ root, configFile, preview: { port: 4317, strictPort: true } });
const bench = await preview({ root, configFile, build: { outDir }, preview: { port: 4318, strictPort: true } });
const browser = await chromium.launch();

// A new context each run, so nothing is cached.
async function runs<T>(url: string, rate: number, measure: (page: Page) => Promise<T>) {
  const results: T[] = [];
  for (let i = 0; i < RUNS; i++) {
    const context = await browser.newContext({ ...devices["Pixel 5"] });
    const page = await context.newPage();
    const cdp = await context.newCDPSession(page);
    await cdp.send("Emulation.setCPUThrottlingRate", { rate });
    await page.goto(url);
    results.push(await measure(page));
    await context.close();
  }
  return results;
}

function summary(rows: Record<string, number>[]) {
  return Object.fromEntries(
    Object.keys(rows[0]).map((key) => {
      const v = rows.map((row) => row[key]).sort((a, b) => a - b);
      return [key, `${v[Math.floor(v.length / 2)].toFixed(0)} (${v[0].toFixed(0)}-${v.at(-1)!.toFixed(0)})`];
    }),
  );
}

console.log(`Chromium ${browser.version()}, ${RUNS} runs, median (min-max) ms`);
for (const rate of [1, 2, 4]) {
  const rows = await runs("http://localhost:4318/bench.html", rate, (page) =>
    page.evaluate(() => (window as unknown as { result: Promise<Record<string, number>> }).result),
  );
  console.log(`main thread, rate ${rate}`, summary(rows));
}

// The real app, export in its worker. Unthrottled only.
const rows = await runs("http://localhost:4317/", 1, async (page) => {
  await page.locator("#export:enabled").waitFor();
  for (let i = 0; i < 2; i++) {
    await page.locator("#export").click();
    await page.locator("#export:enabled").waitFor();
  }
  const log = (await page.locator("#log").textContent())!;
  const all = (label: string) => [...log.matchAll(new RegExp(`${label}:? (\\d+) ms`, "g"))].map((m) => Number(m[1]));
  return {
    readyMs: all("Ready")[0],
    wasmFetchAndStartMs: all("fetch \\+ start")[0],
    coldTapMs: all("tap to result")[0],
    warmTapMs: all("tap to result")[1],
  };
});
console.log("app (worker), rate 1", summary(rows));

await browser.close();
await app.close();
await bench.close();
