/**
 * Prints the gzipped size of the app JS on first load. The budgets are TBD
 * (docs/mission.md), so it reports and doesn't fail.
 *
 * Usage: bun run build && bun run size
 */

import { readFileSync } from "node:fs";

import { firstLoadJs, gzippedKb } from "./lib/first-load-js.ts";

const manifest = JSON.parse(readFileSync("dist/.vite/manifest.json", "utf8"));
let total = 0;
for (const file of firstLoadJs(manifest)) {
  const kb = gzippedKb(readFileSync(`dist/${file}`));
  total += kb;
  console.log(`${file}  ${kb.toFixed(2)} kB`);
}
console.log(`App JS, first load: ${total.toFixed(2)} kB gzipped (budget TBD)`);
