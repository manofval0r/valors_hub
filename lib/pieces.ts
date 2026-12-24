// Jigsaw pieces for the interface: the header, the board, the stack and the contact slot.
// Same knob as lib/buildlog/jigsaw.ts, but the direction of every tab is chosen, not random,
// so words can sit in a corner that no tab will ever cut into.

type P = [number, number];

const f = (n: number) => Math.round(n * 1000) / 1000;

/** Points of a tabbed edge from (0,0) to (length,0). `dir` 1 bulges to negative y, -1 to positive, 0 is straight. `at` is where the knob sits, 0 to 1. */
function edge(length: number, unit: number, dir: number, at: number): P[] {
  if (!dir) return [[length, 0]];
  const t = 0.1;
  const mid = length * at;
  const raw: P[] = [
    [mid * 0.4, 0], [mid, t * unit], [mid - t * unit, -t * unit],
    [mid - 2 * t * unit, -3 * t * unit], [mid + 2 * t * unit, -3 * t * unit], [mid + t * unit, -t * unit],
    [mid, t * unit], [mid + (length - mid) * 0.6, 0], [length, 0],
  ];
  return raw.map(([x, y]) => [x, y * dir]);
}

const draw = (points: P[]) =>
  points.length === 1
    ? `L${f(points[0][0])} ${f(points[0][1])}`
    : `C${points.map(([x, y]) => `${f(x)} ${f(y)}`).join(' ')}`;

export interface Tabs {
  /** 1 sticks out of the piece, -1 cuts into it, 0 is flat. */
  top: number;
  right: number;
  bottom: number;
  left: number;
}

/** Where knobs sit: `x` along flat edges from the left, `y` down the sides from the top. */
export interface Knobs {
  x: number;
  y: number;
}
const CENTRE: Knobs = { x: 0.5, y: 0.5 };

/** One piece whose body is `w` by `h` with its top-left corner at (x, y). `unit` sets the knob size. */
export function piece(x: number, y: number, w: number, h: number, tabs: Tabs, unit = Math.min(w, h), at = CENTRE): string {
  const top = edge(w, unit, tabs.top, at.x).map(([u, v]): P => [x + u, y + v]);
  const right = edge(h, unit, tabs.right, at.y).map(([u, v]): P => [x + w - v, y + u]);
  const bottom = edge(w, unit, tabs.bottom, 1 - at.x).map(([u, v]): P => [x + w - u, y + h - v]);
  const left = edge(h, unit, tabs.left, 1 - at.y).map(([u, v]): P => [x + v, y + h - u]);
  return `M${f(x)} ${f(y)}${[top, right, bottom, left].map(draw).join('')}Z`;
}

/** Tabs for a cell of a full grid. Every shared horizontal edge bulges upwards, so top-left corners stay clear. */
export function gridTabs(cols: number, rows: number, index: number): Tabs {
  const col = index % cols;
  const row = Math.floor(index / cols);
  return {
    top: row === 0 ? 0 : 1,
    bottom: row === rows - 1 ? 0 : -1,
    right: col === cols - 1 ? 0 : -1,
    left: col === 0 ? 0 : 1,
  };
}

/** How far, as a share of a cell's shorter side, a tab can reach past its cell. */
export const REACH = 0.3;

/**
 * A grid piece as a clip path in its own box, 0 to 1. The box is the cell grown by REACH on every
 * side, so an HTML element of that size can be cut to the piece at any scale.
 */
export function unitPiece(cols: number, rows: number, index: number, cellW: number, cellH: number, at = CENTRE) {
  const pad = REACH * Math.min(cellW, cellH) + 1;
  const W = cellW + pad * 2;
  const H = cellH + pad * 2;
  const d = piece(pad, pad, cellW, cellH, gridTabs(cols, rows, index), undefined, at);
  let even = false;
  const scaled = d.replace(/-?\d+(\.\d+)?/g, (n) => {
    even = !even;
    return String(Math.round((Number(n) / (even ? W : H)) * 100000) / 100000);
  });
  return { d: scaled, padX: pad / cellW, padY: pad / cellH };
}

/** A row of pieces with their own widths, joined side by side. Returns one path per piece. `knob` sizes the tabs against the height. */
export function rowPieces(widths: number[], h: number, knob = 0.62): string[] {
  let x = 0;
  return widths.map((w, i) => {
    const d = piece(x, 0, w, h, {
      top: 0, bottom: 0,
      right: i === widths.length - 1 ? 0 : 1,
      left: i === 0 ? 0 : -1,
    }, h * knob);
    x += w;
    return d;
  });
}
