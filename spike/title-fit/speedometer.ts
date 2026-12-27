// Speedometer 3.1 in headless Chromium, for the CPU throttle rate (decision 24).
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
await page.goto("https://browserbench.org/Speedometer3.1/?startAutomatically=true", { waitUntil: "load" });
await page.waitForFunction(() => /\d/.test(document.querySelector("#result-number")?.textContent ?? ""), null, {
  timeout: 540_000,
  polling: 2000,
});
const score = await page.locator("#result-number").textContent();
const interval = await page.locator("#confidence-number").textContent();
console.log(`Chromium ${browser.version()}: ${score} ${interval}`);
await browser.close();
