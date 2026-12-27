import photoUrl from "./assets/photo.jpg?url";
import { GRID, PAGE, PITCH, clamp, layout, type Layout, type ShapedText } from "../src/engine";
import { addOutlines, drawPhoto, drawTitle } from "./draw";
import { createShaping, type Mode, type Result, type Shape } from "./shaping";

const $ = <T extends HTMLElement>(id: string) => document.getElementById(id) as T;
const canvas = $<HTMLCanvasElement>("page");
const context = canvas.getContext("2d")!;
const textarea = $<HTMLTextAreaElement>("text");
const stage = $("stage");
const hud = $("hud");

const params = new URLSearchParams(location.search);
let cacheOn = params.get("cache") !== "0";
let mode: Mode = params.get("shape") === "main" ? "main" : "worker";
const wordCache = params.get("wordcache") !== "0";

// Measurements, read by measure.ts.
export type Frame = {
  ts: number;
  kind: "drag" | "input" | "other";
  layoutMs: number;
  /** From the start of the rAF callback to the first task after the frame is painted. */
  workMs: number;
  /** From the oldest input event in this frame to that same task. */
  latencyMs: number | null;
  /** The same, from when the app's handler got the event: the browser's input queueing left out. */
  appMs: number | null;
};
const bench = {
  frames: [] as Frame[],
  shapes: [] as { shapeMs: number; totalMs: number }[],
  loadMs: {} as Record<string, number>,
  ready: false,
  /** rAF timestamps of the latest drag, one per browser frame, drawn or not. */
  drag: [] as number[],
  redraw: () => invalidate(),
};
Object.assign(window, { bench });

let shape: Shape;
const shapers = new Map<Mode, Promise<Shape>>();
function shaper(wanted: Mode) {
  let found = shapers.get(wanted);
  if (!found) {
    found = createShaping(wanted, wordCache).then(({ shape, loadMs }) => {
      bench.loadMs[wanted] = loadMs;
      return shape;
    });
    shapers.set(wanted, found);
  }
  return found;
}

let shaped: ShapedText;
let accepted = "";
let start = 0;
let span = 8;
let drag: { pointer: number; x: number; start: number } | null = null;
let photo: ImageBitmap;
const photoLayer = document.createElement("canvas");
let current: Layout;

let scheduled = false;
let inputAt: number | null = null;
let handledAt: number | null = null;
const afterPaint = new MessageChannel();
const painting: (() => void)[] = [];
afterPaint.port1.onmessage = () => painting.shift()?.();

function invalidate(since?: number) {
  if (since !== undefined) inputAt = Math.min(inputAt ?? since, since);
  if (since !== undefined) handledAt ??= performance.now();
  if (scheduled) return;
  scheduled = true;
  requestAnimationFrame(render);
}

function render(ts: number) {
  scheduled = false;
  const began = performance.now();
  const kind = drag ? "drag" : inputAt === null ? "other" : "input";
  current = layout(shaped, start, span);
  const laidOut = performance.now();

  if (cacheOn) {
    context.setTransform(1, 0, 0, 1, 0, 0);
    context.drawImage(photoLayer, 0, 0);
  } else {
    drawPhoto(context, photo);
  }
  drawTitle(context, current, shaped.upem, drag !== null);
  controls();

  const since = inputAt;
  const handled = handledAt;
  inputAt = handledAt = null;
  painting.push(() => {
    const now = performance.now();
    bench.frames.push({
      ts,
      kind,
      layoutMs: laidOut - began,
      workMs: now - began,
      latencyMs: since === null ? null : now - since,
      appMs: handled === null ? null : now - handled,
    });
    if (bench.frames.length > 20000) bench.frames.splice(0, 10000);
  });
  afterPaint.port2.postMessage(0);
}

const arrows = { left: $<HTMLButtonElement>("left"), right: $<HTMLButtonElement>("right") };
let shown = "";
function controls() {
  const { box, start: at, span: used } = current;
  const editing = document.activeElement === textarea;
  const state = `${box.x} ${box.h} ${used} ${span} ${editing} ${drag !== null} ${canvas.style.width}`;
  if (state === shown) return;
  shown = state;

  $("span").textContent = used === span ? `Span ${span}` : `Span ${span}>${used}`;
  $<HTMLButtonElement>("narrower").disabled = span <= 1;
  $<HTMLButtonElement>("wider").disabled = span >= GRID.columns;

  // Arrows sit under the outline, clear of the letters. They show only where a move is possible, and
  // step aside while dragging or typing.
  const px = canvas.clientWidth / PAGE.width;
  const y = canvas.offsetTop + (box.y + box.h) * px + 26;
  // Never closer than one hit area, however narrow the span.
  const middle = canvas.offsetLeft + (box.x + box.w / 2) * px;
  const half = Math.max((box.w / 2) * px - 22, 24);
  const can = { left: at > 0, right: at + used < GRID.columns };
  for (const [side, sign] of [["left", -1], ["right", 1]] as const) {
    const button = arrows[side];
    button.hidden = !can[side] || editing || drag !== null;
    button.style.left = `${clamp(middle + sign * half, 22, stage.clientWidth - 22)}px`;
    button.style.top = `${Math.min(y, stage.clientHeight - 22)}px`;
  }
}

/** Fits the page in the stage, and redraws the cached photo layer at the new size. */
function resize() {
  const scale = Math.min((stage.clientWidth - 16) / PAGE.width, (stage.clientHeight - 8) / PAGE.height);
  if (scale <= 0) return;
  const w = Math.round(PAGE.width * scale);
  const h = Math.round(PAGE.height * scale);
  const dpr = devicePixelRatio;
  canvas.style.width = `${w}px`;
  canvas.style.height = `${h}px`;
  const width = Math.round(w * dpr);
  const height = Math.round(h * dpr);
  if (width === canvas.width && height === canvas.height) return void invalidate();
  canvas.width = photoLayer.width = width;
  canvas.height = photoLayer.height = height;
  drawPhoto(photoLayer.getContext("2d")!, photo);
  shown = "";
  // Sizing clears the canvas, and a ResizeObserver runs after rAF: draw now, or a blank frame shows.
  if (shaped) render(performance.now());
}

// iOS does not resize the layout viewport for the keyboard, so the visual viewport sets the height.
visualViewport?.addEventListener("resize", () => {
  document.body.style.height = `${visualViewport!.height}px`;
  scrollTo(0, 0);
});

function apply(result: Result, text: string, since?: number, handled?: number) {
  addOutlines(result.paths);
  bench.shapes.push({ shapeMs: result.shapeMs, totalMs: result.totalMs });
  // Text that cannot fit the page is refused.
  if (!layout(result.shaped, start, span).fits) {
    if (textarea.value === text) textarea.value = accepted;
    return;
  }
  accepted = text;
  shaped = result.shaped;
  if (handled !== undefined) handledAt ??= handled;
  invalidate(since);
}

textarea.addEventListener("input", (event) => {
  const text = textarea.value;
  const handled = performance.now();
  const result = shape(text);
  if (result instanceof Promise) void result.then((r) => apply(r, text, event.timeStamp, handled));
  else apply(result, text, event.timeStamp, handled);
});
textarea.addEventListener("focus", () => invalidate());
textarea.addEventListener("blur", () => invalidate());

function toPage(event: PointerEvent) {
  const rect = canvas.getBoundingClientRect();
  const px = rect.width / PAGE.width;
  return { x: (event.clientX - rect.left) / px, y: (event.clientY - rect.top) / px };
}

canvas.addEventListener("pointerdown", (event) => {
  // A tap on the poster ends typing.
  textarea.blur();
  const { x, y } = toPage(event);
  const { box } = current;
  // A little slack around the title, for fingers.
  if (x < box.x - 12 || x > box.x + box.w + 12 || y < box.y - 24 || y > box.y + box.h + 24) return;
  canvas.setPointerCapture(event.pointerId);
  drag = { pointer: event.pointerId, x, start: current.start };
  dragLog.length = 0;
  requestAnimationFrame(sample);
  invalidate(event.timeStamp);
});
canvas.addEventListener("pointermove", (event) => {
  if (drag?.pointer !== event.pointerId) return;
  start = clamp(drag.start + Math.round((toPage(event).x - drag.x) / PITCH), 0, GRID.columns - current.span);
  invalidate(event.timeStamp);
});
for (const type of ["pointerup", "pointercancel"] as const) {
  canvas.addEventListener(type, (event) => {
    if (drag?.pointer !== event.pointerId) return;
    drag = null;
    report();
    invalidate(event.timeStamp);
  });
}

// Frame intervals while a finger is down, shown after each drag. This is the number to read on a phone.
const dragLog = bench.drag;
function sample(ts: number) {
  if (!drag) return;
  dragLog.push(ts);
  requestAnimationFrame(sample);
}
const percentile = (values: number[], p: number) =>
  [...values].sort((a, b) => a - b)[Math.min(values.length - 1, Math.floor(values.length * p))] ?? 0;
function report() {
  const gaps = dragLog.slice(1).map((t, i) => t - dragLog[i]!);
  if (gaps.length < 10) return;
  const late = gaps.filter((g) => g > 25).length;
  hud.textContent = `drag: median ${percentile(gaps, 0.5).toFixed(1)} p95 ${percentile(gaps, 0.95).toFixed(1)} ms, late ${late}/${gaps.length}`;
}
textarea.addEventListener("blur", () => {
  const typed = bench.frames.filter((f) => f.kind === "input" && f.latencyMs !== null).slice(-40);
  if (typed.length < 5) return;
  const latencies = typed.map((f) => f.latencyMs!);
  hud.textContent = `key to paint: median ${percentile(latencies, 0.5).toFixed(0)} p95 ${percentile(latencies, 0.95).toFixed(0)} ms`;
});

arrows.left.onclick = (event) => {
  start = current.start - 1;
  invalidate(event.timeStamp);
};
arrows.right.onclick = (event) => {
  start = current.start + 1;
  invalidate(event.timeStamp);
};
for (const [id, step] of [["narrower", -1], ["wider", 1]] as const) {
  $<HTMLButtonElement>(id).onclick = (event) => {
    start = current.start;
    span = clamp(span + step, 1, GRID.columns);
    invalidate(event.timeStamp);
  };
}

function labels() {
  $("cache").textContent = `Cache: ${cacheOn ? "on" : "off"}`;
  $("shaping").textContent = `Shape: ${mode}`;
}
$<HTMLButtonElement>("cache").onclick = () => {
  cacheOn = !cacheOn;
  labels();
  invalidate();
};
$<HTMLButtonElement>("shaping").onclick = async () => {
  mode = mode === "worker" ? "main" : "worker";
  labels();
  shape = await shaper(mode);
  apply(await shape(textarea.value), textarea.value);
};

async function load() {
  const began = performance.now();
  labels();
  const blob = await (await fetch(photoUrl)).blob();
  photo = await createImageBitmap(blob);
  bench.loadMs.photo = performance.now() - began;
  shape = await shaper(mode);
  const first = await shape(textarea.value);
  addOutlines(first.paths);
  shaped = first.shaped;
  accepted = textarea.value;
  new ResizeObserver(resize).observe(stage);
  resize();
  bench.loadMs.ready = performance.now() - began;
  bench.ready = true;
  hud.textContent = `ready in ${bench.loadMs.ready.toFixed(0)} ms. Drag the title, or type below.`;
}
load().catch((error) => (hud.textContent = `ERROR ${error}`));
