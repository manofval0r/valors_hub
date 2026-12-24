// Jigsaw geometry. Every inner edge is generated once from its position, and both
// neighbours walk the same points (one of them backwards), so pieces truly interlock.

export interface Board {
  cols: number;
  rows: number;
  w: number;
  h: number;
  count: number;
  seed: number; // a different seed gives a different cut
}

export type Point = readonly [number, number];

/** The most even grid that holds `count` pieces, filled row by row. */
export function layout(width: number, height: number, count: number, seed = 0): Board {
  const ideal = Math.sqrt((width * height) / count);
  const cols = Math.max(1, Math.round(width / ideal));
  const rows = Math.ceil(count / cols);
  return { cols, rows, w: width / cols, h: height / rows, count, seed };
}

const edgeSeed = (b: Board, col: number, row: number) => b.seed * 1009 + (row * b.cols + col) * 2;

function random(seed: number): number {
  let t = Math.imul(seed ^ 0x9e3779b9, 0x85ebca6b);
  t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35);
  return ((t ^ (t >>> 16)) >>> 0) / 4294967296;
}

/**
 * One edge `length` long, on its own axis: ten points, three cubic curves. The knob is sized from
 * the piece's shorter side (`unit`), so it stays round on pieces that aren't square.
 */
function tab(seed: number, length: number, unit: number): Point[] {
  const jitter = (n: number) => (random(seed * 8 + n) - 0.5) * 0.07;
  const flip = random(seed * 8) < 0.5 ? -1 : 1;
  const t = 0.1;
  const [a, b, c, d, e] = [1, 2, 3, 4, 5].map(jitter);
  const points: Point[] = [
    [0, 0],
    [0.2, a],
    [0.5 + b + d, -t + c],
    [0.5 - t + b, t + c],
    [0.5 - 2 * t + b - d, 3 * t + c],
    [0.5 + 2 * t + b - d, 3 * t + c],
    [0.5 + t + b, t + c],
    [0.5 + b + d, -t + c],
    [0.8, e],
    [1, 0],
  ];
  return points.map(([x, y], i) => [
    i > 1 && i < 8 ? length / 2 + (x - 0.5) * unit : x * length,
    y * flip * unit,
  ]);
}

/** Edge above cell (col,row), left to right. */
function across(b: Board, col: number, row: number): Point[] {
  const x = col * b.w;
  const y = row * b.h;
  if (row === 0 || row === b.rows) return [[x, y], [x + b.w, y]];
  return tab(edgeSeed(b, col, row), b.w, Math.min(b.w, b.h)).map(([u, v]) => [x + u, y + v]);
}

/** Edge left of cell (col,row), top to bottom. */
function down(b: Board, col: number, row: number): Point[] {
  const x = col * b.w;
  const y = row * b.h;
  if (col === 0 || col === b.cols) return [[x, y], [x, y + b.h]];
  return tab(edgeSeed(b, col, row) + 1, b.h, Math.min(b.w, b.h)).map(([u, v]) => [x + v, y + u]);
}

/** Clockwise: top, right, bottom, left. */
export function sides(b: Board, index: number): Point[][] {
  const col = index % b.cols;
  const row = Math.floor(index / b.cols);
  return [
    across(b, col, row),
    down(b, col + 1, row),
    across(b, col, row + 1).toReversed(),
    down(b, col, row).toReversed(),
  ];
}

const n = (v: number) => Math.round(v * 100) / 100;
const pair = ([x, y]: Point) => `${n(x)} ${n(y)}`;

/** Draws a side from its second point on; the pen is already at its first. */
function draw(points: Point[]): string {
  const rest = points.slice(1).map(pair).join(' ');
  return points.length === 2 ? `L${rest}` : `C${rest}`;
}

export function piecePath(b: Board, index: number): string {
  const all = sides(b, index);
  return `M${pair(all[0][0])}${all.map(draw).join('')}Z`;
}
