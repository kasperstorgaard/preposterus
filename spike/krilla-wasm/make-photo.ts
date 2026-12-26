// Draws a photo-like 4000x3000 JPEG in Chromium, with enough grain to weigh like a real one.
import { writeFileSync } from "node:fs";
import { chromium } from "playwright";

const browser = await chromium.launch();
const page = await browser.newPage();
const base64 = await page.evaluate(() => {
  let seed = 1;
  const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
  const canvas = document.createElement("canvas");
  canvas.width = 4000;
  canvas.height = 3000;
  const c = canvas.getContext("2d")!;
  const sky = c.createLinearGradient(0, 0, 0, 3000);
  sky.addColorStop(0, "#3a6ea5");
  sky.addColorStop(0.6, "#f2d7a6");
  sky.addColorStop(1, "#4d5b2a");
  c.fillStyle = sky;
  c.fillRect(0, 0, 4000, 3000);
  for (let i = 0; i < 9000; i++) {
    const y = 1200 + random() * 1800;
    c.fillStyle = `hsl(${40 + random() * 90} ${30 + random() * 40}% ${15 + random() * 45}% / 0.6)`;
    c.beginPath();
    c.ellipse(random() * 4000, y, 5 + random() * 90, 5 + random() * 50, random() * 3, 0, 7);
    c.fill();
  }
  const image = c.getImageData(0, 0, 4000, 3000);
  for (let i = 0; i < image.data.length; i += 4) {
    const grain = (random() - 0.5) * 28;
    image.data[i] += grain;
    image.data[i + 1] += grain;
    image.data[i + 2] += grain;
  }
  c.putImageData(image, 0, 0);
  return canvas.toDataURL("image/jpeg", 0.85).split(",")[1];
});
await browser.close();
writeFileSync(new URL("./web/assets/photo.jpg", import.meta.url), Buffer.from(base64, "base64"));
