/* tslint:disable */
/* eslint-disable */

/**
 * Holds the fonts and images a display list refers to by index.
 */
export class Exporter {
    free(): void;
    [Symbol.dispose](): void;
    /**
     * `axes` is like "wght=900,wdth=150". Empty means the default instance.
     */
    add_font(data: Uint8Array | number[], axes: string): number;
    add_jpeg(data: Uint8Array | number[]): number;
    export(display_list: string): Uint8Array;
    constructor();
}

export type InitInput = RequestInfo | URL | Response | BufferSource | WebAssembly.Module;

export interface InitOutput {
    readonly memory: WebAssembly.Memory;
    readonly __wbg_exporter_free: (a: number, b: number) => void;
    readonly exporter_add_font: (a: number, b: number, c: number, d: number, e: number) => [number, number, number];
    readonly exporter_add_jpeg: (a: number, b: number, c: number) => [number, number, number];
    readonly exporter_export: (a: number, b: number, c: number) => [number, number, number, number];
    readonly exporter_new: () => number;
    readonly __wbindgen_free: (a: number, b: number, c: number) => void;
    readonly __wbindgen_malloc: (a: number, b: number) => number;
    readonly __wbindgen_realloc: (a: number, b: number, c: number, d: number) => number;
    readonly __wbindgen_externrefs: WebAssembly.Table;
    readonly __externref_table_dealloc: (a: number) => void;
    readonly __wbindgen_start: () => void;
}

export type SyncInitInput = BufferSource | WebAssembly.Module;

/**
 * Instantiates the given `module`, which can either be bytes or
 * a precompiled `WebAssembly.Module`.
 *
 * @param {{ module: SyncInitInput }} module - Passing `SyncInitInput` directly is deprecated.
 *
 * @returns {InitOutput}
 */
export function initSync(module: { module: SyncInitInput } | SyncInitInput): InitOutput;

/**
 * If `module_or_path` is {RequestInfo} or {URL}, makes a request and
 * for everything else, calls `WebAssembly.instantiate` directly.
 *
 * @param {{ module_or_path: InitInput | Promise<InitInput> }} module_or_path - Passing `InitInput` directly is deprecated.
 *
 * @returns {Promise<InitOutput>}
 */
export default function __wbg_init (module_or_path?: { module_or_path: InitInput | Promise<InitInput> } | InitInput | Promise<InitInput>): Promise<InitOutput>;
