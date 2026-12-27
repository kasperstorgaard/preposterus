// Behaviour in Chromium (Pixel 5) and WebKit (iPhone 11), with screenshots. `bun run build` first.
import { mkdirSync } from "node:fs";
import { chromium, devices, webkit, type Page } from "playwright";
import { preview } from "vite";

const root = new URL("./web", import.meta.url).pathname;
const shots = new URL("./target/shots", import.meta.url).pathname;
mkdirSync(shots, { recursive: true });
const app = await preview({ root, configFile: `${root}/vite.config.ts`, preview: { port: 4319, strictPort: true, host: false } });

async function state(page: Page) {
  return page.evaluate(() => ({
    span: document.getElementById("span")!.textContent,
    left: !document.getElementById("left")!.hidden,
    right: !document.getElementById("right")!.hidden,
    value: (document.getElementById("text") as HTMLTextAreaElement).value,
    hud: document.getElementById("hud")!.textContent,
  }));
}

for (const [name, engine, device] of [
  ["chromium", chromium, devices["Pixel 5"]],
  ["webkit", webkit, devices["iPhone 11"]],
] as const) {
  for (const shaping of ["worker", "main"]) {
    // WEBKIT_PATH: a pw_run.sh elsewhere, for a copy with extra system libraries in it.
    const browser = await engine.launch(name === "webkit" ? { executablePath: process.env.WEBKIT_PATH } : {});
    const context = await browser.newContext({ ...device });
    const page = await context.newPage();
    const errors: string[] = [];
    page.on("pageerror", (error) => errors.push(String(error)));
    page.on("console", (message) => message.type() === "error" && errors.push(message.text()));
    await page.goto(`http://localhost:4319/?shape=${shaping}`);
    await page.waitForFunction(() => (window as any).bench.ready);
    const shot = (label: string) => page.screenshot({ path: `${shots}/${name}-${shaping}-${label}.png` });
    await shot("1-start");
    const before = await state(page);

    const textarea = page.locator("#text");
    await textarea.fill("");
    await textarea.pressSequentially("Ågård’s\nwaffle party of the year", { delay: 10 });
    await page.waitForTimeout(200);
    await shot("2-typed");
    const typed = await state(page);
    await textarea.blur();

    await page.locator("#narrower").click();
    await page.locator("#narrower").click();
    await page.locator("#right").click();
    await page.waitForTimeout(100);
    await shot("3-narrow-moved");
    const moved = await state(page);

    // Mouse drag: pointer events. Touch is driven through CDP in measure.ts.
    const box = (await page.locator("#page").boundingBox())!;
    await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.15);
    await page.mouse.down();
    for (let i = 1; i <= 30; i++) {
      await page.mouse.move(box.x + box.width * (0.3 + i * 0.02), box.y + box.height * 0.15);
      await page.waitForTimeout(16);
    }
    await shot("4-dragging");
    await page.mouse.up();
    await page.waitForTimeout(100);
    const dragged = await state(page);

    await page.locator("#cache").click();
    await page.waitForTimeout(100);
    await shot("5-cache-off");

    await textarea.fill("");
    await page.waitForTimeout(100);
    await textarea.fill("W".repeat(120));
    await page.waitForTimeout(200);
    const refused = await state(page);

    console.log(name, browser.version(), shaping, { errors, before, typed, moved, dragged, refusedValue: refused.value });
    await browser.close();
  }
}
await app.close();
