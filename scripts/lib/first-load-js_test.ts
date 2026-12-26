import { assertEquals } from "@std/assert";
import { test } from "bun:test";

import { firstLoadJs, gzippedKb } from "./first-load-js.ts";

test("firstLoadJs: an entry brings its static imports, each once", () => {
  const manifest = {
    "index.html": {
      file: "index.js",
      isEntry: true,
      imports: ["_a.js", "_b.js"],
    },
    "_a.js": { file: "a.js", imports: ["_b.js"] },
    "_b.js": { file: "b.js" },
  };

  const result = firstLoadJs(manifest);

  assertEquals(result, ["a.js", "b.js", "index.js"]);
});

test("firstLoadJs: a chunk no entry imports statically is left out", () => {
  const manifest = {
    "index.html": { file: "index.js", isEntry: true },
    "lazy.ts": { file: "lazy.js" },
  };

  const result = firstLoadJs(manifest);

  assertEquals(result, ["index.js"]);
});

test("firstLoadJs: a stylesheet entry is not JS", () => {
  const manifest = { "app.css": { file: "app.css", isEntry: true } };

  const result = firstLoadJs(manifest);

  assertEquals(result, []);
});

test("gzippedKb: empty input is the gzip envelope alone", () => {
  const result = gzippedKb("");

  assertEquals(result, 20 / 1024);
});
