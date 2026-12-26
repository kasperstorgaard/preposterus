import { gzipSync } from "node:zlib";

export type Manifest = Record<
  string,
  { file: string; isEntry?: boolean; imports?: string[] }
>;

/** The JS files a first load fetches: each entry and its static imports. Lazy chunks don't count. */
export function firstLoadJs(manifest: Manifest): string[] {
  const seen = new Set<string>();
  const queue = Object.keys(manifest).filter((key) => manifest[key].isEntry);
  for (const key of queue) {
    if (seen.has(key)) continue;
    seen.add(key);
    queue.push(...(manifest[key].imports ?? []));
  }
  return [...seen]
    .map((key) => manifest[key].file)
    .filter((file) => file.endsWith(".js"))
    .toSorted();
}

export function gzippedKb(data: string | Uint8Array): number {
  return gzipSync(data).length / 1024;
}
