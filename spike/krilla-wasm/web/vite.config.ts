import { defineConfig } from "vite";

export default defineConfig({
  worker: { format: "es" },
  build: { target: "safari26", assetsInlineLimit: 0 },
});
