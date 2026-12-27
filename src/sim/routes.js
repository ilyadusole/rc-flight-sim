// A real site's river and roads (LOCATION.data.river, .roads, .rail: baked by
// tools/bake_routes.py), as shapes the physics and the drawing share.
//
// The river: a line of stations down its middle, each with the distance to
// its banks and the water's height. Near the field (within the site's fine
// map) its channel is carved into the terrain: banks down from the ground
// BANK m either side, and a bed under the water. Beyond, only its water is
// drawn, on the ground as it is.
import { LOCATION } from './location.js';

export const BANK = 9; // m from the water's edge to where the ground is as it was
const EDGE = 0.05; // m: the bed at the water's edge, below the water
const CELL = 64;

const data = LOCATION.data;
export const RIVER = data?.river ? [...withDistance(data.river.path), ...(data.river.side ? withDistance(data.river.side, data.river.path.length * 20) : [])] : null;
export const RIVER_REACH = data?.river ? data.size / 2 - 10 : 0; // m: carved within this of the middle
const FADE = 60; // m over which the carving ends

/**
 * Stations [x, z, left, right, level] with the distance along added. The
 * first is marked `start`: a river that joins another (`river.side`) follows
 * on in the same list, its distances after all of the first one's.
 */
function withDistance(path, s = 0) {
  return path.map(([x, z, left, right, level], i) => {
    if (i) s += Math.hypot(x - path[i - 1][0], z - path[i - 1][1]);
    return { x, z, left, right, level, s, start: i === 0 };
  });
}

/** Line pieces found by where they are: `add(ax, az, bx, bz, reach, item)`, `at(x, z)`. */
class Near {
  constructor() {
    this.cells = new Map();
  }

  add(ax, az, bx, bz, reach, item) {
    for (let i = Math.floor((Math.min(ax, bx) - reach) / CELL); i <= Math.floor((Math.max(ax, bx) + reach) / CELL); i++) {
      for (let j = Math.floor((Math.min(az, bz) - reach) / CELL); j <= Math.floor((Math.max(az, bz) + reach) / CELL); j++) {
        const k = i * 4096 + j;
        const list = this.cells.get(k);
        if (list) list.push(item);
        else this.cells.set(k, [item]);
      }
    }
  }

  at(x, z) {
    return this.cells.get(Math.floor(x / CELL) * 4096 + Math.floor(z / CELL));
  }
}

const reaches = RIVER ? new Near() : null;
for (let i = 1; i < (RIVER?.length ?? 0); i++) {
  const a = RIVER[i - 1];
  const b = RIVER[i];
  if (b.start) continue;
  if (Math.max(Math.abs(a.x), Math.abs(a.z)) > RIVER_REACH + 40) continue;
  reaches.add(a.x, a.z, b.x, b.z, Math.max(a.left, a.right, b.left, b.right) + 16, i);
}

/**
 * Where the river runs out of the site's lake (layout.lake), if it does: the
 * lake is one side of a line across it, { x, z, dx, dz: the way it flows }.
 */
export const OUTLET = RIVER && LOCATION.layout.lake ? (() => {
  const [a, b] = RIVER;
  const l = Math.hypot(b.x - a.x, b.z - a.z);
  return { x: a.x, z: a.z, dx: (b.x - a.x) / l, dz: (b.z - a.z) / l, reach: 60 };
})() : null;

/** Is (x, z) the lake's side of its outlet (and close to it)? */
export const inLake = (x, z) => !!OUTLET && (x - OUTLET.x) * OUTLET.dx + (z - OUTLET.z) * OUTLET.dz < 0 && Math.hypot(x - OUTLET.x, z - OUTLET.z) < OUTLET.reach;

/**
 * The river at (x, z), or null if it's not close: { d: m from the water's
 * edge (negative: in the water), level: its height, s: m downstream, dx, dz:
 * the way it flows }.
 * (The same object each time. `upstream`: as if it began before its outlet.)
 */
const found = { d: 0, level: 0, s: 0, dx: 1, dz: 0 };
export function riverAt(x, z, upstream = false) {
  if (!upstream && inLake(x, z)) return null;
  const list = reaches?.at(x, z);
  if (!list) return null;
  let best = Infinity;
  for (const i of list) {
    const a = RIVER[i - 1];
    const b = RIVER[i];
    const dx = b.x - a.x;
    const dz = b.z - a.z;
    const along = ((x - a.x) * dx + (z - a.z) * dz) / (dx * dx + dz * dz);
    const t = Math.min(1, Math.max(0, along));
    const px = x - a.x - t * dx;
    const pz = z - a.z - t * dz;
    const off = Math.hypot(px, pz);
    const onLeft = px * dz - pz * dx > 0;
    const w = onLeft ? a.left + (b.left - a.left) * t : a.right + (b.right - a.right) * t;
    if (off - w >= best) continue;
    best = off - w;
    found.d = off - w;
    found.level = a.level + (b.level - a.level) * t;
    found.s = a.s + (b.s - a.s) * t;
    found.dx = dx / (b.s - a.s);
    found.dz = dz / (b.s - a.s);
  }
  return best < Infinity ? found : null;
}

const smooth = (t) => (t <= 0 ? 0 : t >= 1 ? 1 : t * t * (3 - 2 * t));

/** How much of the channel is carved here (1 near the field, 0 where it ends). */
export const carved = (x, z) => smooth((RIVER_REACH - Math.max(Math.abs(x), Math.abs(z))) / FADE);

/** Depth of the water `inside` m in from its edge. */
export const riverDepth = (inside) => EDGE + 1.9 * (1 - Math.exp(-Math.max(0, inside) / 4.5));

/** The height of a bank or bed where the ground was `h`: `d` m out from the water's edge (negative: in it). */
export function channel(h, d, level) {
  if (d <= 0) return level - riverDepth(-d);
  if (d >= BANK) return h;
  const y = level - EDGE + (Math.max(h, level + 0.3) - level + EDGE) * smooth(d / BANK) ** 0.75;
  // (Low ground by it: up to meet the bank's top, not a wall.)
  return h < level + 0.3 ? y + (h - y) * smooth(d > BANK - 3 ? (d - BANK + 3) / 3 : 0) : y;
}

/** The ground's height at (x, z), where it was `h` before the river. */
export function withRiver(x, z, h) {
  const r = riverAt(x, z);
  if (!r || r.d >= BANK) return h;
  const c = carved(x, z);
  if (c <= 0) return h;
  return h + (channel(h, r.d, r.level) - h) * c;
}

/** Is (x, z) in the river, or within `margin` m of its water? */
export function inRiver(x, z, margin = 0) {
  const r = riverAt(x, z);
  return !!r && r.d < margin && carved(x, z) > 0;
}

// (Drains and painted lines aren't roads.)
const RANK = { asphalt: 5, worn: 4, paving: 3.5, guideway: 3.2, gravel: 3, ruts: 2, path: 1 };
const roads = data?.roads ? new Near() : null;
for (const r of data?.roads ?? []) {
  if (!RANK[r.kind]) continue;
  for (let i = 2; i < r.pts.length; i += 2) {
    const piece = { ax: r.pts[i - 2], az: r.pts[i - 1], bx: r.pts[i], bz: r.pts[i + 1], half: r.w / 2, kind: r.kind };
    roads.add(piece.ax, piece.az, piece.bx, piece.bz, piece.half, piece);
  }
}

/** The kind of road at (x, z) ('asphalt', 'worn', 'paving', 'guideway', 'gravel', 'ruts', 'path'), or null: the best surfaced one there. */
export function roadAt(x, z) {
  const list = roads?.at(x, z);
  if (!list) return null;
  let kind = null;
  for (const p of list) {
    if (kind && RANK[p.kind] <= RANK[kind]) continue;
    const dx = p.bx - p.ax;
    const dz = p.bz - p.az;
    const t = Math.min(1, Math.max(0, ((x - p.ax) * dx + (z - p.az) * dz) / (dx * dx + dz * dz || 1)));
    if ((x - p.ax - t * dx) ** 2 + (z - p.az - t * dz) ** 2 < p.half * p.half) kind = p.kind;
  }
  return kind;
}
