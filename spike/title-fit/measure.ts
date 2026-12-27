// Frame times and keystroke latency in Chromium on a Pixel 5 profile. `bun run build && bun measure.ts`.
// CDP CPU throttling reaches the main thread only, so worker numbers at rates above 1 are optimistic;
// `shape=main` runs the same shaping code under the throttle.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, devices, type CDPSession, type Page } from "playwright";
import { preview } from "vite";

const root = new URL("./web", import.meta.url).pathname;
const app = await preview({ root, configFile: `${root}/vite.config.ts`, preview: { port: 4319, strictPort: true, host: false } });
const URL_ = "http://localhost:4319/";

const RENDERERS = {
  gpu: ["--use-angle=vulkan", "--enable-features=Vulkan", "--enable-gpu", "--ignore-gpu-blocklist"],
  software: ["--disable-gpu"],
};
const RUNS = Number(process.env.RUNS ?? 3);

const sorted = (v: number[]) => [...v].sort((a, b) => a - b);
const stat = (v: number[]) => {
  const s = sorted(v);
  const at = (p: number) => s[Math.min(s.length - 1, Math.floor(s.length * p))] ?? NaN;
  return { n: s.length, median: +at(0.5).toFixed(1), p95: +at(0.95).toFixed(1), max: +at(1).toFixed(1) };
};

type Samples = Record<string, number[]>;
const add = (into: Samples, key: string, values: number[]) => (into[key] ??= []).push(...values);

const bench = (page: Page) => page.evaluate(() => (window as any).bench);
const reset = (page: Page) =>
  page.evaluate(() => {
    const b = (window as any).bench;
    b.frames.length = 0;
    b.shapes.length = 0;
  });

async function open(page: Page, query: string) {
  await page.goto(`${URL_}?${query}`);
  await page.waitForFunction(() => (window as any).bench.ready);
  await page.waitForTimeout(300);
}

/** 57 keys: a title typed char by char, two returns, and backspaces. A fast typist's pace. */
async function typing(page: Page, into: Samples) {
  const textarea = page.locator("#text");
  await textarea.fill("");
  await page.waitForTimeout(200);
  await reset(page);
  await textarea.focus();
  const type = (text: string) => textarea.pressSequentially(text, { delay: 120 });
  await type("Annual meeting of hat owns");
  for (let i = 0; i < 2; i++) await page.keyboard.press("Backspace", { delay: 60 });
  await page.waitForTimeout(100);
  await type("ers");
  await page.keyboard.press("Enter", { delay: 60 });
  await type("bring your own");
  await page.keyboard.press("Enter", { delay: 60 });
  for (let i = 0; i < 3; i++) await page.keyboard.press("Backspace", { delay: 60 });
  await type(" Ågård");
  await page.waitForTimeout(200);
  const b = await bench(page);
  const frames = b.frames.filter((f: any) => f.latencyMs !== null);
  add(into, "key latency", frames.map((f: any) => f.latencyMs));
  add(into, "key app", frames.map((f: any) => f.appMs));
  add(into, "type work", frames.map((f: any) => f.workMs));
  add(into, "layout", frames.map((f: any) => f.layoutMs));
  add(into, "shape", b.shapes.map((s: any) => s.shapeMs));
  add(into, "shape round trip", b.shapes.map((s: any) => s.totalMs));
  await textarea.blur();
}

/** Span 4, so the drag covers columns 1 to 12. Four sweeps by touch, one move per frame. */
async function dragging(page: Page, cdp: CDPSession, into: Samples) {
  await page.locator("#text").fill("Summer waffle party");
  await page.locator("#text").blur();
  for (let i = 0; i < 4; i++) await page.locator("#narrower").click();
  await page.waitForTimeout(300);
  await reset(page);

  const box = (await page.locator("#page").boundingBox())!;
  const pt = box.width / 595.276;
  const from = box.x + 80 * pt;
  const travel = 8 * ((595.276 - 72 + 12) / 12) * pt;
  const y = box.y + 70 * pt;
  const touch = (type: string, x?: number) =>
    cdp.send("Input.dispatchTouchEvent", { type: type as any, touchPoints: x === undefined ? [] : [{ x, y }] });

  await touch("touchStart", from);
  const began = Date.now();
  for (let i = 0; i <= 240; i++) {
    const phase = (i / 60) % 2;
    await touch("touchMove", from + travel * (phase <= 1 ? phase : 2 - phase));
    const wait = began + i * 16.7 - Date.now();
    if (wait > 0) await page.waitForTimeout(wait);
  }
  const b = await bench(page);
  await touch("touchEnd");
  const gaps: number[] = b.drag.slice(1).map((t: number, i: number) => t - b.drag[i]);
  const frames = b.frames.filter((f: any) => f.kind === "drag" && f.latencyMs !== null);
  add(into, "drag interval", gaps);
  add(into, "drag late", [gaps.filter((g) => g > 25).length]);
  add(into, "drag work", frames.map((f: any) => f.workMs));
  add(into, "drag latency", frames.map((f: any) => f.latencyMs));
  add(into, "drag app", frames.map((f: any) => f.appMs));
  add(into, "layout", frames.map((f: any) => f.layoutMs));
  const span = await page.locator("#span").textContent();
  if (span !== "Span 4") throw new Error(`unexpected ${span}`);
}

/** Span down from 8 to 1 and up to 12, one tap at a time. Each tap re-fits. */
async function spans(page: Page, into: Samples) {
  await page.locator("#text").fill("Summer waffle party");
  await page.locator("#text").blur();
  // At most 4 taps from span 8. The stepper disables on the next frame, so wait for it.
  for (let i = 0; i < 4; i++) {
    await page.locator("#wider").click();
    await page.waitForTimeout(80);
  }
  await page.waitForTimeout(200);
  await reset(page);
  for (const [id, taps] of [["#narrower", 11], ["#wider", 11]] as const) {
    for (let i = 0; i < taps; i++) {
      await page.locator(id).click();
      await page.waitForTimeout(80);
    }
  }
  const frames = (await bench(page)).frames.filter((f: any) => f.latencyMs !== null);
  add(into, "span latency", frames.map((f: any) => f.latencyMs));
  add(into, "span app", frames.map((f: any) => f.appMs));
  add(into, "span work", frames.map((f: any) => f.workMs));
}

async function session(renderer: keyof typeof RENDERERS, rate: number, extra: string[] = []) {
  const browser = await chromium.launch({ channel: "chromium", args: [...RENDERERS[renderer], ...extra] });
  const context = await browser.newContext({ ...devices["Pixel 5"] });
  const page = await context.newPage();
  const cdp = await context.newCDPSession(page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate });
  return { browser, page, cdp };
}

const results: Record<string, unknown> = {};
mkdirSync(new URL("./target", import.meta.url), { recursive: true });
const save = () => writeFileSync(new URL("./target/measure.json", import.meta.url), JSON.stringify(results, null, 2));

for (const renderer of ["gpu", "software"] as const) {
  const probe = await chromium.launch({ channel: "chromium", args: RENDERERS[renderer] });
  const info = await (await probe.newBrowserCDPSession()).send("SystemInfo.getInfo");
  results[`${renderer} info`] = {
    version: probe.version(),
    canvas: (info.gpu.featureStatus as Record<string, string>)["2d_canvas"],
    raster: (info.gpu.featureStatus as Record<string, string>).rasterization,
  };
  console.log(renderer, results[`${renderer} info`]);
  await probe.close();

  for (const rate of [1, 2, 4]) {
    for (const shape of ["worker", "main"]) {
      for (const cache of [1, 0]) {
        const samples: Samples = {};
        for (let run = 0; run < RUNS; run++) {
          const { browser, page, cdp } = await session(renderer, rate);
          await open(page, `shape=${shape}&cache=${cache}`);
          await typing(page, samples);
          await open(page, `shape=${shape}&cache=${cache}`);
          await dragging(page, cdp, samples);
          await open(page, `shape=${shape}&cache=${cache}`);
          await spans(page, samples);
          add(samples, "ready", [await page.evaluate(() => (window as any).bench.loadMs.ready)]);
          await browser.close();
        }
        const key = `${renderer} rate ${rate} ${shape} cache ${cache ? "on" : "off"}`;
        results[key] = {
          ...Object.fromEntries(Object.entries(samples).map(([k, v]) => [k, stat(v)])),
          "drag late": samples["drag late"]!.reduce((a, b) => a + b, 0),
        };
        console.log(key, JSON.stringify(results[key]));
        save();
      }
    }

    // Without the word cache, main thread only.
    const samples: Samples = {};
    const { browser, page } = await session(renderer, rate);
    await open(page, "shape=main&wordcache=0");
    await typing(page, samples);
    await browser.close();
    results[`${renderer} rate ${rate} main, no word cache`] = { shape: stat(samples.shape!) };
    console.log(rate, "no word cache", JSON.stringify(stat(samples.shape!)));

    // Uncapped: with vsync off, the frame interval is the whole cost of a frame, raster included.
    for (const cache of [1, 0]) {
      const { browser, page } = await session(renderer, rate, ["--disable-frame-rate-limit", "--disable-gpu-vsync"]);
      await open(page, `shape=main&cache=${cache}`);
      const gaps: number[] = await page.evaluate(
        () =>
          new Promise((resolve) => {
            const times: number[] = [];
            const loop = () => {
              times.push(performance.now());
              (window as any).bench.redraw();
              if (times.length < 400) requestAnimationFrame(loop);
              else resolve(times.slice(100).map((t, i) => t - times[99 + i]!));
            };
            requestAnimationFrame(loop);
          }),
      );
      await browser.close();
      results[`${renderer} rate ${rate} uncapped cache ${cache ? "on" : "off"}`] = stat(gaps);
      console.log(rate, "uncapped cache", cache, JSON.stringify(stat(gaps)));
      save();
    }
  }
}
await app.close();
