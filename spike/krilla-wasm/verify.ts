// Serves the built page, loads it, goes offline, exports and saves the PDF. Run after `bun run build`.
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium, devices, webkit } from "playwright";
import { preview } from "vite";

mkdirSync(new URL("./target", import.meta.url), { recursive: true });
const root = new URL("./web", import.meta.url).pathname;
const server = await preview({ root, configFile: `${root}/vite.config.ts`, preview: { port: 4317 } });

for (const type of [chromium, webkit]) {
  try {
    const browser = await type.launch();
    const context = await browser.newContext({ ...devices["iPhone 11"] });
    const page = await context.newPage();
    page.on("pageerror", (error) => console.log("pageerror", error.message));
    await page.goto("http://localhost:4317/");
    await page.locator("#export:enabled").waitFor({ timeout: 30_000 });
    await context.setOffline(true);
    for (let i = 0; i < 2; i++) {
      await page.locator("#export").click();
      await page.locator("#export:enabled").waitFor({ timeout: 30_000 });
    }
    console.log(`--- ${type.name()}\n${await page.locator("#log").textContent()}`);
    // Playwright WebKit also blocks blob: URLs while offline, so read the result back online.
    await context.setOffline(false);
    const base64 = await page.evaluate(async () => {
      const href = (document.getElementById("open") as HTMLAnchorElement).href;
      const blob = await (await fetch(href)).blob();
      return new Promise<string>((resolve) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result).split(",")[1]);
        reader.readAsDataURL(blob);
      });
    });
    writeFileSync(new URL(`./target/${type.name()}.pdf`, import.meta.url), Buffer.from(base64, "base64"));
    await page.screenshot({ path: new URL(`./target/${type.name()}-page.png`, import.meta.url).pathname });
    await browser.close();
  } catch (error) {
    console.log(type.name(), "failed", String(error).slice(0, 600));
  }
}
await server.close();
